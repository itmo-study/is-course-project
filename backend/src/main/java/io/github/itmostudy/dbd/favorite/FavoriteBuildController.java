package io.github.itmostudy.dbd.favorite;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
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
    public ApiResponse getFavoriteSurvivorBuilds(@Context SecurityContext securityContext) {
        // пока не работает корректно
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        List<SurvivorBuild> builds = favoriteBuildService.getFavoriteSurvivorBuilds(userPrincipal.getUserId());
        List<SurvivorBuildDto> dtos = new ArrayList<>();
        for(SurvivorBuild build : builds) {
            dtos.add(SurvivorBuildDto.fromEntity(build));
        }
        return ApiResponse.success(dtos);
    }

    @POST
    @Path("/build/survivor/{buildId}")
    public ApiResponse addSurvivorBuildToFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        // пока не работает корректно
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        favoriteBuildService.addSurvivorBuildToFavorites(userPrincipal.getUserId(), buildId);
        return ApiResponse.success();
    }

    @DELETE
    @Path("/build/survivor/{buildId}")
    public ApiResponse removeSurvivorBuildFromFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        favoriteBuildService.removeSurvivorBuildFromFavorites(userPrincipal.getUserId(), buildId);
        return ApiResponse.success();
    }

    @GET
    @Path("/build/killer")
    public ApiResponse getFavoriteKillerBuilds(@Context SecurityContext securityContext) {
        // пока не работает корректно
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        List<KillerBuild> builds = favoriteBuildService.getFavoriteKillerBuilds(userPrincipal.getUserId());
        List<KillerBuildDto> dtos = new ArrayList<>();
        for(KillerBuild build : builds) {
            dtos.add(KillerBuildDto.fromEntity(build));
        }
        return ApiResponse.success(dtos);
    }

    @POST
    @Path("/build/killer/{buildId}")
    public ApiResponse addKillerBuildToFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        favoriteBuildService.addKillerBuildToFavorites(userPrincipal.getUserId(), buildId);
        return ApiResponse.success();
    }

    @DELETE
    @Path("/build/killer/{buildId}")
    public ApiResponse removeKillerBuildFromFavorites(
            @PathParam("buildId") Long buildId,
            @Context SecurityContext securityContext
    ) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();

        favoriteBuildService.removeKillerBuildFromFavorites(userPrincipal.getUserId(), buildId);
        return ApiResponse.success();
    }
}
