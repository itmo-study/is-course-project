package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.common.exception.AccessDeniedException;
import io.github.itmostudy.dbd.user.UserRole;
import jakarta.annotation.Priority;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.ext.Provider;

@Provider
@AdminOnly
@Priority(Priorities.AUTHORIZATION)
public class AdminAuthorizationFilter implements ContainerRequestFilter {
    @Override
    public void filter(ContainerRequestContext request) {
        if (!request.getSecurityContext().isUserInRole(UserRole.ROLE_ADMIN.name())) {
            throw new AccessDeniedException("User does not have admin privilege");
        }
    }
}
