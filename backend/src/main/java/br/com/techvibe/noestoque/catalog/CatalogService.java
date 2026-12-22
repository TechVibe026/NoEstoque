package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.audit.OperationJournal;
import br.com.techvibe.noestoque.auth.OrganizationAccess;
import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.sql.PreparedStatement;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static br.com.techvibe.noestoque.auth.OrganizationAccess.Action.*;
import static org.springframework.http.HttpStatus.*;

@Service
@Transactional(readOnly = true)
class CatalogService {
    private static final String SELECT = """
            select p.*, u.code,
                   coalesce((select sum(b.quantity) from stock_balances b
                             join locations l on l.id = b.location_id
                             where b.product_id = p.id and l.organization_id = p.organization_id), 0) as balance
            from products p join units u on u.id = p.unit_id
            where p.organization_id = ?
            """;
    private static final RowMapper<Product> PRODUCT = (r, i) -> new Product(
            r.getLong("id"), r.getString("name"), r.getString("sku"), r.getString("description"),
            r.getObject("category_id", Long.class), r.getString("code"), r.getBigDecimal("minimum_stock"),
            r.getBigDecimal("balance"), r.getBoolean("active"), r.getTimestamp("created_at").toInstant(),
            r.getTimestamp("updated_at").toInstant());

    private final OperationJournal journal;
    private final OrganizationAccess access;
    private final JdbcTemplate db;

    CatalogService(OrganizationAccess access, JdbcTemplate db, OperationJournal journal) {
        this.journal = journal;
        this.access = access;
        this.db = db;
    }

    List<Product.Unit> units(SessionIdentity actor, long org) {
        access.require(actor, org, PRODUCT_READ);
        return measures();
    }

    private List<Product.Unit> measures() {
        return db.query("select id, code, name, allows_fraction from units order by code",
                (r, i) -> new Product.Unit(r.getLong(1), r.getString(2), r.getString(3), r.getBoolean(4)));
    }

    List<Product.Category> categories(SessionIdentity actor, long org) {
        access.require(actor, org, PRODUCT_READ);
        return db.query("select id, name from product_categories where organization_id = ? order by name",
                (r, i) -> new Product.Category(r.getLong(1), r.getString(2)), org);
    }

    @Transactional
    Product.Category createCategory(SessionIdentity actor, long org, String name) {
        access.require(actor, org, PRODUCT_CREATE);
        long id = insert("insert into product_categories(organization_id, name) values (?, ?)", org, name);
        journal.record(actor, "CREATE", "CATEGORY", id);
        return new Product.Category(id, name);
    }

    List<Product> list(SessionIdentity actor, long org, String query, Boolean active) {
        access.require(actor, org, PRODUCT_READ);
        String value = "%" + query.strip().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        String sql = SELECT + """
                and (lower(p.name) like lower(?) escape '!' or lower(p.sku) like lower(?) escape '!')
                """ + (active == null ? "" : " and p.active = ?") + " order by p.name, p.id";
        return active == null ? db.query(sql, PRODUCT, org, value, value)
                : db.query(sql, PRODUCT, org, value, value, active);
    }

    Product detail(SessionIdentity actor, long org, long id) {
        access.require(actor, org, PRODUCT_READ);
        return find(org, id);
    }

    private Product find(long org, long id) {
        return db.query(SELECT + " and p.id = ?", PRODUCT, org, id).stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    }

