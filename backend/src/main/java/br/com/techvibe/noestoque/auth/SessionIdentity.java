package br.com.techvibe.noestoque.auth;

import java.io.Serializable;
import java.time.Instant;

// Only server-derived identity is retained in the session; never a password/hash.
public record SessionIdentity(Long userId, Long membershipId, Long organizationId,
        String role, long credentialVersion, Instant expiresAt) implements Serializable { }
