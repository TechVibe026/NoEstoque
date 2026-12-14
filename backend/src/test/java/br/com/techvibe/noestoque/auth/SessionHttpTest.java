package br.com.techvibe.noestoque.auth;

import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.HttpSession;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.bind.annotation.*;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(SessionHttpTest.TimeoutRoute.class)
class SessionHttpTest {
    @LocalServerPort int port;
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @Test void realContainerUsesSecureHttpOnlyCookieAndExpiresIdleSession() throws Exception {
        jdbc.update("insert into organizations(id,name) values(81001,'HTTP test')");
        jdbc.update("insert into users(id,name,email,password_hash) values(82001,'HTTP test','http-test@example.invalid',?)",
                encoder.encode("test-only-password-123"));
        jdbc.update("insert into organization_members(id,organization_id,user_id,role) values(83001,81001,82001,'EMPLOYEE')");
        try (var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build()) {
            var csrf = client.send(request("/api/v1/auth/csrf").GET().build(), HttpResponse.BodyHandlers.ofString());
            assertThat(csrf.statusCode()).isEqualTo(200);
            String setCookie = csrf.headers().firstValue("set-cookie").orElseThrow();
            assertThat(setCookie).contains("HttpOnly", "Secure", "SameSite=Lax");
            String cookie = setCookie.split(";", 2)[0];
            String token = JsonPath.read(csrf.body(), "$.token");
            var login = client.send(request("/api/v1/auth/login").header("Cookie", cookie)
                    .header("X-CSRF-TOKEN", token).header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString("{\"email\":\"http-test@example.invalid\",\"senha\":\"test-only-password-123\"}"))
                    .build(), HttpResponse.BodyHandlers.ofString());
            assertThat(login.statusCode()).isEqualTo(200);
            String authenticatedCookie = login.headers().firstValue("set-cookie").orElseThrow().split(";", 2)[0];
            assertThat(authenticatedCookie).isNotEqualTo(cookie);
            assertThat(client.send(request("/api/v1/auth/me").header("Cookie", cookie).GET().build(),
                    HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(401);
            assertThat(client.send(request("/test/short-session").header("Cookie", authenticatedCookie).GET().build(),
                    HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(200);
            Thread.sleep(1200); // Real container idle timeout, not a simulated expiration flag.
            assertThat(client.send(request("/api/v1/auth/me").header("Cookie", authenticatedCookie).GET().build(),
                    HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(401);
        } finally {
            jdbc.update("delete from organization_members where id=83001");
            jdbc.update("delete from users where id=82001");
            jdbc.update("delete from organizations where id=81001");
        }
    }
    HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).timeout(Duration.ofSeconds(10));
    }
    @RestController
    static class TimeoutRoute {
        @GetMapping("/test/short-session")
        String shorten(HttpSession session) {
            session.setMaxInactiveInterval(1);
            return "ok";
        }
    }
}
