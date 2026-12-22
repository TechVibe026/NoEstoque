package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import com.jayway.jsonpath.JsonPath;
import java.time.Instant;
import java.math.BigDecimal;
import java.util.concurrent.*;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static br.com.techvibe.noestoque.catalog.StockEngine.Direction.*;
import java.util.List;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CatalogIntegrationTest {
    @Autowired StockEngine engine;
    @Autowired TransactionTemplate transactions;
    final SessionIdentity owner = new SessionIdentity(61001L, 61001L, 61001L, "OWNER", 0,
            Instant.now().plusSeconds(300));

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    static final String A = "/api/v1/organizations/61001";
    static final String B = "/api/v1/organizations/61002";
    static final String PRODUCTS = A + "/products";

    @BeforeEach void setup() {
        for (long id : List.of(61001L, 61002L, 61003L)) {
            if (id != 61003) db.update("insert into organizations(id,name) values (?, 'Store')", id);
            db.update("insert into users(id,name,email,password_hash) values (?, 'Test', ?, 'unused')",
                    id, id + "@example.invalid");
            db.update("insert into organization_members(id, organization_id, user_id, role) values (?,?,?,?)",
                    id, id == 61003 ? 61001 : id, id, id == 61003 ? "EMPLOYEE" : "OWNER");
        }
    }

    @AfterEach void cleanup() {
        db.update("delete from approvals where organization_id in (61001,61002)");
        db.update("delete from stock_movements where organization_id in (61001,61002)");
        db.update("delete from products where organization_id in (61001,61002)");
        db.update("delete from organizations where id in (61001,61002)");
        db.update("delete from users where id in (61001,61002,61003)");
    }

    RequestPostProcessor actor(long id) {
        var identity = new SessionIdentity(id, id, id == 61003 ? 61001L : id,
                id == 61003 ? "EMPLOYEE" : "OWNER", 0, Instant.now().plusSeconds(300));
        return authentication(UsernamePasswordAuthenticationToken.authenticated(identity, null, List.of()));
    }

    String product(String sku, String unit, String min, Long category) {
        return """
                {"name":"Cafe","sku":"%s","unit":"%s","minimumStock":%s,"categoryId":%s,
                 "active":false,"balance":99,"organizationId":61002}
                """.formatted(sku, unit, min, category);
    }

    ResultActions create(String body) throws Exception {
        return mvc.perform(post(PRODUCTS).with(actor(61001)).with(csrf())
                .contentType("application/json").content(body));
    }

    long id(ResultActions result) throws Exception {
        Number number = JsonPath.read(result.andExpect(status().isCreated()).andReturn()
                .getResponse().getContentAsString(), "$.id");
        return number.longValue();
    }

    ResultActions edit(long id, String body) throws Exception {
        return mvc.perform(put(PRODUCTS + "/" + id).with(actor(61001)).with(csrf())
                .contentType("application/json").content(body));
    }

    ResultActions disable(long id) throws Exception {
        return mvc.perform(delete(PRODUCTS + "/" + id).with(actor(61001)).with(csrf()));
    }

    @Test void concurrentExitsConsumeTheLastUnitOnlyOnce() throws Exception {
        long product = id(create(product("LAST", "UN", "0", null)));
        engine.move(owner, 61001, product, ENTRY, BigDecimal.ONE);
        var start = new CyclicBarrier(2);
        Callable<Integer> withdraw = () -> {
            start.await(10, TimeUnit.SECONDS);
            try {
                engine.move(owner, 61001, product, EXIT, BigDecimal.ONE);
                return 200;
            } catch (ResponseStatusException ex) {
                assertThat(ex.getReason()).isEqualTo("Saldo insuficiente");
                return ex.getStatusCode().value();
            }
        };
        try (var pool = Executors.newFixedThreadPool(2)) {
            var a = pool.submit(withdraw);
            var b = pool.submit(withdraw);
            assertThat(List.of(a.get(15, TimeUnit.SECONDS), b.get(15, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(200, 409);
        }
        checkStock(product, 2);
    }

    @Test void rollbackUndoesMovementAndBalance() throws Exception {
        long product = id(create(product("UNDO", "UN", "0", null)));
        assertThatThrownBy(() -> transactions.executeWithoutResult(status -> {
            assertThat(engine.move(owner, 61001, product, ENTRY, BigDecimal.ONE)).isEqualByComparingTo("1");
            throw new IllegalStateException("rollback");
        })).isInstanceOf(IllegalStateException.class).hasMessage("rollback");
        checkStock(product, 0);
    }

    private void checkStock(long product, int movements) {
        assertThat(db.queryForObject("select quantity from stock_balances where product_id=?",
                BigDecimal.class, product)).isZero();
        assertThat(db.queryForObject("select count(*) from stock_movements where product_id=?",
                Integer.class, product)).isEqualTo(movements);
    }


    @Test void catalogLifecycleAndHistory() throws Exception {
        long cat = id(mvc.perform(post(A + "/categories").with(actor(61001)).with(csrf())
                .contentType("application/json").content("{\"name\":\"Bebidas\"}")));
        long id = id(create(product("CAF", "KG", "0.250", cat))
                .andExpect(jsonPath("$.balance").value(0)).andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.minimumStock").value(0.25)).andExpect(jsonPath("$.categoryId").value((int) cat)));
        assertThat(db.queryForObject("select count(*) from stock_balances where product_id=? and quantity=0",
                Integer.class, id)).isOne();
        edit(id, product("CAF2", "KG", "1.5", cat)).andExpect(status().isOk())
                .andExpect(jsonPath("$.sku").value("CAF2"));
        mvc.perform(get(PRODUCTS + "?q=af2&active=true").with(actor(61003)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        engine.move(owner, 61001, id, ENTRY, BigDecimal.ONE);
        disable(id).andExpect(status().isConflict());
        engine.move(owner, 61001, id, EXIT, BigDecimal.ONE);
        edit(id, product("CAF2", "UN", "1", cat)).andExpect(status().isConflict());
        disable(id).andExpect(status().isNoContent());
        mvc.perform(get(PRODUCTS + "/" + id).with(actor(61003))).andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false)).andExpect(jsonPath("$.unit").value("KG"));
        assertThat(db.queryForObject("select count(*) from stock_movements where product_id=?", Integer.class, id))
                .isEqualTo(2);
        create(product("CAF2", "KG", "0", null)).andExpect(status().isConflict());
    }

    @Test void uniqueWithinCompanyOnly() throws Exception {
        String body = product("A", "UN", "0", null);
        long id = id(create(body));
        create(body).andExpect(status().isConflict());
        long other = id(create(product("B", "UN", "0", null)));
        edit(other, body).andExpect(status().isConflict());
        mvc.perform(post(B + "/products").with(actor(61002)).with(csrf()).contentType("application/json")
                .content(body)).andExpect(status().isCreated());
        mvc.perform(get(PRODUCTS).with(actor(61002))).andExpect(status().isForbidden());
        mvc.perform(get(B + "/products/" + id).with(actor(61002))).andExpect(status().isNotFound());
        mvc.perform(delete(B + "/products/" + id).with(actor(61002)).with(csrf())).andExpect(status().isNotFound());
        long foreign = id(mvc.perform(post(B + "/categories").with(actor(61002)).with(csrf())
                .contentType("application/json").content("{\"name\":\"Other\"}")));
        create(product("C", "UN", "1", foreign)).andExpect(status().isBadRequest());
        mvc.perform(get(A + "/categories").with(actor(61001))).andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @CsvSource({"UN,0.5", "PC,1.1", "KG,-1", "KG,0.0001", "KG,1000000000000", "BAD,0"})
    void rejectsInvalidMinimumOrUnit(String unit, String min) throws Exception {
        create(product("A", unit, min, null)).andExpect(status().isBadRequest());
    }

    @Test void employeeReadsOnlyAndPendingApprovalBlocksDeactivation() throws Exception {
        String body = product("A", "M", "1.001", null);
        long id = id(create(body));
        mvc.perform(get(A + "/units").with(actor(61003))).andExpect(status().isOk());
        mvc.perform(post(PRODUCTS).with(actor(61003)).with(csrf()).contentType("application/json").content(body))
                .andExpect(status().isForbidden());
        mvc.perform(put(PRODUCTS + "/" + id).with(actor(61003)).with(csrf()).contentType("application/json").content(body))
                .andExpect(status().isForbidden());
        mvc.perform(delete(PRODUCTS + "/" + id).with(actor(61003)).with(csrf())).andExpect(status().isForbidden());
        db.update("""
                insert into approvals(organization_id, requested_by, entity_type, entity_id, action_type)
                values (61001,61003,'PRODUCT',?,'ADJUST')
                """, id);
        disable(id).andExpect(status().isConflict());
    }
}
