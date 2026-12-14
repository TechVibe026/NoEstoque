package br.com.techvibe.noestoque.auth;

public interface RecoveryMailSender {
    void requireAvailable();
    void send(String email, String token);
}
