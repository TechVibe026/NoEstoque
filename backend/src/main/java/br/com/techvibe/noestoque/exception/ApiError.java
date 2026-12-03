package br.com.techvibe.noestoque.exception;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;


public record ApiError(
       LocalDateTime timestamp,
       int status,
       String error,
       String message,
       String path,
       Map<String, List<String>> fields
) {
    public ApiError(LocalDateTime timestamp, int status, String error, String message, String path) {
        this(timestamp, status, error, message, path, Map.of());
    }
}



