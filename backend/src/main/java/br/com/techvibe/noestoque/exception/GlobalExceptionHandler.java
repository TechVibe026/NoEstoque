package br.com.techvibe.noestoque.exception;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Object> handleResourceNotFound(ResourceNotFoundException ex, WebRequest request) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(error(HttpStatus.NOT_FOUND, ex.getMessage(), request, Map.of()));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, List<String>> fields = new LinkedHashMap<>();
        ex.getBindingResult().getAllErrors().forEach(validationError -> {
            String field = validationError instanceof FieldError fieldError ? fieldError.getField() : "_global";
            addError(fields, field, validationError.getDefaultMessage());
        });
        return handleExceptionInternal(ex, error(status, "Existem campos inválidos", request, fields),
                headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (ex.isForReturnValue()) {
            return handleExceptionInternal(ex, null, headers, status, request);
        }
        Map<String, List<String>> fields = new LinkedHashMap<>();
        ex.getParameterValidationResults().forEach(result -> {
            String parameter = result.getMethodParameter().getParameterName();
            String name = parameter != null ? parameter : "arg" + result.getMethodParameter().getParameterIndex();
            result.getResolvableErrors().forEach(validationError -> {
                String field = validationError instanceof FieldError fieldError ? fieldError.getField() : name;
                addError(fields, field, validationError.getDefaultMessage());
            });
        });
        return handleExceptionInternal(ex, error(status, "Existem campos inválidos", request, fields),
                headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        if (!(body instanceof ApiError)) {
            String message = status.is5xxServerError() ? "Ocorreu um erro interno" : "Requisição inválida";
            if (ex instanceof HttpMessageNotReadableException) {
                message = "Corpo da requisição ausente ou inválido";
            } else if (status.value() == HttpStatus.NOT_FOUND.value()) {
                message = "Recurso não encontrado";
            }
            body = error(status, message, request, Map.of());
        }
        return super.handleExceptionInternal(ex, body, headers, status, request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpected(Exception ex, WebRequest request) {
        // Não registrar payload, query string ou mensagens que possam conter credenciais.
        logger.error("Falha não tratada na API: " + ex.getClass().getName());
        return handleExceptionInternal(ex, null, HttpHeaders.EMPTY, HttpStatus.INTERNAL_SERVER_ERROR, request);
    }

    private ApiError error(HttpStatusCode status, String message, WebRequest request,
            Map<String, List<String>> fields) {
        HttpStatus httpStatus = HttpStatus.resolve(status.value());
        String reason = httpStatus != null ? httpStatus.getReasonPhrase() : "HTTP Error";
        String path = ((ServletWebRequest) request).getRequest().getRequestURI();
        return new ApiError(LocalDateTime.now(), status.value(), reason, message, path, fields);
    }

    private void addError(Map<String, List<String>> fields, String field, String message) {
        fields.computeIfAbsent(field, key -> new ArrayList<>())
                .add(message != null ? message : "Valor inválido");
    }
}