    private Product lock(long org, long id) {
        if (db.queryForList("select id from products where organization_id = ? and id = ? for update",
                Long.class, org, id).isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        return find(org, id);
    }

    private long validate(long org, Product.Input body) {
        Product.Unit unit = measures().stream().filter(u -> u.code().equals(body.unit())).findFirst()
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST));
        body.validateUnit(unit);
        if (body.categoryId() != null && !exists(
                "select 1 from product_categories where organization_id = ? and id = ?", org, body.categoryId())) {
            throw new ResponseStatusException(BAD_REQUEST);
        }
        return unit.id();
    }

    @Transactional
    Product create(SessionIdentity actor, long org, Product.Input body) {
        access.require(actor, org, PRODUCT_CREATE);
        if (body.minimumStock().signum() != 0) access.require(actor, org, SET_MINIMUM);
        long unit = validate(org, body);
        long location = location(org);
        long id = insert("""
                insert into products(organization_id, name, sku, description, category_id, unit_id, minimum_stock)
                values (?, ?, ?, ?, ?, ?, ?)
                """, org, body.name().strip(), body.sku().strip(), body.description(), body.categoryId(),
                unit, body.minimumStock());
        db.update("insert into stock_balances(organization_id, product_id, location_id) values (?, ?, ?)", org, id, location);
        journal.record(actor, "CREATE", "PRODUCT", id);
        return find(org, id);
    }

    private long location(long org) {
        // Serialize first use so concurrent creates share the single V1 location.
        db.queryForObject("select id from organizations where id = ? for update", Long.class, org);
        var ids = db.queryForList("select id from locations where organization_id = ? and active", Long.class, org);
        if (ids.size() > 1) throw new ResponseStatusException(CONFLICT);
        return ids.isEmpty() ? insert("insert into locations(organization_id, name) values (?, 'Principal')", org)
                             : ids.getFirst();
    }

    @Transactional
    Product edit(SessionIdentity actor, long org, long id, Product.Input body) {
        access.require(actor, org, PRODUCT_UPDATE);
        Product current = lock(org, id);
        if (!current.active()) throw new ResponseStatusException(CONFLICT);
        if (current.minimumStock().compareTo(body.minimumStock()) != 0) access.require(actor, org, SET_MINIMUM);
        long unit = validate(org, body);
        if (!current.unit().equals(body.unit()) && (current.balance().signum() != 0 || exists(
                "select 1 from stock_movements where organization_id = ? and product_id = ?", org, id))) {
            throw new ResponseStatusException(CONFLICT);
        }
        try {
            db.update("""
                    update products set name=?, sku=?, description=?, category_id=?, unit_id=?, minimum_stock=?,
                        updated_at=current_timestamp where organization_id=? and id=?
                    """, body.name().strip(), body.sku().strip(), body.description(), body.categoryId(), unit,
                    body.minimumStock(), org, id);
        } catch (DuplicateKeyException duplicate) {
            throw new ResponseStatusException(CONFLICT);
        }
        journal.record(actor, "UPDATE", "PRODUCT", id);
        return find(org, id);
    }

    @Transactional
    void deactivate(SessionIdentity actor, long org, long id) {
        access.require(actor, org, PRODUCT_DISABLE);
        Product current = lock(org, id);
        if (!current.active()) return;
        if (current.balance().signum() != 0 || exists("""
                select 1 from approvals where organization_id = ? and entity_type = 'PRODUCT'
                    and entity_id = ? and status = 'PENDING'
                """, org, id)) throw new ResponseStatusException(CONFLICT);
        db.update("update products set active=false, updated_at=current_timestamp where organization_id=? and id=?",
                org, id);
        journal.record(actor, "DEACTIVATE", "PRODUCT", id);
    }

    private boolean exists(String sql, Object... args) {
        return Boolean.TRUE.equals(db.queryForObject("select exists (" + sql + ")", Boolean.class, args));
    }

    private long insert(String sql, Object... args) {
        var key = new GeneratedKeyHolder();
        try {
            db.update(connection -> {
                PreparedStatement statement = connection.prepareStatement(sql, new String[]{"id"});
                for (int i = 0; i < args.length; i++) statement.setObject(i + 1, args[i]);
                return statement;
            }, key);
        } catch (DuplicateKeyException duplicate) {
            throw new ResponseStatusException(CONFLICT);
        }
        return key.getKey().longValue();
    }
}
