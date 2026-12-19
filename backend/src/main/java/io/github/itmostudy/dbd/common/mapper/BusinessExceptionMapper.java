package io.github.itmostudy.dbd.common.mapper;

import io.github.itmostudy.dbd.common.exception.AccessDeniedException;
import io.github.itmostudy.dbd.common.exception.AuthenticationException;
import io.github.itmostudy.dbd.common.exception.BusinessException;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.exception.ResourceConflictException;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

import java.util.Map;

@Provider
public class BusinessExceptionMapper implements ExceptionMapper<BusinessException> {
    private static final Map<Class<? extends BusinessException>, Response.Status> STATUSES = Map.of(
            InvalidInputException.class, Response.Status.BAD_REQUEST,
            AuthenticationException.class, Response.Status.UNAUTHORIZED,
            AccessDeniedException.class, Response.Status.FORBIDDEN,
            ResourceNotFoundException.class, Response.Status.NOT_FOUND,
            ResourceConflictException.class, Response.Status.CONFLICT
    );

    @Override
    public Response toResponse(BusinessException exception) {
        Response.Status status = STATUSES.get(exception.getClass());
        if (status == null) {
            return GlobalExceptionMapper.serverError(exception);
        }

        Response.ResponseBuilder response = Response.status(status);
        if (status == Response.Status.UNAUTHORIZED) {
            response.header(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
        }
        return response.type(MediaType.APPLICATION_JSON_TYPE)
                .entity(ApiResponse.error(exception.getMessage()))
                .build();
    }
}
