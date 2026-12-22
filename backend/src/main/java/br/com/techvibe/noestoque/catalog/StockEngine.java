package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.audit.OperationJournal;
import br.com.techvibe.noestoque.auth.OrganizationAccess;
import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static br.com.techvibe.noestoque.auth.OrganizationAccess.Action.*;
import static org.springframework.http.HttpStatus.*;

@Service
public class StockEngine {
    public enum Direction {
        ENTRY("RECEIPT"), EXIT("SALE", "INTERNAL_USE"),
        RETURN_IN("CUSTOMER_RETURN_USABLE"), RETURN_OUT("SUPPLIER_RETURN");

        private final Set<String> reasons;
        Direction(String... reasons) { this.reasons = Set.of(reasons); }
    }

    private final OperationJournal journal;
    private final OrganizationAccess access;
    private final JdbcTemplate db;

    public StockEngine(OrganizationAccess access, JdbcTemplate db, OperationJournal journal) {
        this.journal = journal;
        this.access = access;
        this.db = db;
    }

    public record Request(long productId, Direction type, BigDecimal quantity, String reason,
                          Instant occurredAt) {}

    public record Movement(long id, long productId, long locationId, Long userId, String type,
                           BigDecimal quantity, String reason, Instant occurredAt, Instant createdAt,
                           BigDecimal balanceBefore, BigDecimal balanceAfter) {}

    private static final String HISTORY = """
            select m.id, m.product_id, m.location_id, m.user_id, m.movement_type, i.quantity,
                   m.reason, m.occurred_at, m.created_at, i.balance_before, i.balance_after
            from stock_movements m join stock_movement_items i on i.movement_id=m.id
            where m.organization_id=?
            """;

    private static final RowMapper<Movement> ROW = (rs, index) -> {
        var occurred = rs.getTimestamp("occurred_at");
        return new Movement(rs.getLong("id"), rs.getLong("product_id"), rs.getLong("location_id"),
                rs.getObject("user_id", Long.class), rs.getString("movement_type"), rs.getBigDecimal("quantity"),
                rs.getString("reason"), occurred == null ? null : occurred.toInstant(),
                rs.getTimestamp("created_at").toInstant(), rs.getBigDecimal("balance_before"),
                rs.getBigDecimal("balance_after"));
    };

    @Transactional(readOnly = true)
    public List<Movement> history(SessionIdentity actor, long org, long product) {
        access.require(actor, org, STOCK_HISTORY);
        return db.query(HISTORY + " and m.product_id=? order by m.id", ROW, org, product);
    }

    @Transactional
    public BigDecimal move(SessionIdentity actor, long org, long product, Direction direction, BigDecimal amount) {
        if (direction != Direction.ENTRY && direction != Direction.EXIT)
            throw new ResponseStatusException(BAD_REQUEST);
        String reason = direction == Direction.ENTRY ? "RECEIPT" : "SALE";
        return post(actor, org, UUID.randomUUID().toString(),
                new Request(product, direction, amount, reason, Instant.now())).balanceAfter();
    }

