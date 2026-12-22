package br.com.techvibe.noestoque.catalog;

import br.com.techvibe.noestoque.audit.OperationJournal;
import br.com.techvibe.noestoque.auth.OrganizationAccess;
import br.com.techvibe.noestoque.auth.SessionIdentity;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static br.com.techvibe.noestoque.auth.OrganizationAccess.Action.*;
import static org.springframework.http.HttpStatus.*;

@Service
public class ApprovalService {
    enum Type { LOSS, COUNT_ADJUSTMENT }
    enum Decision { APPROVED, REJECTED }
    record Request(long productId, Type type, BigDecimal quantity, String reason) {}
    record Review(Decision decision, String note) {}
    record Proposal(long id, long productId, long locationId, long unitId, Type type,
                    BigDecimal quantity, BigDecimal referenceBalance, long referenceMovement,
                    String reason, long requestedBy, Instant createdAt, String status,
                    Long reviewedBy, Instant reviewedAt, String reviewNote, Long movementId,
                    boolean selfApproved) {}

    private static final String SELECT = """
            select a.id, r.product_id, r.location_id, r.unit_id, a.action_type, r.quantity,
                   r.reference_balance, r.reference_movement, a.reason, a.requested_by, a.created_at,
                   a.status, a.reviewed_by, a.reviewed_at, a.review_note, r.movement_id
            from approvals a join approval_requests r on r.approval_id=a.id
            where a.organization_id=?
            """;
    private static final RowMapper<Proposal> ROW = (rs, index) -> {
        var reviewedAt = rs.getTimestamp("reviewed_at");
        Long reviewer = rs.getObject("reviewed_by", Long.class);
        long author = rs.getLong("requested_by");
        String status = rs.getString("status");
        return new Proposal(rs.getLong("id"), rs.getLong("product_id"), rs.getLong("location_id"),
                rs.getLong("unit_id"), Type.valueOf(rs.getString("action_type")), rs.getBigDecimal("quantity"),
                rs.getBigDecimal("reference_balance"), rs.getLong("reference_movement"), rs.getString("reason"),
                author, rs.getTimestamp("created_at").toInstant(), status, reviewer,
                reviewedAt == null ? null : reviewedAt.toInstant(), rs.getString("review_note"),
                rs.getObject("movement_id", Long.class), "APPROVED".equals(status) && reviewer != null && reviewer == author);
    };

    private final JdbcTemplate db;
    private final StockEngine engine;
    private final OperationJournal journal;
    private final OrganizationAccess access;

