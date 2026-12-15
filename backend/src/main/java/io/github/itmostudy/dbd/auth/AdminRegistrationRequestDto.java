package io.github.itmostudy.dbd.auth;

import jakarta.validation.constraints.NotNull;
import lombok.*;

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

