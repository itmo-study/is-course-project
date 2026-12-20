package io.github.itmostudy.dbd.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "app_admin_requests")
@Getter
@Setter
@NoArgsConstructor
public class AdminRegistrationRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @NotNull(message = "Поле name не должно быть пустым")
    @Column(name = "name", unique = true, nullable = false)
    private String name;

    @NotNull(message = "Поле password не должно быть пустым")
    @Column(name = "password")
    private String password;

    public AdminRegistrationRequest(String name, String password) {
        this.name = name;
        this.password = password;
    }
}
