package io.github.itmostudy.dbd.favorite;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.dto.BuildDto;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.pagination.PageDto;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
@Path("/favorites/build/{side:survivor|killer}")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FavoriteBuildController {
    @EJB
    private FavoriteBuildService favoriteBuildService;

    @GET
    public ApiResponse<PageDto<BuildDto>> getFavorites(
            @PathParam("side") Side side,
            @DefaultValue("0") @QueryParam("page") @Min(0) int page,
            @DefaultValue("10") @QueryParam("size") @Min(1) @Max(100) int size,
            @Context SecurityContext securityContext) {
        PageRequest request = new PageRequest(page, size);
        return ApiResponse.success(favoriteBuildService.getFavorites(side, userId(securityContext), request));
    }

    @GET
    @Path("/ids")
    public ApiResponse<List<Long>> getFavoriteBuildIds(
            @PathParam("side") Side side, @Context SecurityContext securityContext) {
        return ApiResponse.success(favoriteBuildService.getFavoriteBuildIds(side, userId(securityContext)));
    }

    @POST
    @Path("/{buildId}")
    public ApiResponse<Void> addFavorite(
            @PathParam("side") Side side,
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext) {
        favoriteBuildService.addFavorite(side, userId(securityContext), buildId);
        return ApiResponse.success();
    }

    @DELETE
    @Path("/{buildId}")
    public ApiResponse<Void> removeFavorite(
            @PathParam("side") Side side,
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext) {
        favoriteBuildService.removeFavorite(side, userId(securityContext), buildId);
        return ApiResponse.success();
    }

    private Long userId(SecurityContext securityContext) {
        return ((UserPrincipal) securityContext.getUserPrincipal()).getUserId();
    }
}
