package br.com.techvibe.noestoque.audit;

import br.com.techvibe.noestoque.auth.SessionIdentity;
import org.slf4j.MDC;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.CONFLICT;

@Service
@Transactional(propagation = Propagation.MANDATORY)
public class OperationJournal {
    public enum Scope { MOVEMENT, PROPOSAL, DECISION }
    private final JdbcTemplate db;

    public OperationJournal(JdbcTemplate db) { this.db = db; }

    public void record(SessionIdentity actor, String action, String entity, long id) {
        db.update("""
                insert into audit_logs(organization_id,user_id,membership_id,action_type,entity_type,entity_id,correlation_id)
                values (?,?,?,?,?,?,?)
                """, actor.organizationId(), actor.userId(), actor.membershipId(), action, entity, id,
                MDC.get("correlationId"));
    }

    // Called after authorization and the domain lock. Compare the original fields before returning.
    public Long lookup(SessionIdentity actor, Scope scope, String key) {
        var ids = db.query("""
                select actor_id,entity_id from idempotency_keys
                where organization_id=? and operation=? and request_key=?
                """, (rs, row) -> {
                    if (rs.getLong(1) != actor.userId()) throw new ResponseStatusException(CONFLICT);
                    return rs.getLong(2);
                }, actor.organizationId(), scope.name(), key);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public void complete(SessionIdentity actor, Scope scope, String key, long id) {
        try {
            db.update("""
                    insert into idempotency_keys(organization_id,operation,request_key,actor_id,entity_id)
                    values (?,?,?,?,?)
                    """, actor.organizationId(), scope.name(), key, actor.userId(), id);
        } catch (DuplicateKeyException conflict) {
            throw new ResponseStatusException(CONFLICT, "Chave já utilizada", conflict);
        }
    }
}
