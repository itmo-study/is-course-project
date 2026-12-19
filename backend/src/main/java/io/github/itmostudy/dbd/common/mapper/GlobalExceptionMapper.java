package io.github.itmostudy.dbd.common.mapper;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

@Provider
public class GlobalExceptionMapper implements ExceptionMapper<Exception> {
    @Override
    public Response toResponse(Exception exception) {
        if (exception instanceof WebApplicationException webException) {
            Response response = webException.getResponse();
            if (response.getStatusInfo().getFamily() == Response.Status.Family.SERVER_ERROR) {
                exception.printStackTrace(System.err);
            }
            return response;
        }
        return serverError(exception);
    }

    static Response serverError(Exception exception) {
        exception.printStackTrace(System.err);
        return Response.serverError()
                .type(MediaType.APPLICATION_JSON_TYPE)
                .entity(ApiResponse.error("Internal server error"))
                .build();
    }
}
