package io.github.itmostudy.dbd.auth;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class AdminRegistrationRequestDto {
    @NotNull
    private long id;

    @NotNull
    private String name;
}
