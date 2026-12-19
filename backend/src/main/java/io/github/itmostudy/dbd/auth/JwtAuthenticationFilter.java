package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.common.exception.AuthenticationException;
import jakarta.annotation.Priority;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ResourceInfo;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;

import java.security.Principal;

@Provider  // аннотация, чтобы зарегистрировать фильтр как ресурс
@ApplicationScoped
@Priority(Priorities.AUTHENTICATION)  // фильтр с наибольшим приоритетом
public class JwtAuthenticationFilter implements ContainerRequestFilter {
    private static final String BEARER_PREFIX = "Bearer ";

    @Inject
    private JwtService jwtService;

    @Context
    private ResourceInfo resourceInfo;

    @Override
    public void filter(ContainerRequestContext requestContext) {
        // не учитывается начало эндпоинта api (одинаков для всего приложения)
        if (resourceInfo.getResourceMethod().isAnnotationPresent(PublicEndpoint.class)) {
            return;
        }

        // извлекаем токен из заголовка Authorization
        String authHeader = requestContext.getHeaderString(HttpHeaders.AUTHORIZATION);

        // проверяем, есть ли токен в заголовке и начинается ли он с "Bearer"
        if (authHeader == null || !authHeader.regionMatches(true, 0, BEARER_PREFIX, 0, BEARER_PREFIX.length())) {
            throw new AuthenticationException("Authorization token is missing or malformed");
        }

        // извлекаем сам токен (без "Bearer " префикса)
        String token = authHeader.substring(BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            throw new AuthenticationException("Authorization token is missing or malformed");
        }
        UserPrincipal principal = jwtService.verify(token);
        boolean secure = requestContext.getSecurityContext().isSecure();

        // Устанавливаем кастомный SecurityContext
        requestContext.setSecurityContext(new SecurityContext() {
            @Override
            public Principal getUserPrincipal() {
                return principal;
            }

            @Override
            public boolean isUserInRole(String role) {
                return principal.hasRole(role);
            }

            @Override
            public boolean isSecure() {
                return secure;
            }

            @Override
            public String getAuthenticationScheme() {
                return "Bearer";
            }
        });
    }
}
