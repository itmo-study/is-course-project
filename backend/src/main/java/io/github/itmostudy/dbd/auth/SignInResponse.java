package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.user.UserRole;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SignInResponse {
    private String token;
    private List<UserRole> roles;
}
