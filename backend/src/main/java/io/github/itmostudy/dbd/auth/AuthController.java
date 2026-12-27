package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@ApplicationScoped
@Path("/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AuthController {
    @Inject
    private AuthService authService;

    @POST
    @Path("/sign-in")
    @PublicEndpoint
    public ApiResponse<SignInResponse> signIn(@NotNull @Valid AuthRequest request) {
        return ApiResponse.success("User successfully signed in", authService.signIn(request));
    }

    @POST
    @Path("/sign-up")
    @PublicEndpoint
    public ApiResponse<Void> signUp(@NotNull @Valid AuthRequest request) {
        return ApiResponse.success(authService.signUp(request), null);
    }
}
