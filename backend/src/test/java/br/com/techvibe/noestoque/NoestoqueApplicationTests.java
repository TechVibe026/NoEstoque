package br.com.techvibe.noestoque;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// Contexto completo com banco isolado e migrations; nunca usa o banco dev.
@SpringBootTest
@ActiveProfiles("test")
class NoestoqueApplicationTests {

	@Test
	void contextLoads() {
	}

}