    @Transactional
    public Movement post(SessionIdentity actor, long org, String key, Request request) {
        long product = request.productId();
        Direction direction = request.type();
        BigDecimal amount = request.quantity();
        if (key == null || !key.matches("[a-zA-Z0-9._:-]{1,80}") || direction == null ||
                request.occurredAt() == null || request.occurredAt().isAfter(Instant.now()) ||
                request.occurredAt().isBefore(Instant.parse("0001-01-01T00:00:00Z")) ||
                request.reason() == null || !direction.reasons.contains(request.reason())) {
            throw new ResponseStatusException(BAD_REQUEST);
        }
        Instant occurred = request.occurredAt().truncatedTo(ChronoUnit.MICROS);
        boolean incoming = direction == Direction.ENTRY || direction == Direction.RETURN_IN;
        access.require(actor, org, incoming ? STOCK_ENTRY : STOCK_EXIT);
        if (direction == Direction.RETURN_IN || direction == Direction.RETURN_OUT)
            access.require(actor, org, APPROVE_CHANGE);

        if (amount == null || amount.signum() <= 0 || amount.stripTrailingZeros().scale() > 3
                || amount.compareTo(BigDecimal.TEN.pow(12)) >= 0)
            throw new ResponseStatusException(BAD_REQUEST);

        // Recheck the key after locking, including retries after product deactivation.
        var units = db.queryForList("""
                select unit_id from products where organization_id=? and id=? for update
                """, Long.class, org, product);
        if (units.isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        Long previous = journal.lookup(actor, OperationJournal.Scope.MOVEMENT, key);
        if (previous != null) {
            Movement saved = db.queryForObject(HISTORY + " and m.id=?", ROW, org, previous);
            if (saved.productId() == product && actor.userId().equals(saved.userId())
                    && saved.type().equals(direction.name()) && saved.quantity().compareTo(amount) == 0
                    && request.reason().equals(saved.reason()) && occurred.equals(saved.occurredAt()))
                return saved;
            throw new ResponseStatusException(CONFLICT, "Chave reutilizada com dados diferentes");
        }
        Balance balance = checkedBalance(org, product, units.getFirst(), amount);
        Movement result = persist(org, product, actor.userId(), direction.name(), request.reason(), occurred, key,
                balance, incoming ? amount : amount.negate());
        journal.complete(actor, OperationJournal.Scope.MOVEMENT, key, result.id());
        journal.record(actor, result.type(), "STOCK_MOVEMENT", result.id());
        return result;
    }

    record Balance(long location, BigDecimal quantity, long unit) {}

    Balance lockBalance(long org, long product, BigDecimal amount) {
        var units = db.queryForList("select unit_id from products where organization_id=? and id=? for update",
                Long.class, org, product);
        if (units.isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        return checkedBalance(org, product, units.getFirst(), amount);
    }

    private Balance checkedBalance(long org, long product, long unit, BigDecimal amount) {
        if (!Boolean.TRUE.equals(db.queryForObject("select active from products where id=?", Boolean.class, product)))
            throw new ResponseStatusException(NOT_FOUND);

        if (amount.stripTrailingZeros().scale() > 0 && !Boolean.TRUE.equals(db.queryForObject(
                "select allows_fraction from units where id=?", Boolean.class, unit))) {
            throw new ResponseStatusException(BAD_REQUEST);
        }

        var balances = db.query("""
                select b.location_id, b.quantity from stock_balances b
                join locations l on l.id=b.location_id and l.organization_id=b.organization_id
                where b.organization_id=? and b.product_id=? and l.active for update
                """, (rs, row) -> new Balance(rs.getLong(1), rs.getBigDecimal(2), unit), org, product);
        if (balances.size() != 1) throw new ResponseStatusException(CONFLICT);
        return balances.getFirst();
    }

    long lastMovement(long org, long product) {
        return db.queryForObject("""
                select coalesce(max(id),0) from stock_movements where organization_id=? and product_id=?
                """, Long.class, org, product);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    Long applyApproved(SessionIdentity reviewer, long org, ApprovalService.Proposal proposal) {
        access.require(reviewer, org, APPROVE_CHANGE);
        Balance current = lockBalance(org, proposal.productId(), proposal.quantity());
        if (current.location() != proposal.locationId() || current.unit() != proposal.unitId())
            throw new ResponseStatusException(CONFLICT, "Local ou unidade mudou");
        BigDecimal delta = switch (proposal.type()) {
            case LOSS -> proposal.quantity().negate();
            case COUNT_ADJUSTMENT -> {
                if (current.quantity().compareTo(proposal.referenceBalance()) != 0 ||
                        lastMovement(org, proposal.productId()) != proposal.referenceMovement())
                    throw new ResponseStatusException(CONFLICT, "Contagem desatualizada");
                yield proposal.quantity().subtract(current.quantity());
            }
        };
        if (delta.signum() == 0) return null;
        // Slash is outside the public Idempotency-Key alphabet.
        long movementId = persist(org, proposal.productId(), proposal.requestedBy(), proposal.type().name(),
                proposal.reason(), proposal.createdAt(), "approval/" + proposal.id(), current, delta).id();
        journal.record(reviewer, proposal.type().name(), "STOCK_MOVEMENT", movementId);
        return movementId;
    }

    private Movement persist(long org, long product, long author, String type, String reason, Instant occurred,
                             String key, Balance balance, BigDecimal delta) {
        BigDecimal amount = delta.abs();
        BigDecimal next = balance.quantity().add(delta);
        if (next.signum() < 0) throw new ResponseStatusException(CONFLICT, "Saldo insuficiente");
        if (next.compareTo(BigDecimal.TEN.pow(12)) >= 0) throw new ResponseStatusException(CONFLICT);

        try {
            db.update("""
                    insert into stock_movements(organization_id,product_id,location_id,user_id,movement_type,
                                                quantity,reason,occurred_at,request_key)
                    values (?,?,?,?,?,?,?,?,?)
                    """, org, product, balance.location(), author, type, amount,
                    reason, Timestamp.from(occurred), key);
        } catch (DuplicateKeyException ex) {
            // Different products can race on the same organization-wide key.
            throw new ResponseStatusException(CONFLICT, "Chave já utilizada", ex);
        }
        int items = db.update("""
                insert into stock_movement_items(movement_id,product_id,quantity,balance_before,balance_after)
                select id,product_id,quantity,?,? from stock_movements where organization_id=? and request_key=?
                """, balance.quantity(), next, org, key);
        if (items != 1) throw new ResponseStatusException(CONFLICT);
        int updated = db.update("""
                update stock_balances set quantity=?, updated_at=current_timestamp
                where organization_id=? and product_id=? and location_id=? and quantity=?
                """, next, org, product, balance.location(), balance.quantity());
        if (updated != 1) throw new ResponseStatusException(CONFLICT);
        return db.queryForObject(HISTORY + " and m.request_key=?", ROW, org, key);
    }

}
