package br.com.techvibe.noestoque.exception;

import java.util.Map;

import br.com.techvibe.noestoque.controller.HealthController;
import br.com.techvibe.noestoque.service.HealthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = HealthController.class)
@Import({GlobalExceptionHandlerTest.ValidationController.class, HealthService.class})
@ActiveProfiles("test")
class GlobalExceptionHandlerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void deveRetornarTodosOsErrosDeValidacaoSemValoresRejeitados() throws Exception {
        mockMvc.perform(post("/test/errors").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"quantity\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Existem campos inválidos"))
                .andExpect(jsonPath("$.path").value("/test/errors"))
                .andExpect(jsonPath("$.fields.name", containsInAnyOrder("Nome obrigatório", "Nome muito curto")))
                .andExpect(jsonPath("$.fields.quantity[0]").value("Quantidade deve ser positiva"))
                .andExpect(jsonPath("$.rejectedValue").doesNotExist());
    }

    @Test
    void deveAceitarCorpoValido() throws Exception {
        mockMvc.perform(post("/test/errors").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Arroz\",\"quantity\":1}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Arroz"));
    }

    @Test
    void deveRecusarJsonMalformadoSemExporConteudo() throws Exception {
        mockMvc.perform(post("/test/errors").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"privateValue\":\"conteudo-restrito\","))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Corpo da requisição ausente ou inválido"))
                .andExpect(content().string(not(containsString("conteudo-restrito"))));
    }

    @Test
    void deveRecusarCorpoAusente() throws Exception {
        mockMvc.perform(post("/test/errors").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void deveValidarParametroComJakartaValidation() throws Exception {
        mockMvc.perform(get("/test/errors/quantity").param("quantity", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.quantity[0]").value("Quantidade deve ser positiva"));
    }

    @Test
    void devePreservarErrosDeParametroAusenteETipoInvalido() throws Exception {
        mockMvc.perform(get("/test/errors/quantity"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
        mockMvc.perform(get("/test/errors/quantity").param("quantity", "invalido"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void devePreservarExcecaoDeRecursoNaoEncontrado() throws Exception {
        mockMvc.perform(get("/test/errors/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Recurso não encontrado"))
                .andExpect(jsonPath("$.fields").isEmpty());
    }

    @Test
    void deveRetornar404ParaRotaInexistente() throws Exception {
        mockMvc.perform(get("/api/v1/rota-inexistente"))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void devePreservar405ECabecalhoAllow() throws Exception {
        mockMvc.perform(post("/api/v1/health"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("GET")))
                .andExpect(jsonPath("$.status").value(405));
    }

    @Test
    void devePreservar415ParaConteudoNaoSuportado() throws Exception {
        mockMvc.perform(post("/test/errors").contentType(MediaType.TEXT_PLAIN).content("Arroz"))
                .andExpect(status().isUnsupportedMediaType()).andExpect(jsonPath("$.status").value(415));
    }

    @Test
    void deveOcultarDetalhesInternosEQueryString() throws Exception {
        mockMvc.perform(get("/test/errors/unexpected").queryParam("privateValue", "conteudo-restrito"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.message").value("Ocorreu um erro interno"))
                .andExpect(jsonPath("$.path").value("/test/errors/unexpected"))
                .andExpect(jsonPath("$.trace").doesNotExist())
                .andExpect(content().string(not(containsString("conteudo-restrito"))));
    }

    @Test
    void deveTratarRetornoInvalidoComoErroInterno() throws Exception {
        mockMvc.perform(get("/test/errors/invalid-return"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Ocorreu um erro interno"))
                .andExpect(jsonPath("$.fields").isEmpty());
    }

    @Test
    void devePreservarHealthComAdviceAtivo() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.application").value("NoEstoque API"));
    }

    // Endpoints restritos ao contexto de testes; não entram no artefato da aplicação.
    @RestController
    @RequestMapping("/test/errors")
    static class ValidationController {
        @PostMapping
        Input validate(@Valid @RequestBody Input input) { return input; }

        @GetMapping("/quantity")
        Map<String, Integer> quantity(
                @RequestParam @Min(value = 1, message = "Quantidade deve ser positiva") int quantity) {
            return Map.of("quantity", quantity);
        }

        @GetMapping("/missing")
        void missing() { throw new ResourceNotFoundException("Recurso não encontrado"); }

        @GetMapping("/unexpected")
        void unexpected() { throw new IllegalStateException("conteudo-restrito"); }

        @GetMapping("/invalid-return")
        @NotBlank
        String invalidReturn() { return ""; }
    }

    record Input(
            @NotBlank(message = "Nome obrigatório") @Size(min = 3, message = "Nome muito curto") String name,
            @Min(value = 1, message = "Quantidade deve ser positiva") int quantity) { }
}
