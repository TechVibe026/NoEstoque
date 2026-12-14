package br.com.techvibe.noestoque.auth;

import br.com.techvibe.noestoque.exception.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

@Order(-1)
@RestControllerAdvice
public class AuthExceptionHandler {
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiError> authentication(AuthenticationException ex, HttpServletRequest request) {
        return error(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos", request);
    }
    @ExceptionHandler(AuthFailure.class)
    public ResponseEntity<ApiError> failure(AuthFailure ex, HttpServletRequest request) {
        return error(ex.getStatus(), ex.getMessage(), request);
    }
    private ResponseEntity<ApiError> error(HttpStatus status, String message, HttpServletRequest request) {
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(new ApiError(
                LocalDateTime.now(), status.value(), status.getReasonPhrase(), message, request.getRequestURI()));
    }
}
