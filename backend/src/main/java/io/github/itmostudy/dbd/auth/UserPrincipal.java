package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.user.UserRole;
import java.security.Principal;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserPrincipal implements Principal {
    private final String username;
    private final Long userId;
    private final Set<UserRole> roles;

    @Override
    public String getName() {
        return username;
    }

    public boolean hasRole(String role) {
        return roles.stream().anyMatch(value -> value.name().equals(role));
    }
}
