package io.github.itmostudy.dbd.auth;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRole;
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.inject.Named;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import java.util.*;

@Named(value = "authController")
@ApplicationScoped
@Path("/auth")
public class AuthController {

    private final static String SECRET_KEY = "secret_key";

    @Inject
    private AuthService authService;

    @PostConstruct
    private void init() {
        System.out.println("AuthController initialized");
    }

    @POST
    @Path("/sign-in")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse signIn(@NotNull @Valid AuthRequest authRequest) {
        System.out.println("User is trying to sign in");

        User userStored = authService.authenticate(authRequest);

        // TODO: стоит добавлять в JWT еще и id
        String token = JWT.create()
                .withSubject(userStored.getUsername())
                .withClaim("id", userStored.getId())
                .withClaim("roles", userStored.getRoles().toString())
                .withExpiresAt(new Date(System.currentTimeMillis() + 3_600_000)) // 1 час = 3_600_000, 1 минута = 60_000
                .sign(Algorithm.HMAC256(SECRET_KEY));

        System.out.println("User successfully signed in");
        List<UserRole> roles = new LinkedList<>(userStored.getRoles());
        return ApiResponse.success("User successfully signed in", new SignInResponse(token, roles));
    }

    @POST
    @Path("/sign-up")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse signUp(@NotNull @Valid AuthRequest authRequest) {
        System.out.println("User is trying to sign up");

        User userInput = authService.createUserFromRequest(authRequest);
        String msg = authService.createUser(userInput);
        System.out.println("User successfully signed up");
        return ApiResponse.success(msg, null);
    }
}
