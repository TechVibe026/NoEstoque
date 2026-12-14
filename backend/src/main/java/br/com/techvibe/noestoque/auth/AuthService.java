package br.com.techvibe.noestoque.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService implements AuthenticationProvider {
    private final AccountRepository accounts;
    private final MembershipRepository memberships;
    private final ResetTokenRepository tokens;
    private final PasswordEncoder encoder;
    private final RecoveryMailSender mail;
    private final Clock clock;
    private final Duration sessionLifetime;
    private final Duration resetLifetime;
    private final SecureRandom random = new SecureRandom();
    private final String dummyHash;

    public AuthService(AccountRepository accounts, MembershipRepository memberships,
            ResetTokenRepository tokens, PasswordEncoder encoder, RecoveryMailSender mail, Clock clock,
            @Value("${app.auth.session-lifetime:8h}") Duration sessionLifetime,
            @Value("${app.auth.reset-lifetime:30m}") Duration resetLifetime) {
        this.accounts = accounts;
        this.memberships = memberships;
        this.tokens = tokens;
        this.encoder = encoder;
        this.mail = mail;
        this.clock = clock;
        this.sessionLifetime = sessionLifetime;
        this.resetLifetime = resetLifetime;
        if (sessionLifetime.isNegative() || sessionLifetime.isZero() || resetLifetime.isNegative() || resetLifetime.isZero()) {
            throw new IllegalArgumentException("Prazos de autenticação devem ser positivos");
        }
        dummyHash = encoder.encode(UUID.randomUUID().toString());
    }

    @Override @Transactional
    public Authentication authenticate(Authentication request) {
        Account account = accounts.lockByEmail(normalizeEmail(request.getName())).orElse(null);
        String password = Objects.toString(request.getCredentials(), "");
        boolean matches = matches(password, account == null ? dummyHash : account.getPasswordHash());
        if (!matches || account == null || !account.isActive()) throw badCredentials();
        List<Membership> links = memberships.findByUserIdAndActiveTrueOrderById(account.getId());
        // V1 has no company-selection flow. Never select an arbitrary tenant.
        if (links.size() != 1 || !Set.of("OWNER", "MANAGER", "EMPLOYEE").contains(links.getFirst().getRole())) {
            throw badCredentials();
        }
        Membership link = links.getFirst();
        SessionIdentity identity = new SessionIdentity(account.getId(), link.getId(), link.getOrganizationId(),
                link.getRole(), account.getCredentialVersion(), clock.instant().plus(sessionLifetime));
        return UsernamePasswordAuthenticationToken.authenticated(identity, null,
                List.of(new SimpleGrantedAuthority("ROLE_" + identity.role())));
    }

    private boolean matches(String password, String hash) {
        try { return encoder.matches(password, hash); }
        catch (IllegalArgumentException ex) { return false; }
    }
    @Override public boolean supports(Class<?> type) {
        return UsernamePasswordAuthenticationToken.class.isAssignableFrom(type);
    }
    private BadCredentialsException badCredentials() {
        return new BadCredentialsException("E-mail ou senha inválidos");
    }

    @Transactional(readOnly = true)
    public boolean isValid(SessionIdentity identity) {
        if (!clock.instant().isBefore(identity.expiresAt())) return false;
        Account account = accounts.findById(identity.userId()).orElse(null);
        Membership link = memberships.findById(identity.membershipId()).orElse(null);
        return account != null && account.isActive() && account.getCredentialVersion() == identity.credentialVersion()
                && link != null && link.isActive() && link.getUserId().equals(identity.userId())
                && link.getOrganizationId().equals(identity.organizationId()) && link.getRole().equals(identity.role());
    }

    @Transactional
    public void recover(String email) {
        // The same unavailable response for every address when SMTP is not configured.
        mail.requireAvailable();
        Account account = accounts.lockByEmail(normalizeEmail(email)).orElse(null);
        if (account == null || !account.isActive()) return;
        if (memberships.findByUserIdAndActiveTrueOrderById(account.getId()).isEmpty()) return;
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokens.deleteForUser(account.getId());
        tokens.saveAndFlush(new ResetToken(hashToken(token), account.getId(), clock.instant().plus(resetLifetime)));
        mail.send(account.getEmail(), token);
    }

    @Transactional
    public void reset(String token, String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new AuthFailure(HttpStatus.BAD_REQUEST, "A senha deve ter no máximo 72 bytes UTF-8");
        }
        String hash = hashToken(token);
        ResetToken candidate = tokens.findById(hash).orElseThrow(this::invalidToken);
        Account account = accounts.lockById(candidate.getUserId()).orElseThrow(this::invalidToken);
        // Bulk deletion check after locking the user also rejects concurrent reuse.
        if (!tokens.existsById(hash) || !account.isActive() || !clock.instant().isBefore(candidate.getExpiresAt())) {
            throw invalidToken();
        }
        account.resetPassword(encoder.encode(password), clock.instant());
        tokens.deleteForUser(account.getId());
    }
    private AuthFailure invalidToken() {
        return new AuthFailure(HttpStatus.BAD_REQUEST, "Link de recuperação inválido ou expirado");
    }
    static String normalizeEmail(String email) { return email.strip().toLowerCase(Locale.ROOT); }
    public static String hashToken(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) { throw new IllegalStateException("SHA-256 indisponível"); }
    }
}
