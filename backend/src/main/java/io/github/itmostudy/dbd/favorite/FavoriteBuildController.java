package io.github.itmostudy.dbd.favorite;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.common.response.ApiResponseStatus;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.util.ArrayList;
import java.util.List;

@Stateless
@Path("/favorites")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FavoriteBuildController {
    @EJB
    private FavoriteBuildService favoriteBuildService;

    @GET
    @Path("/build/survivor")
    public Response getFavoriteSurvivorBuilds(@Context SecurityContext securityContext) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            List<SurvivorBuild> builds = favoriteBuildService.getFavoriteSurvivorBuilds(userPrincipal.getUserId());
            List<SurvivorBuildDto> dtos = new ArrayList<>();
            for(SurvivorBuild build : builds) {
                dtos.add(SurvivorBuildDto.fromEntity(build));
            }
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", dtos)).build();
        } catch (IllegalStateException e) {
            // пока не работает корректно
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }

    @POST
    @Path("/build/survivor/{buildId}")
    public Response addSurvivorBuildToFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            favoriteBuildService.addSurvivorBuildToFavorites(userPrincipal.getUserId(), buildId);
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", null)).build();
        } catch (IllegalArgumentException e) {
            // пока не работает корректно
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }

    @DELETE
    @Path("/build/survivor/{buildId}")
    public Response removeSurvivorBuildFromFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            favoriteBuildService.removeSurvivorBuildFromFavorites(userPrincipal.getUserId(), buildId);
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", null)).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }

    @GET
    @Path("/build/killer")
    public Response getFavoriteKillerBuilds(@Context SecurityContext securityContext) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            List<KillerBuild> builds = favoriteBuildService.getFavoriteKillerBuilds(userPrincipal.getUserId());
            List<KillerBuildDto> dtos = new ArrayList<>();
            for(KillerBuild build : builds) {
                dtos.add(KillerBuildDto.fromEntity(build));
            }
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", dtos)).build();
        } catch (IllegalStateException e) {
            // пока не работает корректно
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }

    @POST
    @Path("/build/killer/{buildId}")
    public Response addKillerBuildToFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            favoriteBuildService.addKillerBuildToFavorites(userPrincipal.getUserId(), buildId);
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", null)).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }

    @DELETE
    @Path("/build/killer/{buildId}")
    public Response removeKillerBuildFromFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        try {
            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

            favoriteBuildService.removeKillerBuildFromFavorites(userPrincipal.getUserId(), buildId);
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", null)).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }
}
