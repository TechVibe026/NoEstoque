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
        // Only in the disposable test database. DDL and fixture deletion roll back together.
        transactions.executeWithoutResult(status -> {
            boolean pg = postgres();
            if (pg) {
                db.execute("alter table stock_movement_items disable trigger immutable_item");
                db.execute("alter table stock_movements disable trigger immutable_movement");
            }
            db.update("""
                    delete from stock_movement_items where movement_id in
                    (select id from stock_movements where organization_id in (61001,61002))
                    """);
            db.update("delete from stock_movements where organization_id in (61001,61002)");
            if (pg) {
                db.execute("alter table stock_movements enable trigger immutable_movement");
                db.execute("alter table stock_movement_items enable trigger immutable_item");
            }
        });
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

    int events(String action, String entity, long id, long user) {
        return db.queryForObject("""
                select count(*) from audit_logs where organization_id=61001 and action_type=?
                and entity_type=? and entity_id=? and user_id=? and membership_id=?
                """, Integer.class, action, entity, id, user, user);
    }

    int keys(String scope) {
        return db.queryForObject("select count(*) from idempotency_keys where organization_id=61001 and operation=?",
                Integer.class, scope);
    }

    @Test void lostResponseAfterCommitDoesNotDuplicateMovementOrAudit() throws Exception {
        long p = id(create(product("RETRY", "UN", "0", null)));
        assertThat(events("CREATE", "PRODUCT", p, 61001)).isOne();
        // Simulate a lost response at the client boundary after Spring committed the POST.
        assertThatThrownBy(() -> move(61003, p, "network", "ENTRY", "RECEIPT", "3")
                .andExpect(status().isOk()).andDo(result -> {
                    throw new java.net.SocketTimeoutException("response lost");
                })).isInstanceOf(java.net.SocketTimeoutException.class);
        var original = engine.history(owner, 61001, p).getFirst();
        move(61003, p, "network", "ENTRY", "RECEIPT", "3.000")
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value((int) original.id()))
                .andExpect(header().exists("X-Correlation-ID"));
        move(61001, p, "network", "ENTRY", "RECEIPT", "3").andExpect(status().isConflict());
        move(61003, p, "network", "ENTRY", "RECEIPT", "4").andExpect(status().isConflict())
                .andExpect(header().exists("X-Correlation-ID"));
        assertThat(balanceOf(p)).isEqualByComparingTo("3");
        assertThat(keys("MOVEMENT")).isOne();
        assertThat(events("ENTRY", "STOCK_MOVEMENT", original.id(), 61003)).isOne();
        assertThat(db.queryForObject("""
                select correlation_id from audit_logs where organization_id=61001
                and entity_type='STOCK_MOVEMENT' and entity_id=?
                """, String.class, original.id())).hasSize(36);

        var proposal = propose(p, "network", "LOSS", "1");
        var decision = approvals.decide(owner, 61001, proposal.id(), approve);
        assertThat(propose(p, "network", "LOSS", "1")).isEqualTo(proposal);
        assertThat(approvals.decide(owner, 61001, proposal.id(), approve)).isEqualTo(decision);
        assertThat(events("PROPOSE_LOSS", "APPROVAL", proposal.id(), 61003)).isOne();
        assertThat(events("APPROVED", "APPROVAL", proposal.id(), 61001)).isOne();
        assertThat(events("LOSS", "STOCK_MOVEMENT", decision.movementId(), 61001)).isOne();
        assertThat(balanceOf(p)).isEqualByComparingTo("2");
        assertThat(keys("PROPOSAL")).isOne();
        assertThat(keys("DECISION")).isOne();
    }

    @Test void rollbackReleasesKeyAndDoesNotLeaveAnAuditEvent() throws Exception {
        long p = id(create(product("ROLL", "UN", "0", null)));
        var input = new StockEngine.Request(p, ENTRY, BigDecimal.ONE, "RECEIPT", Instant.now());
        long failedId = transactions.execute(tx -> {
            long id = engine.post(owner, 61001, "attempt", input).id();
            tx.setRollbackOnly();
            return id;
        });
        assertThat(events("ENTRY", "STOCK_MOVEMENT", failedId, 61001)).isZero();
        assertThat(keys("MOVEMENT")).isZero();
        assertThat(engine.post(owner, 61001, "attempt", input).balanceAfter()).isEqualByComparingTo("1");
        assertThat(keys("MOVEMENT")).isOne();
    }

    static final String DASHBOARD = A + "/dashboard";

    @Test void dashboardStartsEmptyAndRestrictsAccess() throws Exception {
        mvc.perform(get(DASHBOARD).with(actor(61001))).andExpect(status().isOk())
                .andExpect(jsonPath("$.activeProducts").value(0))
                .andExpect(jsonPath("$.movementCount").value(0))
                .andExpect(jsonPath("$.byUnit").isEmpty())
                .andExpect(jsonPath("$.recentMovements").isEmpty())
                .andExpect(jsonPath("$.lastMovement").doesNotExist());
        mvc.perform(get(DASHBOARD).with(actor(61003))).andExpect(status().isForbidden());
        mvc.perform(get(DASHBOARD).with(actor(61002))).andExpect(status().isForbidden());
        mvc.perform(get(DASHBOARD).with(actor(61001)).param("from", "2026-02-01").param("to", "2026-01-31"))
                .andExpect(status().isBadRequest());
    }

    @Test void dashboardSeparatesUnitsAndRanksOnlyConfirmedSales() throws Exception {
        long a = id(create(product("LOW", "UN", "5", null)));
        long b = id(create(product("HIGH", "UN", "1", null)));
        long kg = id(create(product("WEIGHT", "KG", "0", null)));
        long empty = id(create(product("EMPTY", "UN", "5", null)));
        long inactive = id(create(product("OFF", "UN", "0", null)));
        disable(inactive).andExpect(status().isNoContent());
        engine.move(owner, 61001, a, ENTRY, BigDecimal.TEN);
        engine.move(owner, 61001, a, EXIT, new BigDecimal("2"));
        move(61001, a, "internal", "EXIT", "INTERNAL_USE", "2").andExpect(status().isOk());
        var loss = propose(a, "break", "LOSS", "1");
        approvals.decide(owner, 61001, loss.id(), approve);
        propose(a, "pending", "LOSS", "3");
        engine.move(owner, 61001, b, ENTRY, BigDecimal.TEN);
        engine.move(owner, 61001, b, EXIT, new BigDecimal("3"));
        engine.move(owner, 61001, kg, ENTRY, new BigDecimal("15.75"));
        engine.move(owner, 61001, kg, EXIT, new BigDecimal("12.5"));
        mvc.perform(get(DASHBOARD).with(actor(61001))).andExpect(status().isOk())
                .andExpect(jsonPath("$.activeProducts").value(4))
                .andExpect(jsonPath("$.adequateCount").value(2))
                .andExpect(jsonPath("$.lowStockCount").value(1))
                .andExpect(jsonPath("$.lowStock[0].id").value((int) a))
                .andExpect(jsonPath("$.lowStock[0].stockStatus").value("LOW"))
                .andExpect(jsonPath("$.zeroStockCount").value(1))
                .andExpect(jsonPath("$.zeroStock[0].id").value((int) empty))
                .andExpect(jsonPath("$.withoutMovementsCount").value(1))
                .andExpect(jsonPath("$.withoutMovements[0].id").value((int) empty))
                .andExpect(jsonPath("$.movementCount").value(8))
                .andExpect(jsonPath("$.recentMovements.length()").value(8))
                .andExpect(jsonPath("$.lastMovement.productId").value((int) kg))
                .andExpect(jsonPath("$.byUnit[0].unit").value("KG"))
                .andExpect(jsonPath("$.byUnit[0].sold").value(12.5))
                .andExpect(jsonPath("$.byUnit[1].unit").value("UN"))
                .andExpect(jsonPath("$.byUnit[1].incoming").value(20.0))
                .andExpect(jsonPath("$.byUnit[1].outgoing").value(8.0))
                .andExpect(jsonPath("$.byUnit[1].sold").value(5.0))
                .andExpect(jsonPath("$.byUnit[1].topSales[0].productId").value((int) b))
                .andExpect(jsonPath("$.byUnit[1].topSales[1].quantity").value(2.0));
        mvc.perform(get(B + "/dashboard").with(actor(61002))).andExpect(status().isOk())
                .andExpect(jsonPath("$.movementCount").value(0))
                .andExpect(jsonPath("$.recentMovements").isEmpty())
                .andExpect(jsonPath("$.activeProducts").value(0));
    }

    @Test void dashboardFiltersRegistrationDatesAndCapsRecentList() throws Exception {
        long p = id(create(product("TIME", "UN", "11", null)));
        for (int i = 0; i < 11; i++) engine.move(owner, 61001, p, ENTRY, BigDecimal.ONE);
        mvc.perform(get(DASHBOARD).with(actor(61001))).andExpect(status().isOk())
                .andExpect(jsonPath("$.recentMovements.length()").value(10))
                .andExpect(jsonPath("$.movementCount").value(11))
                .andExpect(jsonPath("$.byUnit[0].topSales").isEmpty());
        mvc.perform(get(DASHBOARD).with(actor(61001)).param("from", "2000-01-01").param("to", "2000-01-01"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.movementCount").value(0))
                .andExpect(jsonPath("$.byUnit").isEmpty())
                .andExpect(jsonPath("$.withoutMovementsCount").value(1))
                .andExpect(jsonPath("$.lowStockCount").value(1));
    }

    @Autowired ApprovalService approvals;
    static final String REQUESTS = A + "/approval-requests";
    final SessionIdentity employee = new SessionIdentity(61003L, 61003L, 61001L, "EMPLOYEE", 0,
            Instant.now().plusSeconds(300));
    final ApprovalService.Review approve = new ApprovalService.Review(ApprovalService.Decision.APPROVED, null);

    ApprovalService.Proposal propose(long product, String key, String type, String qty) {
        return approvals.propose(employee, 61001, key, new ApprovalService.Request(product,
                ApprovalService.Type.valueOf(type), new BigDecimal(qty), "Inventário"));
    }

    ResultActions review(long user, long request, String body) throws Exception {
        return mvc.perform(post(REQUESTS + "/" + request + "/decision").with(actor(user)).with(csrf())
                .contentType("application/json").content(body));
    }

    @Test void employeeLossIsPendingAndRejectionRequiresReason() throws Exception {
        long p = id(create(product("LOSS", "UN", "0", null)));
        engine.move(owner, 61001, p, ENTRY, BigDecimal.TEN);
        String body = """
                {"productId":%d,"type":"LOSS","quantity":3,"reason":"Quebra"}
                """.formatted(p);
        mvc.perform(post(REQUESTS).with(actor(61003)).with(csrf()).header("Idempotency-Key", "loss")
                .contentType("application/json").content(body.replace("Quebra", " "))).andExpect(status().isBadRequest());
        mvc.perform(post(REQUESTS).with(actor(61003)).with(csrf()).header("Idempotency-Key", "loss")
                .contentType("application/json").content(body)).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"));
        var row = approvals.list(owner, 61001, false).getFirst();
        assertThat(row.requestedBy()).isEqualTo(61003);
        String yes = "{\"decision\":\"APPROVED\"}";
        review(61003, row.id(), yes).andExpect(status().isForbidden());
        review(61002, row.id(), yes).andExpect(status().isForbidden());
        review(61001, row.id(), "{\"decision\":\"REJECTED\",\"note\":\"  \"}").andExpect(status().isBadRequest());
        review(61001, row.id(), "{\"decision\":\"REJECTED\",\"note\":\"Duplicado\"}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.reviewNote").value("Duplicado"))
                .andExpect(jsonPath("$.status").value("REJECTED"));
        review(61001, row.id(), yes).andExpect(status().isConflict());
        assertThat(engine.history(owner, 61001, p)).hasSize(1);
        assertThat(balanceOf(p)).isEqualByComparingTo("10");
    }

    BigDecimal balanceOf(long p) {
        return db.queryForObject("select quantity from stock_balances where product_id=?", BigDecimal.class, p);
    }

    @Test void concurrentLossApprovalHasOneEffect() throws Exception {
        long p = id(create(product("ONLY", "UN", "0", null)));
        engine.move(owner, 61001, p, ENTRY, BigDecimal.TEN);
        var request = propose(p, "broken", "LOSS", "3");
        assertThat(propose(p, "broken", "LOSS", "3").id()).isEqualTo(request.id());
        assertThatThrownBy(() -> propose(p, "broken", "LOSS", "2")).isInstanceOf(ResponseStatusException.class);
        assertThat(balanceOf(p)).isEqualByComparingTo("10");
        var barrier = new CyclicBarrier(2);
        Callable<Long> decide = () -> {
            barrier.await(10, TimeUnit.SECONDS);
            return approvals.decide(owner, 61001, request.id(), approve).movementId();
        };
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(decide);
            var second = pool.submit(decide);
            assertThat(first.get(20, TimeUnit.SECONDS)).isNotNull().isEqualTo(second.get(20, TimeUnit.SECONDS));
        }
        assertThat(balanceOf(p)).isEqualByComparingTo("7");
        var history = engine.history(owner, 61001, p);
        assertThat(history).hasSize(2);
        assertThat(history.getLast().type()).isEqualTo("LOSS");
        assertThat(history.getLast().userId()).isEqualTo(61003);
        assertThat(keys("DECISION")).isOne();
        assertThat(events("APPROVED", "APPROVAL", request.id(), 61001)).isOne();
    }

    @Test void laterMovementsInvalidateCountAndLossIsRevalidated() throws Exception {
        long p = id(create(product("LATER", "UN", "0", null)));
        engine.move(owner, 61001, p, ENTRY, BigDecimal.TEN);
        var count = propose(p, "count", "COUNT_ADJUSTMENT", "8");
        var loss = propose(p, "loss", "LOSS", "9");
        engine.move(owner, 61001, p, EXIT, new BigDecimal("3"));
        assertThatThrownBy(() -> approvals.decide(owner, 61001, loss.id(), approve))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("409");
        assertThat(balanceOf(p)).isEqualByComparingTo("7");
        engine.move(owner, 61001, p, ENTRY, new BigDecimal("3"));
        assertThatThrownBy(() -> approvals.decide(owner, 61001, count.id(), approve))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("409");
        assertThat(approvals.list(owner, 61001, false)).hasSize(2);
        assertThat(balanceOf(p)).isEqualByComparingTo("10");
    }

    @Test void countCanIncreaseDecreaseOrMatchAndRollbackIsAtomic() throws Exception {
        long p = id(create(product("COUNT", "UN", "0", null)));
        var up = propose(p, "up", "COUNT_ADJUSTMENT", "5");
        checkStock(p, 0);
        transactions.executeWithoutResult(tx -> {
            approvals.decide(owner, 61001, up.id(), approve);
            assertThat(balanceOf(p)).isEqualByComparingTo("5");
            tx.setRollbackOnly();
        });
        checkStock(p, 0);
        assertThat(approvals.list(owner, 61001, false)).hasSize(1);
        review(61001, up.id(), "{\"decision\":\"APPROVED\"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
        var same = propose(p, "same", "COUNT_ADJUSTMENT", "5");
        assertThat(approvals.decide(owner, 61001, same.id(), approve).movementId()).isNull();
        var down = propose(p, "down", "COUNT_ADJUSTMENT", "0");
        approvals.decide(owner, 61001, down.id(), approve);
        checkStock(p, 2);
        assertThat(engine.history(owner, 61001, p)).extracting(StockEngine.Movement::type)
                .containsExactly("COUNT_ADJUSTMENT", "COUNT_ADJUSTMENT");
    }

    @Test void managerSelfApprovalIsVisibleOnlyInOwnerReport() throws Exception {
        long p = id(create(product("SELF", "UN", "0", null)));
        db.update("update organization_members set role='MANAGER' where id=61003");
        var manager = new SessionIdentity(61003L, 61003L, 61001L, "MANAGER", 0, Instant.now().plusSeconds(300));
        var row = approvals.propose(manager, 61001, "self", new ApprovalService.Request(p,
                ApprovalService.Type.COUNT_ADJUSTMENT, BigDecimal.ONE, "Recontagem"));
        approvals.decide(manager, 61001, row.id(), approve);
        assertThatThrownBy(() -> approvals.list(manager, 61001, true)).isInstanceOf(ResponseStatusException.class);
        mvc.perform(get(REQUESTS + "/report").with(actor(61001))).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].selfApproved").value(true))
                .andExpect(jsonPath("$[0].requestedBy").value(61003))
                .andExpect(jsonPath("$[0].reviewedBy").value(61003))
                .andExpect(jsonPath("$[0].reviewedAt").exists());
    }


    static final String MOVES = A + "/stock-movements";

    ResultActions move(long actorId, long product, String key, String type, String reason, String qty)
            throws Exception {
        return mvc.perform(post(MOVES).with(actor(actorId)).with(csrf()).header("Idempotency-Key", key)
                .contentType("application/json").content("""
                    {"productId":%d,"type":"%s","quantity":%s,"reason":"%s","occurredAt":"2026-01-01T12:00:00Z"}
                    """.formatted(product, type, qty, reason)));
    }

    @Test void movementHistoryExplainsBalanceAndGuardsReturns() throws Exception {
        long p = id(create(product("FLOW", "KG", "0", null)));
        move(61003, p, "a", "ENTRY", "RECEIPT", "2.25").andExpect(status().isOk())
                .andExpect(jsonPath("$.balanceAfter").value(2.25));
        move(61003, p, "a", "ENTRY", "RECEIPT", "3").andExpect(status().isConflict());
        move(61003, p, "b", "EXIT", "SALE", "1").andExpect(status().isOk());
        move(61003, p, "c", "RETURN_IN", "CUSTOMER_RETURN_USABLE", "1").andExpect(status().isForbidden());
        move(61003, p, "d", "RETURN_OUT", "SUPPLIER_RETURN", "1").andExpect(status().isForbidden());
        move(61003, p, "e", "ENTRY", "CUSTOMER_RETURN_USABLE", "1").andExpect(status().isBadRequest());
        move(61001, p, "c", "RETURN_IN", "DAMAGED", "1").andExpect(status().isBadRequest());
        move(61001, p, "c", "RETURN_IN", "CUSTOMER_RETURN_USABLE", "1").andExpect(status().isOk());
        move(61001, p, "d", "RETURN_OUT", "SUPPLIER_RETURN", "2.25").andExpect(status().isOk());
        move(61001, p, "f", "RETURN_OUT", "SUPPLIER_RETURN", "1").andExpect(status().isConflict());
        checkStock(p, 4);
        mvc.perform(get(MOVES).with(actor(61003)).param("productId", Long.toString(p)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].userId").value(61003))
                .andExpect(jsonPath("$[1].balanceAfter").value(1.25))
                .andExpect(jsonPath("$[2].balanceBefore").value(1.25))
                .andExpect(jsonPath("$[3].balanceBefore").value(2.25))
                .andExpect(jsonPath("$[3].balanceAfter").value(0.0));
        mvc.perform(get(MOVES).with(actor(61002)).param("productId", Long.toString(p)))
                .andExpect(status().isForbidden());
        if (postgres()) {
            assertThatThrownBy(() -> db.update("update stock_movements set quantity=quantity where product_id=?", p))
                    .hasMessageContaining("immutable");
            assertThatThrownBy(() -> db.update("delete from stock_movement_items where product_id=?", p))
                    .hasMessageContaining("immutable");
        }
    }

    @Test void concurrentRequestReplaysOneMovement() throws Exception {
        long p = id(create(product("ONCE", "UN", "0", null)));
        var request = new StockEngine.Request(p, ENTRY, BigDecimal.ONE, "RECEIPT", Instant.now());
        var start = new CyclicBarrier(2);
        Callable<Long> postOnce = () -> {
            start.await(10, TimeUnit.SECONDS);
            return engine.post(owner, 61001, "same", request).id();
        };
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(postOnce);
            var retry = pool.submit(postOnce);
            assertThat(first.get(20, TimeUnit.SECONDS)).isEqualTo(retry.get(20, TimeUnit.SECONDS));
        }
        assertThat(engine.history(owner, 61001, p)).hasSize(1);
        assertThat(db.queryForObject("select quantity from stock_balances where product_id=?",
                BigDecimal.class, p)).isEqualByComparingTo("1");
    }

    @Test void rejectsInvalidMovementAmounts() throws Exception {
        long p = id(create(product("BAD", "UN", "0", null)));
        for (String qty : List.of("0", "-1", "0.1", "0.0001", "1000000000000", "null"))
            move(61001, p, "bad", "ENTRY", "RECEIPT", qty).andExpect(status().isBadRequest());
        checkStock(p, 0);
    }

    boolean postgres() {
        return db.execute((org.springframework.jdbc.core.ConnectionCallback<Boolean>)
                connection -> connection.getMetaData().getDatabaseProductName().equals("PostgreSQL"));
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
        assertThat(db.queryForObject("select count(*) from stock_movement_items where product_id=?", Integer.class, product)).isZero();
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