    ApprovalService(JdbcTemplate db, StockEngine engine, OrganizationAccess access, OperationJournal journal) {
        this.db = db;
        this.engine = engine;
        this.journal = journal;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<Proposal> list(SessionIdentity actor, long org, boolean report) {
        access.require(actor, org, report ? APPROVAL_REPORT : APPROVE_CHANGE);
        return db.query(SELECT + (report ? " and a.status <> 'PENDING'" : " and a.status='PENDING'")
                + " order by a.id desc", ROW, org);
    }

    @Transactional
    public Proposal propose(SessionIdentity actor, long org, String key, Request input) {
        access.require(actor, org, PROPOSE_CHANGE);
        if (input.type() == Type.COUNT_ADJUSTMENT) access.require(actor, org, STOCK_COUNT);
        BigDecimal qty = input.quantity();
        if (input.type() == null || qty == null || qty.signum() < 0 ||
                (input.type() == Type.LOSS && qty.signum() == 0) ||
                qty.stripTrailingZeros().scale() > 3 || qty.compareTo(BigDecimal.TEN.pow(12)) >= 0 ||
                key == null || !key.matches("[a-zA-Z0-9._:-]{1,80}"))
            throw new ResponseStatusException(BAD_REQUEST);
        String reason = reason(input.reason());
        // Lock the product before checking the key, but replay even after deactivation.
        if (db.queryForList("select id from products where organization_id=? and id=? for update",
                Long.class, org, input.productId()).isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        Long previous = journal.lookup(actor, OperationJournal.Scope.PROPOSAL, key);
        if (previous != null) {
            var saved = db.queryForObject(SELECT + " and a.id=?", ROW, org, previous);
            if (saved.requestedBy() != actor.userId() || saved.productId() != input.productId() ||
                    saved.type() != input.type() || saved.quantity().compareTo(qty) != 0 ||
                    !saved.reason().equals(reason)) throw new ResponseStatusException(CONFLICT);
            return new Proposal(saved.id(), saved.productId(), saved.locationId(), saved.unitId(), saved.type(),
                    saved.quantity(), saved.referenceBalance(), saved.referenceMovement(), saved.reason(),
                    saved.requestedBy(), saved.createdAt(), "PENDING", null, null, null, null, false);
        }
        var balance = engine.lockBalance(org, input.productId(), qty);
        if (input.type() == Type.LOSS && qty.compareTo(balance.quantity()) > 0)
            throw new ResponseStatusException(CONFLICT, "Saldo insuficiente");
        try {
            db.update("""
                    insert into approvals(organization_id,requested_by,entity_type,entity_id,action_type,reason,request_key)
                    values (?,?,'PRODUCT',?,?,?,?)
                    """, org, actor.userId(), input.productId(), input.type().name(), reason, key);
        } catch (DuplicateKeyException ex) {
            throw new ResponseStatusException(CONFLICT, "Chave já utilizada", ex);
        }
        db.update("""
                insert into approval_requests(approval_id,organization_id,product_id,location_id,unit_id,
                                              quantity,reference_balance,reference_movement)
                select id,organization_id,entity_id,?,?,?,?,? from approvals where organization_id=? and request_key=?
                """, balance.location(), balance.unit(), qty, balance.quantity(),
                engine.lastMovement(org, input.productId()), org, key);
        var result = db.queryForObject(SELECT + " and a.request_key=?", ROW, org, key);
        journal.complete(actor, OperationJournal.Scope.PROPOSAL, key, result.id());
        journal.record(actor, "PROPOSE_" + input.type().name(), "APPROVAL", result.id());
        return result;
    }

    private static String reason(String value) {
        if (value == null || value.isBlank() || value.length() > 255)
            throw new ResponseStatusException(BAD_REQUEST, "Motivo obrigatório de até 255 caracteres");
        return value.strip();
    }

    @Transactional
    public Proposal decide(SessionIdentity actor, long org, long id, Review review) {
        access.require(actor, org, APPROVE_CHANGE);
        if (review.decision() == null) throw new ResponseStatusException(BAD_REQUEST);
        boolean approve = review.decision() == Decision.APPROVED;
        String note = approve && review.note() == null ? null : reason(review.note());
        var rows = db.query(SELECT + " and a.id=? for update", ROW, org, id);
        if (rows.isEmpty()) throw new ResponseStatusException(NOT_FOUND);
        var proposal = rows.getFirst();
        if (!proposal.status().equals("PENDING")) {
            if (proposal.status().equals(review.decision().name()) && actor.userId().equals(proposal.reviewedBy())
                    && java.util.Objects.equals(note, proposal.reviewNote())) return proposal;
            throw new ResponseStatusException(CONFLICT, "Solicitação já decidida");
        }
        if (approve) {
            Long movement = engine.applyApproved(actor, org, proposal);
            db.update("update approval_requests set movement_id=? where organization_id=? and approval_id=?",
                    movement, org, id);
        }
        int changed = db.update("""
                update approvals set status=?, reviewed_by=?, reviewed_at=current_timestamp, review_note=?
                where organization_id=? and id=? and status='PENDING'
                """, review.decision().name(), actor.userId(), note, org, id);
        if (changed != 1) throw new ResponseStatusException(CONFLICT);
        journal.complete(actor, OperationJournal.Scope.DECISION, Long.toString(id), id);
        journal.record(actor, review.decision().name(), "APPROVAL", id);
        return db.queryForObject(SELECT + " and a.id=?", ROW, org, id);
    }
}
