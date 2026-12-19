package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.auth.AdminOnly;
import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRatingDto;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRatingDto;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkDto;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkDto;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.user.User;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Stateless
@Path("/build")
public class BuildController {
    // не происходит никаких create, update и delete событий

    @EJB
    private SurvivorBuildService survivorBuildService;

    @EJB
    private KillerBuildService killerBuildService;

    @GET
    @Path("/survivor/random")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getRandomSurvivorBuild() {
        SurvivorBuildDto dto = SurvivorBuildDto.fromEntity(survivorBuildService.generateRandomSurvivorBuild());
        return ApiResponse.success(dto);
    }

    @GET
    @Path("/killer/random")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getRandomKillerBuild() {
        KillerBuildDto dto = KillerBuildDto.fromEntity(killerBuildService.generateRandomKillerBuild());
        return ApiResponse.success(dto);
    }

    @GET
    @Path("/survivor")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getAllSurvivorBuild() {
        List<SurvivorBuild> builds = survivorBuildService.findAll();
        List<SurvivorBuildDto> buildDtos = new ArrayList<>();
        for (SurvivorBuild build : builds) {
            SurvivorBuildDto buildDto = SurvivorBuildDto.fromEntity(build);
            buildDtos.add(buildDto);
        }
        return ApiResponse.success(buildDtos);
    }

    @GET
    @Path("/killer")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getAllKillerBuild() {
        List<KillerBuild> builds = killerBuildService.findAll();
        List<KillerBuildDto> buildDtos = new ArrayList<>();
        for (KillerBuild build : builds) {
            KillerBuildDto buildDto = KillerBuildDto.fromEntity(build);
            buildDtos.add(buildDto);
        }
        return ApiResponse.success(buildDtos);
    }

    @POST
    @Path("/survivor")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse addSurvivorBuild(@NotNull @Valid SurvivorBuildDto dto) {
        SurvivorBuild build = new SurvivorBuild();
        build.setPerks(dto.getPerks().stream()
                .map(SurvivorPerkDto::toEntity)
                .collect(Collectors.toList()));
        build.getPerks().sort(Comparator.comparing(SurvivorPerk::getId));
        survivorBuildService.create(build);
        return ApiResponse.success();
    }

    @PUT
    @Path("/survivor/{id}/approve")
    @AdminOnly
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse approveSurvivorBuild(@PathParam("id") long buildId, @QueryParam("approved") boolean isApproved) {
        // проверка на админа
        survivorBuildService.approveSurvivorBuild(buildId, isApproved);
        return ApiResponse.success();
    }

    @POST
    @Path("/killer")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse addKillerBuild(@NotNull @Valid KillerBuildDto dto) {
        KillerBuild build = new KillerBuild();
        build.setPerks(dto.getPerks().stream()
                        .map(KillerPerkDto::toEntity)
                        .collect(Collectors.toList()));
        build.getPerks().sort(Comparator.comparing(KillerPerk::getId));
        killerBuildService.create(build);
        return ApiResponse.success();
    }

    @PUT
    @Path("/killer/{id}/approve")
    @AdminOnly
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse approveKillerBuild(@PathParam("id") long buildId, @QueryParam("approved") boolean isApproved) {
        // проверка на админа
        killerBuildService.approveKillerBuild(buildId, isApproved);
        return ApiResponse.success();
    }

    @GET
    @Path("/survivor/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getSurvivorBuildRating(@QueryParam("build") long id, @Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        SurvivorBuild build = new SurvivorBuild();
        build.setId(id);

        UserSurvivorBuildRating ratedBuild = survivorBuildService.getRatedBuild(user, build);
        UserSurvivorBuildRatingDto ratedBuildDto = UserSurvivorBuildRatingDto.fromEntity(ratedBuild);
        return ApiResponse.success(ratedBuildDto);
    }

    @GET
    @Path("/survivor/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getSurvivorBuildRating(@Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        List<UserSurvivorBuildRating> ratedBuilds = survivorBuildService.getRatedBuilds(user);
        return ApiResponse.success(ratedBuilds);
    }

    @PATCH
    @Path("/survivor/{id}/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse updateSurvivorBuildRating(
            @PathParam("id") long buildId,
            @QueryParam("rating") int rating,
            @Context SecurityContext securityContext
    ) {
        // TODO: попробовать через триггеры считать среднее, чтоб было за один запрос (пока некорректно работает)
        SurvivorBuild build = new SurvivorBuild();
        build.setId(buildId);

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        survivorBuildService.updateSurvivorBuildRating(user, build, rating);
        return ApiResponse.success();
    }

    @GET
    @Path("/killer/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getKillerBuildRating(@QueryParam("build") long id, @Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        KillerBuild build = new KillerBuild();
        build.setId(id);

        UserKillerBuildRating ratedBuild = killerBuildService.getRatedBuild(user, build);
        UserKillerBuildRatingDto ratedBuildDto = UserKillerBuildRatingDto.fromEntity(ratedBuild);
        return ApiResponse.success(ratedBuildDto);
    }

    @GET
    @Path("/killer/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getKillerBuildRating(@Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        List<UserKillerBuildRating> ratedBuilds = killerBuildService.getRatedBuilds(user);
        return ApiResponse.success(ratedBuilds);
    }

    @PATCH
    @Path("/killer/{id}/rating")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse updateKillerBuildRating(
            @PathParam("id") long buildId,
            @QueryParam("rating") int rating,
            @Context SecurityContext securityContext
    ) {
        // TODO: попробовать через триггеры считать среднее, чтоб было за один запрос (пока некорректно работает)
        KillerBuild build = new KillerBuild();
        build.setId(buildId);

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        killerBuildService.updateKillerBuildRating(user, build, rating);
        return ApiResponse.success();
    }

    // ------

    // 1. Случайный билд из лучших по rating (топ-10)
    @GET
    @Path("/killer/random/top-rated")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomTopRatedKillerBuild() {
        KillerBuild build = killerBuildService.findRandomTopRatedBuild();
        return ApiResponse.success(KillerBuildDto.fromEntity(build));
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    @GET
    @Path("/killer/random/most-popular")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomMostPopularKillerBuild() {
        KillerBuild build = killerBuildService.findRandomMostPopularBuild();
        return ApiResponse.success(KillerBuildDto.fromEntity(build));
    }

    // 3. Случайный билд с approvedByAdmin == true
    @GET
    @Path("/killer/random/approved")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomApprovedKillerBuild() {
        KillerBuild build = killerBuildService.findRandomApprovedBuild();
        return ApiResponse.success(KillerBuildDto.fromEntity(build));
    }

    // 1. Случайный билд из лучших по rating (топ-10)
    @GET
    @Path("/survivor/random/top-rated")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomTopRatedSurvivorBuild() {
        SurvivorBuild build = survivorBuildService.findRandomTopRatedBuild();
        return ApiResponse.success(SurvivorBuildDto.fromEntity(build));
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    @GET
    @Path("/survivor/random/most-popular")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomMostPopularSurvivorBuild() {
        SurvivorBuild build = survivorBuildService.findRandomMostPopularBuild();
        return ApiResponse.success(SurvivorBuildDto.fromEntity(build));
    }

    // 3. Случайный билд с approvedByAdmin == true
    @GET
    @Path("/survivor/random/approved")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse findRandomApprovedSurvivorBuild() {
        SurvivorBuild build = survivorBuildService.findRandomApprovedBuild();
        return ApiResponse.success(SurvivorBuildDto.fromEntity(build));
    }
}
