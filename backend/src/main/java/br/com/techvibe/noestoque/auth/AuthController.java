package br.com.techvibe.noestoque.auth;

import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Clock;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.csrf.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService service;
    private final SecurityContextRepository contexts;
    private final CsrfTokenRepository csrf;
    private final Clock clock;
    public AuthController(AuthService service, SecurityContextRepository contexts, CsrfTokenRepository csrf, Clock clock) {
        this.service = service;
        this.contexts = contexts;
        this.csrf = csrf;
        this.clock = clock;
    }
    @PostMapping("/login")
    public ResponseEntity<SessionResponse> login(@Valid @RequestBody LoginRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        Authentication authentication = service.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(body.email(), body.senha()));
        new ChangeSessionIdAuthenticationStrategy().onAuthentication(authentication, request, response);
        new CsrfAuthenticationStrategy(csrf).onAuthentication(authentication, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
        return session(authentication, request);
    }
    @GetMapping("/me")
    public ResponseEntity<SessionResponse> me(Authentication authentication, HttpServletRequest request) {
        return session(authentication, request);
    }
    private ResponseEntity<SessionResponse> session(Authentication authentication, HttpServletRequest request) {
        SessionIdentity identity = (SessionIdentity) authentication.getPrincipal();
        long idleDeadline = clock.instant().plusSeconds(request.getSession().getMaxInactiveInterval()).toEpochMilli();
        String role = switch (identity.role()) {
            case "OWNER" -> "dono";
            case "MANAGER" -> "gerente";
            default -> "funcionario";
        };
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new SessionResponse(
                identity.userId().toString(), identity.organizationId().toString(), identity.membershipId().toString(),
                role, Math.min(identity.expiresAt().toEpochMilli(), idleDeadline)));
    }
    @PostMapping("/recuperar-senha")
    public ResponseEntity<Map<String, String>> recover(@Valid @RequestBody RecoveryRequest body) {
        service.recover(body.email());
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).body(Map.of("message",
                "Se houver uma conta elegível para este e-mail, você receberá as instruções de recuperação."));
    }
    @PostMapping("/redefinir-senha")
    public ResponseEntity<Void> reset(@Valid @RequestBody ResetRequest body) {
        service.reset(body.token(), body.senha());
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }
    public record SessionResponse(String usuarioId, String empresaId, String membroId, String perfil, long expiraEm) { }
    public record LoginRequest(@NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 72) String senha) {
        @Override public String toString() { return "LoginRequest[redacted]"; }
    }
    public record RecoveryRequest(@NotBlank @Email @Size(max = 180) String email) {
        @Override public String toString() { return "RecoveryRequest[redacted]"; }
    }
    public record ResetRequest(@NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token,
            @NotBlank @Size(min = 12, max = 72) String senha) {
        @Override public String toString() { return "ResetRequest[redacted]"; }
    }
}
