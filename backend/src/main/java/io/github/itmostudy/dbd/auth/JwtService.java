package io.github.itmostudy.dbd.auth;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import io.github.itmostudy.dbd.common.exception.AuthenticationException;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRole;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.context.Initialized;
import jakarta.enterprise.event.Observes;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@ApplicationScoped
public class JwtService {
    private static final Duration TOKEN_LIFETIME = Duration.ofHours(1); // 1 час = 3_600_000, 1 минута = 60_000
    private static final String INVALID_TOKEN = "Invalid or expired token";

    private Algorithm algorithm;
    private JWTVerifier verifier;

    void initialize(@Observes @Initialized(ApplicationScoped.class) Object event) {
        String secret = System.getenv("JWT_SECRET");
        if (secret == null || secret.isBlank() || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must contain at least 32 bytes");
        }

        algorithm = Algorithm.HMAC256(secret);
        verifier = JWT.require(algorithm).build();
    }

    public String issue(User user) {
        String[] roles = user.getRoles().stream().map(UserRole::name).toArray(String[]::new);
        // TODO: стоит добавлять в JWT еще и id
        return JWT.create()
                .withSubject(user.getUsername())
                .withClaim("id", user.getId())
                .withArrayClaim("roles", roles)
                .withExpiresAt(Date.from(Instant.now().plus(TOKEN_LIFETIME)))
                .sign(algorithm);
    }

    public UserPrincipal verify(String token) {
        try {
            // декодируем и проверяем токен
            DecodedJWT jwt = verifier.verify(token);

            // если токен валидный, извлекаем информацию, например, имя пользователя
            String username = jwt.getSubject();
            Long userId = jwt.getClaim("id").asLong();
            if (username == null || username.isBlank() || userId == null || jwt.getExpiresAt() == null) {
                throw new AuthenticationException(INVALID_TOKEN);
            }

            // извлечение ролей
            List<UserRole> roles = jwt.getClaim("roles").asList(UserRole.class);
            if (roles == null || roles.isEmpty() || roles.stream().anyMatch(Objects::isNull)) {
                throw new AuthenticationException(INVALID_TOKEN);
            }
            return new UserPrincipal(username, userId, Set.copyOf(roles));
        } catch (JWTVerificationException | IllegalArgumentException e) {
            throw new AuthenticationException(INVALID_TOKEN);
        }
    }
}
