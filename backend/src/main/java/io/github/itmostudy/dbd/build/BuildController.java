package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.auth.AdminOnly;
import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.dto.BuildDto;
import io.github.itmostudy.dbd.build.dto.CreateBuildDto;
import io.github.itmostudy.dbd.build.rating.UserBuildRatingDto;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.pagination.PageDto;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;
import java.util.List;

@Stateless
@Path("/build/{side:survivor|killer}")
@Produces(MediaType.APPLICATION_JSON)
public class BuildController {
    @EJB
    private BuildService buildService;

    @GET
    public ApiResponse<PageDto<BuildDto>> getBuilds(
            @PathParam("side") Side side,
            @DefaultValue("0") @QueryParam("page") @Min(0) int page,
            @DefaultValue("10") @QueryParam("size") @Min(1) @Max(100) int size) {
        return ApiResponse.success(buildService.getBuilds(side, new PageRequest(page, size)));
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public ApiResponse<Void> addBuild(@PathParam("side") Side side, @NotNull @Valid CreateBuildDto dto) {
        buildService.addBuild(side, dto);
        return ApiResponse.success();
    }

    @PUT
    @Path("/{id}/approve")
    @AdminOnly
    public ApiResponse<Void> approveBuild(
            @PathParam("side") Side side, @PathParam("id") long buildId, @QueryParam("approved") boolean approved) {
        // проверка на админа
        buildService.approveBuild(side, buildId, approved);
        return ApiResponse.success();
    }

    @GET
    @Path("/rating")
    public ApiResponse<UserBuildRatingDto> getRating(
            @PathParam("side") Side side,
            @QueryParam("build") @NotNull Long buildId, // TODO: разбить на два эндпоинта
            @Context SecurityContext securityContext) {
        return ApiResponse.success(buildService.getRating(side, userId(securityContext), buildId));
    }

    @GET
    @Path("/ratings")
    public ApiResponse<List<UserBuildRatingDto>> getRatings(
            @PathParam("side") Side side, @Context SecurityContext securityContext) {
        return ApiResponse.success(buildService.getRatings(side, userId(securityContext)));
    }

    @PATCH
    @Path("/{id}/rating")
    public ApiResponse<Void> updateRating(
            @PathParam("side") Side side,
            @PathParam("id") long buildId,
            @QueryParam("rating") int rating,
            @Context SecurityContext securityContext) {
        buildService.updateRating(side, userId(securityContext), buildId, rating);
        return ApiResponse.success();
    }

    // ------

    // не происходит никаких create, update и delete событий
    @GET
    @Path("/random")
    public ApiResponse<BuildDto> getRandomBuild(@PathParam("side") Side side) {
        return ApiResponse.success(buildService.generateRandomBuild(side));
    }

    // 1. Случайный билд из лучших по rating (топ-10)
    @GET
    @Path("/random/top-rated")
    public ApiResponse<BuildDto> findRandomTopRatedBuild(@PathParam("side") Side side) {
        return ApiResponse.success(buildService.findRandomTopRatedBuild(side));
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    @GET
    @Path("/random/most-popular")
    public ApiResponse<BuildDto> findRandomMostPopularBuild(@PathParam("side") Side side) {
        return ApiResponse.success(buildService.findRandomMostPopularBuild(side));
    }

    // 3. Случайный билд с approvedByAdmin == true
    @GET
    @Path("/random/approved")
    public ApiResponse<BuildDto> findRandomApprovedBuild(@PathParam("side") Side side) {
        return ApiResponse.success(buildService.findRandomApprovedBuild(side));
    }

    private long userId(SecurityContext securityContext) {
        return ((UserPrincipal) securityContext.getUserPrincipal()).getUserId();
    }
}
