package br.com.techvibe.noestoque.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "organizations")
class Organization {
    @Id private Long id;
    private String name;
    @Column(name = "updated_at") private Instant updatedAt;

    protected Organization() {}

    String name() { return name; }

    void rename(String name, Instant now) {
        if (name.isBlank() || name.length() > 120) throw new IllegalArgumentException();
        this.name = name.strip();
        updatedAt = now;
    }
}
