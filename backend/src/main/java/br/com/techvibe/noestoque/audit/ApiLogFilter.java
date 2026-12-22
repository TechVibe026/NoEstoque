package br.com.techvibe.noestoque.audit;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class ApiLogFilter extends OncePerRequestFilter {
    private static final Logger LOG = LoggerFactory.getLogger(ApiLogFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = UUID.randomUUID().toString();
        response.setHeader("X-Correlation-ID", id);
        long start = System.nanoTime();
        boolean completed = false;
        try (var ignored = MDC.putCloseable("correlationId", id)) {
            chain.doFilter(request, response);
            completed = true;
        } finally {
            int status = completed ? response.getStatus() : 500;
            if (status >= 400) {
                // Route template only. Never log URLs, keys, request bodies or exception messages.
                Object route = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
                var event = status >= 500 ? LOG.atError() : LOG.atWarn();
                event.log("correlation={} method={} route={} status={} durationMs={}", id,
                        request.getMethod(), route, status, TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start));
            }
        }
    }
}
