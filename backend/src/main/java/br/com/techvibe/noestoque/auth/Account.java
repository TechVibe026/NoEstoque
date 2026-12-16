package br.com.techvibe.noestoque.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class Account {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String email;
    @Column(name = "password_hash")
    private String passwordHash;
    private boolean active;
    @Column(name = "credential_version")
    private long credentialVersion;
    @Column(name = "updated_at")
    private Instant updatedAt;

    protected Account() { }
    static Account newEmployee(String name, String email, String randomHash, Instant now) {
        Account account = new Account();
        account.name = name.strip();
        account.email = AuthService.normalizeEmail(email);
        account.passwordHash = randomHash;
        account.updatedAt = now;
        account.active = true;
        return account;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public boolean isActive() { return active; }
    public long getCredentialVersion() { return credentialVersion; }
    public void resetPassword(String hash, Instant now) {
        passwordHash = hash;
        credentialVersion++;
        updatedAt = now;
    }
}
