package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.auth.OrganizationAccess;
import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.math.BigDecimal;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static br.com.techvibe.noestoque.auth.OrganizationAccess.Action.*;
import static org.springframework.http.HttpStatus.*;

@Service
public class StockEngine {
    public enum Direction { ENTRY, EXIT }

    private final OrganizationAccess access;
    private final JdbcTemplate db;

    public StockEngine(OrganizationAccess access, JdbcTemplate db) {
        this.access = access;
        this.db = db;
    }

    @Transactional
    public BigDecimal move(SessionIdentity actor, long org, long product, Direction direction, BigDecimal amount) {
        if (direction == null || amount == null || amount.signum() <= 0
                || amount.stripTrailingZeros().scale() > 3 || amount.compareTo(BigDecimal.TEN.pow(12)) >= 0) {
            throw new ResponseStatusException(BAD_REQUEST);
        }
        access.require(actor, org, direction == Direction.ENTRY ? STOCK_ENTRY : STOCK_EXIT);

        // Same first lock as CatalogService.edit/deactivate. Read balance only after acquiring it.
        var units = db.queryForList("""
                select unit_id from products where organization_id=? and id=? and active for update
                """, Long.class, org, product);
        if (units.isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        if (amount.stripTrailingZeros().scale() > 0 && !Boolean.TRUE.equals(db.queryForObject(
                "select allows_fraction from units where id=?", Boolean.class, units.getFirst()))) {
            throw new ResponseStatusException(BAD_REQUEST);
        }

        var balances = db.query("""
                select b.location_id, b.quantity from stock_balances b
                join locations l on l.id=b.location_id and l.organization_id=b.organization_id
                where b.organization_id=? and b.product_id=? and l.active for update
                """, (rs, row) -> new Balance(rs.getLong(1), rs.getBigDecimal(2)), org, product);
        if (balances.size() != 1) throw new ResponseStatusException(CONFLICT);
        Balance balance = balances.getFirst();
        BigDecimal next = balance.quantity().add(direction == Direction.ENTRY ? amount : amount.negate());
        if (next.signum() < 0) throw new ResponseStatusException(CONFLICT, "Saldo insuficiente");
        if (next.compareTo(BigDecimal.TEN.pow(12)) >= 0) throw new ResponseStatusException(CONFLICT);

        db.update("""
                insert into stock_movements(organization_id,product_id,location_id,user_id,movement_type,quantity)
                values (?,?,?,?,?,?)
                """, org, product, balance.location(), actor.userId(), direction.name(), amount);
        int updated = db.update("""
                update stock_balances set quantity=?, updated_at=current_timestamp
                where organization_id=? and product_id=? and location_id=? and quantity=?
                """, next, org, product, balance.location(), balance.quantity());
        if (updated != 1) throw new ResponseStatusException(CONFLICT);
        return next;
    }

    private record Balance(long location, BigDecimal quantity) {}
}
