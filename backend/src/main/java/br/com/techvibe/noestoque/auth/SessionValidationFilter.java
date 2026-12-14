package br.com.techvibe.noestoque.auth;

import br.com.techvibe.noestoque.config.SecurityErrorHandler;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class SessionValidationFilter extends OncePerRequestFilter {
    private final AuthService auth;
    private final SecurityErrorHandler errors;
    public SessionValidationFilter(AuthService auth, SecurityErrorHandler errors) {
        this.auth = auth;
        this.errors = errors;
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof SessionIdentity identity) {
            boolean valid;
            try { valid = auth.isValid(identity); }
            catch (DataAccessException ex) {
                errors.escreverErro(request, response, HttpStatus.SERVICE_UNAVAILABLE, "Serviço temporariamente indisponível");
                return;
            }
            if (!valid) {
                HttpSession session = request.getSession(false);
                if (session != null) session.invalidate();
                SecurityContextHolder.clearContext();
                errors.commence(request, response, new BadCredentialsException("Sessão inválida"));
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
