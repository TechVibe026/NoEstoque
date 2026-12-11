package br.com.techvibe.noestoque.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class CsrfController {

    @GetMapping("/csrf")
    public ResponseEntity<CsrfResponse> obterToken(CsrfToken csrfToken) {
        CsrfResponse resposta = new CsrfResponse(
                csrfToken.getToken(),
                csrfToken.getHeaderName()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(resposta);
    }

    public record CsrfResponse(
            String token,
            String nomeCabecalho
    ) {
    }
}