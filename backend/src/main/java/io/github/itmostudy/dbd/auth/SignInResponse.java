package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.user.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class SignInResponse {
    private String token;
    private List<Role> roles;
}
