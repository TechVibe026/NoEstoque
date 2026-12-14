package br.com.techvibe.noestoque.auth;

import jakarta.persistence.*;

@Entity
@Table(name = "organization_members")
public class Membership {
    @Id private Long id;
    @Column(name = "organization_id") private Long organizationId;
    @Column(name = "user_id") private Long userId;
    private String role;
    private boolean active;
    protected Membership() { }
    public Long getId() { return id; }
    public Long getOrganizationId() { return organizationId; }
    public Long getUserId() { return userId; }
    public String getRole() { return role; }
    public boolean isActive() { return active; }
}
