package io.github.itmostudy.dbd.common.response;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerResponseContext;
import jakarta.ws.rs.container.ContainerResponseFilter;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;

@Provider
public class ApiErrorResponseFilter implements ContainerResponseFilter {
    @Override
    public void filter(ContainerRequestContext request, ContainerResponseContext response) {
        if (response.getStatus() < 400 || response.getEntity() instanceof ApiResponse<?>) {
            return;
        }
        if (request.getUriInfo().getPath().matches("/?health/?")) {
            return;
        }

        Response.Status status = Response.Status.fromStatusCode(response.getStatus());
        String details = status == null ? "Request failed" : status.getReasonPhrase();
        response.getHeaders().remove(HttpHeaders.CONTENT_LENGTH);
        response.setEntity(
                ApiResponse.error(details), response.getEntityAnnotations(), MediaType.APPLICATION_JSON_TYPE);
    }
}
