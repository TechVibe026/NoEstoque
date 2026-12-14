package br.com.techvibe.noestoque.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "password_reset_tokens")
public class ResetToken {
    @Id @Column(name = "token_hash", length = 64) private String tokenHash;
    @Column(name = "user_id") private Long userId;
    @Column(name = "expires_at") private Instant expiresAt;
    protected ResetToken() { }
    public ResetToken(String tokenHash, Long userId, Instant expiresAt) {
        this.tokenHash = tokenHash;
        this.userId = userId;
        this.expiresAt = expiresAt;
    }
    public Long getUserId() { return userId; }
    public Instant getExpiresAt() { return expiresAt; }
}
