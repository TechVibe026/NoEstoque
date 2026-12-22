package br.com.techvibe.noestoque.auth;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrganizationAccess {
    public enum Action {
        ORGANIZATION_READ, PRODUCT_READ, PRODUCT_CREATE, PRODUCT_UPDATE, PRODUCT_DISABLE,
        SET_MINIMUM, STOCK_ENTRY, STOCK_EXIT, STOCK_HISTORY, STOCK_COUNT, PROPOSE_CHANGE,
        TEAM_MANAGE, SETTINGS_MANAGE, APPROVE_CHANGE, APPROVAL_REPORT, DASHBOARD_READ
    }

    private final JdbcTemplate jdbc;

    public OrganizationAccess(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public void require(SessionIdentity actor, long organizationId, Action action) {
        if (actor == null || !Long.valueOf(organizationId).equals(actor.organizationId())
                || !Boolean.TRUE.equals(jdbc.queryForObject("""
                    select exists (
                        select 1 from organization_members m
                        join users u on u.id = m.user_id
                        join roles r on r.name = m.role
                        join role_permissions rp on rp.role_id = r.id
                        join permissions p on p.id = rp.permission_id
                        where m.id = ? and m.organization_id = ? and m.user_id = ?
                          and m.active and u.active and m.role = ? and p.name = ?
                          and u.credential_version = ?
                    )
                    """, Boolean.class, actor.membershipId(), organizationId, actor.userId(),
                    actor.role(), action.name(), actor.credentialVersion()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }
}
