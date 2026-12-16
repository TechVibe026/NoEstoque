package br.com.techvibe.noestoque.auth;

import com.jayway.jsonpath.JsonPath;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;
    @Autowired AuthService service;
    @MockitoBean RecoveryMailSender mail;
    @MockitoBean Clock clock;
    final Instant now = Instant.parse("2026-12-13T12:00:00Z");
    final AtomicReference<String> delivered = new AtomicReference<>();
    final String email = "auth-test@example.invalid";
    final String password = "test-only-password-123";

    @BeforeEach void setup() {
        when(clock.instant()).thenReturn(now);
        when(clock.getZone()).thenReturn(ZoneOffset.UTC);
        jdbc.update("delete from password_reset_tokens");
        jdbc.update("delete from organization_members");
        jdbc.update("delete from users");
        jdbc.update("delete from organizations");
        jdbc.update("insert into organizations(id, name) values(91001, 'Auth test')");
        jdbc.update("insert into organizations(id, name) values(91002, 'Other test')");
        jdbc.update("insert into users(id,name,email,password_hash) values(92001,'Auth test',?,?)", email, encoder.encode(password));
        jdbc.update("insert into organization_members(id,organization_id,user_id,role) values(93001,91001,92001,'OWNER')");
        delivered.set(null);
        doAnswer(call -> { delivered.set(call.getArgument(1)); return null; }).when(mail).send(anyString(), anyString());
    }
    record Browser(MockHttpSession session, String csrf) { }
    Browser browser(MockHttpSession session) throws Exception {
        var request = get("/api/v1/auth/csrf");
        if (session != null) request.session(session);
        MvcResult result = mvc.perform(request).andExpect(status().isOk()).andReturn();
        return new Browser((MockHttpSession) result.getRequest().getSession(false),
                JsonPath.read(result.getResponse().getContentAsString(), "$.token"));
    }
    ResultActions postJson(String route, String json, Browser browser) throws Exception {
        return mvc.perform(post("/api/v1/auth/" + route).session(browser.session())
                .header("X-CSRF-TOKEN", browser.csrf()).contentType("application/json").content(json));
    }
    Browser login() throws Exception {
        Browser browser = browser(null);
        MvcResult result = postJson("login", "{\"email\":\"" + email + "\",\"senha\":\"" + password + "\"}", browser)
                .andExpect(status().isOk()).andReturn();
        return browser((MockHttpSession)result.getRequest().getSession(false));
    }
    String recovery() throws Exception {
        postJson("recuperar-senha", "{\"email\":\"" + email + "\"}", browser(null)).andExpect(status().isAccepted());
        return delivered.get();
    }
    String resetJson(String token, String password) {
        return "{\"token\":\"" + token + "\",\"senha\":\"" + password + "\"}";
    }

    @Test void loginPersistsSessionAndRotatesIdAndCsrf() throws Exception {
        Browser before = browser(null);
        String oldId = before.session().getId();
        postJson("login", "{\"email\":\"AUTH-TEST@EXAMPLE.INVALID\",\"senha\":\""+password+"\"}", before)
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.usuarioId").value("92001"))
                .andExpect(jsonPath("$.empresaId").value("91001"))
                .andExpect(jsonPath("$.perfil").value("dono"))
                .andExpect(jsonPath("$.expiraEm").isNumber())
                .andExpect(jsonPath("$.senha").doesNotExist());
        assertThat(before.session().getId()).isNotEqualTo(oldId);
        mvc.perform(get("/api/v1/auth/me").session(before.session()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.membroId").value("93001"));
        postJson("logout", "{}", before).andExpect(status().isForbidden());
        var context = (org.springframework.security.core.context.SecurityContext)before.session()
                .getAttribute("SPRING_SECURITY_CONTEXT");
        assertThat(context.getAuthentication().getCredentials()).isNull();
        assertThat(context.getAuthentication().getPrincipal().toString()).doesNotContain(password, "{bcrypt}");
    }
    @ParameterizedTest @ValueSource(strings={"OWNER", "MANAGER", "EMPLOYEE"})
    void supportsAllApprovedRoles(String role) throws Exception {
        jdbc.update("update organization_members set role=?", role);
        Browser session=login();
        mvc.perform(get("/api/v1/auth/me").session(session.session())).andExpect(status().isOk())
                .andExpect(jsonPath("$.perfil").value(Map.of("OWNER","dono","MANAGER","gerente","EMPLOYEE","funcionario").get(role)));
    }
    @ParameterizedTest @ValueSource(strings={"wrong-password", "missing-account", "inactive-user", "inactive-member", "no-member", "ambiguous-company"})
    void rejectsInvalidAccessWithoutLeakingIdentity(String scenario) throws Exception {
        String candidateEmail=email;
        String candidatePassword=password;
        switch(scenario) {
            case "wrong-password" -> candidatePassword="wrong";
            case "missing-account" -> candidateEmail="missing@example.invalid";
            case "inactive-user" -> jdbc.update("update users set active=false");
            case "inactive-member" -> jdbc.update("update organization_members set active=false");
            case "no-member" -> jdbc.update("delete from organization_members");
            case "ambiguous-company" -> jdbc.update("insert into organization_members(id,organization_id,user_id,role) values(93002,91002,92001,'OWNER')");
        }
        Browser browser=browser(null);
        postJson("login","{\"email\":\""+candidateEmail+"\",\"senha\":\""+candidatePassword+"\"}",browser)
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.message").value("E-mail ou senha inválidos"));
        mvc.perform(get("/api/v1/auth/me").session(browser.session())).andExpect(status().isUnauthorized());
    }
    @ParameterizedTest @ValueSource(strings={"login","logout","recuperar-senha","redefinir-senha"})
    void everyMutationRequiresCsrf(String endpoint) throws Exception {
        mvc.perform(post("/api/v1/auth/"+endpoint).contentType("application/json").content("{}"))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.status").value(403));
    }
    @Test void csrfCannotCrossSessions() throws Exception {
        Browser a=browser(null), b=browser(null);
        postJson("login", "{}",new Browser(b.session(), a.csrf())).andExpect(status().isForbidden());
    }
    @Test void logoutInvalidatesSessionAndDeletesCookie() throws Exception {
        Browser session=login();
        postJson("logout","{}",session).andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("JSESSIONID",0));
        assertThat(session.session().isInvalid()).isTrue();
        mvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());
    }
    @ParameterizedTest @ValueSource(strings={"expired","user-disabled","member-disabled","role-changed","company-changed","member-deleted"})
    void revalidatesServerIdentityOnEveryRequest(String scenario) throws Exception {
        Browser session=login();
        switch(scenario) {
            case "expired" -> when(clock.instant()).thenReturn(now.plus(Duration.ofHours(8)));
            case "user-disabled" -> jdbc.update("update users set active=false");
            case "member-disabled" -> jdbc.update("update organization_members set active=false");
            case "role-changed" -> jdbc.update("update organization_members set role='EMPLOYEE'");
            case "company-changed" -> jdbc.update("update organization_members set organization_id=91002");
            case "member-deleted" -> jdbc.update("delete from organization_members");
        }
        mvc.perform(get("/api/v1/auth/me").session(session.session())).andExpect(status().isUnauthorized());
        assertThat(session.session().isInvalid()).isTrue();
    }
    @Test void recoveryOnlyPersistsHashAndDoesNotExposeAccount() throws Exception {
        String token=recovery();
        assertThat(token).matches("[A-Za-z0-9_-]{43}");
        assertThat(jdbc.queryForObject("select token_hash from password_reset_tokens",String.class))
                .isEqualTo(AuthService.hashToken(token)).isNotEqualTo(token);
        String existing=postJson("recuperar-senha","{\"email\":\""+email+"\"}",browser(null))
                .andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();
        String missing=postJson("recuperar-senha","{\"email\":\"missing@example.invalid\"}",browser(null))
                .andExpect(status().isAccepted()).andReturn().getResponse().getContentAsString();
        assertThat(existing).isEqualTo(missing).doesNotContain(token);
    }
    @Test void disabledEmailReturns503ForAnyAddress() throws Exception {
        doThrow(new AuthFailure(HttpStatus.SERVICE_UNAVAILABLE,"Serviço de recuperação indisponível")).when(mail).requireAvailable();
        for(String address:List.of(email,"missing@example.invalid")) {
            postJson("recuperar-senha","{\"email\":\""+address+"\"}",browser(null)).andExpect(status().isServiceUnavailable());
        }
        assertThat(jdbc.queryForObject("select count(*) from password_reset_tokens",Long.class)).isZero();
        verify(mail, never()).send(anyString(),anyString());
    }
    @Test void smtpFailureRollsBackNewTokenAndPreservesPreviousLink() throws Exception {
        String oldToken=recovery();
        doThrow(new AuthFailure(HttpStatus.SERVICE_UNAVAILABLE,"Serviço de recuperação indisponível")).when(mail).send(anyString(),anyString());
        postJson("recuperar-senha","{\"email\":\""+email+"\"}",browser(null)).andExpect(status().isServiceUnavailable());
        assertThat(jdbc.queryForObject("select token_hash from password_reset_tokens",String.class)).isEqualTo(AuthService.hashToken(oldToken));
    }
    @Test void resetChangesHashRevokesAllSessionsAndRejectsReuse() throws Exception {
        Browser first=login(), second=login();
        String oldHash=jdbc.queryForObject("select password_hash from users",String.class);
        String token=recovery();
        postJson("redefinir-senha", resetJson(token,"new-test-password-123"),browser(null)).andExpect(status().isNoContent());
        String newHash=jdbc.queryForObject("select password_hash from users",String.class);
        assertThat(newHash).isNotEqualTo(oldHash);
        assertThat(encoder.matches("new-test-password-123",newHash)).isTrue();
        for(Browser session:List.of(first,second)) {
            mvc.perform(get("/api/v1/auth/me").session(session.session())).andExpect(status().isUnauthorized());
        }
        postJson("redefinir-senha", resetJson(token,"another-password-123"),browser(null)).andExpect(status().isBadRequest());
        postJson("login","{\"email\":\""+email+"\",\"senha\":\""+password+"\"}",browser(null)).andExpect(status().isUnauthorized());
        postJson("login","{\"email\":\""+email+"\",\"senha\":\"new-test-password-123\"}",browser(null)).andExpect(status().isOk());
    }
    @Test void expiredLinkAndSupersededLinkAreRejected() throws Exception {
        String first=recovery(), second=recovery();
        postJson("redefinir-senha",resetJson(first,password),browser(null)).andExpect(status().isBadRequest());
        when(clock.instant()).thenReturn(now.plus(Duration.ofMinutes(30)));
        postJson("redefinir-senha",resetJson(second,password),browser(null)).andExpect(status().isBadRequest());
    }
    @Test void concurrentTokenUseChangesPasswordExactlyOnce() throws Exception {
        String token=recovery();
        CountDownLatch start=new CountDownLatch(1);
        try(var executor=Executors.newFixedThreadPool(2)) {
            Callable<Boolean> attempt=()->{ start.await(); try { service.reset(token,"new-test-password-123"); return true; }
                catch(AuthFailure ex) { return false; } };
            var a=executor.submit(attempt);
            var b=executor.submit(attempt);
            start.countDown();
            assertThat(List.of(a.get(10,TimeUnit.SECONDS),b.get(10,TimeUnit.SECONDS))).containsExactlyInAnyOrder(true,false);
        }
        assertThat(jdbc.queryForObject("select credential_version from users",Long.class)).isEqualTo(1);
    }
    @Test void malformedInputsDoNotLeakSecrets() throws Exception {
        String token=recovery();
        postJson("redefinir-senha",resetJson(token,"short"),browser(null)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.senha").isArray()).andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString(token))));
        postJson("redefinir-senha",resetJson(token,"á".repeat(40)),browser(null)).andExpect(status().isBadRequest());
        postJson("login","{\"email\":\"invalid\",\"senha\":\"secret\"}",browser(null)).andExpect(status().isBadRequest());
        postJson("login","{",browser(null)).andExpect(status().isBadRequest());
    }
    @Test void corsAllowsOnlyConfiguredOriginWithCredentials() throws Exception {
        mvc.perform(options("/api/v1/auth/login").header("Origin","http://localhost:4200")
                .header("Access-Control-Request-Method","POST").header("Access-Control-Request-Headers","content-type,x-csrf-token"))
                .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Credentials","true"));
        mvc.perform(options("/api/v1/auth/login").header("Origin","https://untrusted.invalid")
                .header("Access-Control-Request-Method","POST")).andExpect(status().isForbidden());
    }

    @Autowired OrganizationAccess access;
    static final String ORG = "/api/v1/organizations/91001";

    @Test void employeeCannotManageTeamOrSettings() throws Exception {
        jdbc.update("update organization_members set role='EMPLOYEE'");
        Browser b = login();
        mvc.perform(get(ORG).session(b.session())).andExpect(status().isOk());
        mvc.perform(get(ORG + "/members").session(b.session())).andExpect(status().isForbidden());
        mvc.perform(patch(ORG).session(b.session()).header("X-CSRF-TOKEN", b.csrf())
                .contentType("application/json").content("{\"name\":\"Changed\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post(ORG + "/members").session(b.session()).header("X-CSRF-TOKEN", b.csrf())
                .contentType("application/json").content("{\"name\":\"Test\",\"email\":\"a@example.invalid\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(delete(ORG + "/members/93001").session(b.session()).header("X-CSRF-TOKEN", b.csrf()))
                .andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select name from organizations where id=91001", String.class))
                .isEqualTo("Auth test");
    }

    @Test void employeeCanProposeButCannotApproveOrForgeOwner() {
        jdbc.update("update organization_members set role='EMPLOYEE'");
        var employee = new SessionIdentity(92001L, 93001L, 91001L, "EMPLOYEE", 0, now.plusSeconds(60));
        var forged = new SessionIdentity(92001L, 93001L, 91001L, "OWNER", 0, now.plusSeconds(60));
        access.require(employee, 91001, OrganizationAccess.Action.PROPOSE_CHANGE);
        for (var actor : List.of(employee, forged)) {
            assertThatThrownBy(() -> access.require(actor, 91001, OrganizationAccess.Action.APPROVE_CHANGE))
                    .isInstanceOf(org.springframework.web.server.ResponseStatusException.class)
                    .hasMessageContaining("403");
        }
        jdbc.update("update organization_members set role='OWNER'");
        access.require(forged, 91001, OrganizationAccess.Action.APPROVE_CHANGE);
    }

    @Test void ownerCannotAccessOtherCompanyOrDeactivateOwner() throws Exception {
        jdbc.update("insert into users(id,name,email,password_hash) values(92002,'Other','other@example.invalid','unused')");
        jdbc.update("insert into organization_members(id,organization_id,user_id,role) values(93002,91002,92002,'EMPLOYEE')");
        Browser b = login();
        mvc.perform(get("/api/v1/organizations/91002/members").session(b.session()))
                .andExpect(status().isForbidden());
        mvc.perform(get(ORG + "/members").session(b.session())).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].role").value("OWNER"));
        for (long member : List.of(93001L, 93002L)) {
            mvc.perform(delete(ORG + "/members/" + member).session(b.session()).header("X-CSRF-TOKEN", b.csrf()))
                    .andExpect(status().isNotFound());
        }
        assertThat(jdbc.queryForObject("select count(*) from organization_members where active", Integer.class))
                .isEqualTo(2);
    }

    @Test void ownerCreatesOnlyLocalEmployeeAndPreservesHistory() throws Exception {
        Browser b = login();
        mvc.perform(patch(ORG).session(b.session()).header("X-CSRF-TOKEN", b.csrf())
                .contentType("application/json").content("{\"name\":\" Loja \"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Loja"));
        String body = """
                {"name":"Ana","email":"ana@example.invalid","role":"OWNER","organizationId":91002}
                """;
        var result = mvc.perform(post(ORG + "/members").session(b.session()).header("X-CSRF-TOKEN", b.csrf())
                .contentType("application/json").content(body)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("EMPLOYEE")).andReturn();
        Number id = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        mvc.perform(delete(ORG + "/members/" + id).session(b.session()).header("X-CSRF-TOKEN", b.csrf()))
                .andExpect(status().isNoContent());
        assertThat(jdbc.queryForObject("select active from organization_members where id=? and organization_id=91001",
                Boolean.class, id)).isFalse();
    }
}
