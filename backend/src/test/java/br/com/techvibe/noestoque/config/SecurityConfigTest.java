package br.com.techvibe.noestoque.config;

import java.util.Map;

import br.com.techvibe.noestoque.controller.CsrfController;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.MOCK,
        // Testa a seguranca HTTP sem conectar ao banco ou executar migrations.
        properties = "spring.autoconfigure.exclude="
                + "org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration,"
                + "org.springframework.boot.hibernate.autoconfigure.HibernateJpaAutoConfiguration,"
                + "org.springframework.boot.flyway.autoconfigure.FlywayAutoConfiguration"
)
@AutoConfigureMockMvc
@Import({
        SecurityConfig.class,
        SecurityErrorHandler.class,
        CsrfController.class,
        SecurityConfigTest.RotaPrivadaDeTeste.class
})
@ActiveProfiles("test")
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void devePermitirHealthSemAutenticacao() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void deveFornecerCsrfSemPermitirCache() throws Exception {
        mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.nomeCabecalho").value("X-CSRF-TOKEN"));
    }

    @Test
    void deveBloquearAcessoSemSessaoComApiError() throws Exception {
        mockMvc.perform(get("/test/security/privado"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value(
                        "Autenticação necessária ou sessão expirada"
                ))
                .andExpect(jsonPath("$.path").value("/test/security/privado"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.fields").isEmpty());
    }

    @Test
    void devePermitirConsultaComUsuarioAutenticado() throws Exception {
        mockMvc.perform(
                        get("/test/security/privado")
                                .with(user("usuario-teste"))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value("ok"));
    }

    @Test
    void deveBloquearPostSemCsrfMesmoAutenticado() throws Exception {
        mockMvc.perform(
                        post("/test/security/privado")
                                .with(user("usuario-teste"))
                )
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("Acesso não permitido"))
                .andExpect(jsonPath("$.fields").isEmpty());
    }

    @Test
    void deveAceitarTokenCsrfEmitidoPelaApiNaMesmaSessao() throws Exception {
        MvcResult resultado = mockMvc.perform(
                        get("/api/v1/auth/csrf")
                )
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession sessao =
                (MockHttpSession) resultado
                        .getRequest()
                        .getSession(false);

        String corpo = resultado
                .getResponse()
                .getContentAsString();

        String token = JsonPath.read(
                corpo,
                "$.token"
        );

        String nomeCabecalho = JsonPath.read(
                corpo,
                "$.nomeCabecalho"
        );

        mockMvc.perform(
                        post("/test/security/privado")
                                .session(sessao)
                                .with(user("usuario-teste"))
                                .header(nomeCabecalho, token)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value("ok"));
    }

    @RestController
    static class RotaPrivadaDeTeste {

        @GetMapping("/test/security/privado")
        public Map<String, String> consultar() {
            return Map.of(
                    "resultado",
                    "ok"
            );
        }

        @PostMapping("/test/security/privado")
        public Map<String, String> alterar() {
            return Map.of(
                    "resultado",
                    "ok"
            );
        }
    }
}