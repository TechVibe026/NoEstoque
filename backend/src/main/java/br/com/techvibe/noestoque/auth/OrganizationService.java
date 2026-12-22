package br.com.techvibe.noestoque.auth;

import br.com.techvibe.noestoque.audit.OperationJournal;
import jakarta.persistence.EntityManager;
import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static br.com.techvibe.noestoque.auth.OrganizationAccess.Action.*;

@Service
@Transactional
class OrganizationService {
    record Company(long id, String name) {}
    record Member(long id, String name, String role, boolean active) {}

    private final OperationJournal journal;
    private final OrganizationAccess access;
    private final EntityManager db;
    private final AccountRepository accounts;
    private final PasswordEncoder passwords;
    private final Clock clock;

    OrganizationService(OrganizationAccess access, EntityManager db, AccountRepository accounts,
                        PasswordEncoder passwords, Clock clock, OperationJournal journal) {
        this.journal = journal;
        this.access = access;
        this.db = db;
        this.accounts = accounts;
        this.passwords = passwords;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    Company get(SessionIdentity actor, long id) {
        access.require(actor, id, ORGANIZATION_READ);
        return new Company(id, db.find(Organization.class, id).name());
    }

    Company rename(SessionIdentity actor, long id, String name) {
        access.require(actor, id, SETTINGS_MANAGE);
        Organization organization = db.find(Organization.class, id);
        organization.rename(name, clock.instant());
        journal.record(actor, "RENAME", "ORGANIZATION", id);
        return new Company(id, organization.name());
    }

    @Transactional(readOnly = true)
    List<Member> members(SessionIdentity actor, long id) {
        access.require(actor, id, TEAM_MANAGE);
        return db.createQuery("""
                select m.id, a.name, m.role, m.active from Membership m
                join Account a on a.id = m.userId
                where m.organizationId = :id order by m.id
                """, Member.class).setParameter("id", id).getResultList();
    }

    Member createEmployee(SessionIdentity actor, long id, String name, String email) {
        access.require(actor, id, TEAM_MANAGE);
        // Never link an existing identity to another company via its email.
        Account account = Account.newEmployee(name, email,
                passwords.encode(UUID.randomUUID().toString()), clock.instant());
        try {
            accounts.saveAndFlush(account);
        } catch (DataIntegrityViolationException duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        Membership member = Membership.employee(id, account.getId());
        db.persist(member);
        journal.record(actor, "CREATE", "MEMBERSHIP", member.getId());
        return new Member(member.getId(), account.getName(), member.getRole(), member.isActive());
    }

    void deactivate(SessionIdentity actor, long id, long memberId) {
        access.require(actor, id, TEAM_MANAGE);
        Membership member = db.createQuery("""
                select m from Membership m where m.organizationId = :id
                and m.id = :memberId and m.role = 'EMPLOYEE'
                """, Membership.class).setParameter("id", id).setParameter("memberId", memberId)
                .getResultStream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!member.isActive()) return;
        member.deactivateEmployee();
        journal.record(actor, "DEACTIVATE", "MEMBERSHIP", memberId);
    }
}
