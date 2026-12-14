package br.com.techvibe.noestoque.auth;

import java.net.URI;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
public class SmtpRecoveryMailSender implements RecoveryMailSender {
    private final ObjectProvider<JavaMailSender> mail;
    private final String from;
    private final String resetUrl;
    public SmtpRecoveryMailSender(ObjectProvider<JavaMailSender> mail,
            @Value("${app.auth.mail-from:}") String from,
            @Value("${app.auth.reset-url:}") String resetUrl) {
        this.mail = mail;
        this.from = from;
        this.resetUrl = resetUrl;
    }
    @Override public void requireAvailable() {
        try {
            URI uri = URI.create(resetUrl);
            if (mail.getIfAvailable() == null || from.isBlank() || from.contains("\r") || from.contains("\n")
                    || !"https".equals(uri.getScheme()) || uri.getHost() == null
                    || uri.getUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null) {
                throw unavailable();
            }
        } catch (IllegalArgumentException ex) {
            throw unavailable();
        }
    }
    @Override public void send(String email, String token) {
        requireAvailable();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(email);
        message.setSubject("NoEstoque — redefinição de senha");
        // Fragment avoids transmitting the token in access logs and Referer headers.
        message.setText("Para redefinir sua senha, abra o link temporário: " + resetUrl + "#token=" + token
                + "\nSe você não solicitou a alteração, ignore esta mensagem.");
        try {
            mail.getObject().send(message);
        } catch (RuntimeException ex) {
            // Never propagate SMTP diagnostics, recipient, message or token to logs/API.
            throw unavailable();
        }
    }
    private AuthFailure unavailable() {
        return new AuthFailure(HttpStatus.SERVICE_UNAVAILABLE, "Serviço de recuperação indisponível");
    }
}
