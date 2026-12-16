package br.com.techvibe.noestoque.auth;

import jakarta.persistence.*;

@Entity
@Table(name = "organization_members")
public class Membership {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "organization_id") private Long organizationId;
    @Column(name = "user_id") private Long userId;
    private String role;
    private boolean active;
    protected Membership() { }
    static Membership employee(Long organizationId, Long userId) {
        Membership member = new Membership();
        member.organizationId = organizationId;
        member.userId = userId;
        member.role = "EMPLOYEE";
        member.active = true;
        return member;
    }

    void deactivateEmployee() {
        if (!"EMPLOYEE".equals(role)) throw new IllegalStateException();
        active = false;
    }

    public Long getId() { return id; }
    public Long getOrganizationId() { return organizationId; }
    public Long getUserId() { return userId; }
    public String getRole() { return role; }
    public boolean isActive() { return active; }
}
