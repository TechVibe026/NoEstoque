package br.com.techvibe.noestoque.auth;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.*;
import org.springframework.mail.javamail.JavaMailSender;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;

class SmtpRecoveryMailSenderTest {
    @SuppressWarnings("unchecked")
    ObjectProvider<JavaMailSender> provider=mock(ObjectProvider.class);
    JavaMailSender transport=mock(JavaMailSender.class);
    @Test void disabledSenderNeverPretendsDelivery() {
        var sender=new SmtpRecoveryMailSender(provider,"","");
        assertThatThrownBy(sender::requireAvailable).isInstanceOf(AuthFailure.class);
        verifyNoInteractions(transport);
    }
    @Test void sendsOnlyThroughConfiguredTransportWithFragmentToken() {
        when(provider.getIfAvailable()).thenReturn(transport);
        when(provider.getObject()).thenReturn(transport);
        var sender=new SmtpRecoveryMailSender(provider,"no-reply@example.invalid","https://app.example.invalid/redefinir-senha");
        sender.send("recipient@example.invalid","test-token");
        var capture=org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(transport).send(capture.capture());
        assertThat(capture.getValue().getText()).contains("https://app.example.invalid/redefinir-senha#token=test-token");
        assertThat(capture.getValue().getTo()).containsExactly("recipient@example.invalid");
    }
    @Test void sanitizesTransportErrors() {
        when(provider.getIfAvailable()).thenReturn(transport);
        when(provider.getObject()).thenReturn(transport);
        doThrow(new MailSendException("sensitive-transport-details")).when(transport).send(any(SimpleMailMessage.class));
        var sender=new SmtpRecoveryMailSender(provider,"no-reply@example.invalid","https://app.example.invalid/redefinir-senha");
        assertThatThrownBy(()->sender.send("recipient@example.invalid","test-token"))
                .isInstanceOf(AuthFailure.class).hasMessage("Serviço de recuperação indisponível").hasNoCause();
    }
    @Test void rejectsUnsafeResetUrls() {
        when(provider.getIfAvailable()).thenReturn(transport);
        for(String url:new String[]{"http://app.example.invalid/reset","https://app.example.invalid/reset?token=x",
                "https://user@app.example.invalid/reset","https://app.example.invalid/reset#x","invalid"}) {
            assertThatThrownBy(new SmtpRecoveryMailSender(provider,"no-reply@example.invalid",url)::requireAvailable)
                    .isInstanceOf(AuthFailure.class);
        }
    }
}
