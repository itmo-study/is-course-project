package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;
import java.util.List;

@Stateless
@Path("/tag/build/{side:survivor|killer}")
@Produces(MediaType.APPLICATION_JSON)
public class TagController {
    @EJB
    private BuildTagService buildTagService;

    @GET
    public ApiResponse<List<BuildTagDto>> getTags(
            @PathParam("side") Side side,
            @DefaultValue("-1") @QueryParam("build") long buildId,
            @DefaultValue("false") @QueryParam("all") boolean all,
            @Context SecurityContext securityContext) {
        // 1) юзер, 2) билд, 3) все
        return ApiResponse.success(buildTagService.getTags(side, userId(securityContext), buildId, all));
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public ApiResponse<Void> addTag(
            @PathParam("side") Side side, CreateBuildTagDto dto, @Context SecurityContext securityContext) {
        if (dto == null || dto.build() == null || dto.build().id() == null || dto.tag() == null) {
            throw new InvalidInputException("Build ID and tag are required");
        }
        buildTagService.addTag(side, userId(securityContext), dto.build().id(), dto.tag());
        return ApiResponse.success();
    }

    @DELETE
    @Path("/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    public ApiResponse<Void> removeTag(
            @PathParam("side") Side side, @PathParam("id") long tagId, @Context SecurityContext securityContext) {
        buildTagService.removeTag(side, userId(securityContext), tagId);
        return ApiResponse.success();
    }

    private long userId(SecurityContext securityContext) {
        return ((UserPrincipal) securityContext.getUserPrincipal()).getUserId();
    }
}
