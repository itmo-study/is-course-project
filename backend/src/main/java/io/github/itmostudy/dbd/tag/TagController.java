package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.user.User;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;

import java.util.ArrayList;
import java.util.List;

@Stateless
@Path("/tag")
public class TagController {
    @EJB
    protected KillerBuildTagService killerBuildTagService;

    @EJB
    protected SurvivorBuildTagService survivorBuildTagService;

    @GET
    @Path("/build/killer")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getKillerBuildTagByBuild(
            @DefaultValue("-1") @QueryParam("build") long buildId,
            @DefaultValue("false") @QueryParam("all") boolean all,
            @Context SecurityContext securityContext
    ) {
        List<KillerBuildTag> tags;

        System.out.println("build: " + buildId + ", all: " + all);

        // 1) юзер, 2) билд, 3) все
        if (!all && buildId == -1) {
            System.out.println("user");

            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
            User user = new User();
            user.setId(userPrincipal.getUserId());

            tags = killerBuildTagService.getKillerBuildTags(user);
        } else if (!all && buildId != -1) {
            System.out.println("build");
            KillerBuild build = new KillerBuild();
            build.setId(buildId);
            tags = killerBuildTagService.getKillerBuildTags(build);
        } else if (all && buildId == -1) {
            System.out.println("all");
            tags = killerBuildTagService.findAll();
        } else {
            throw new InvalidInputException("Cannot combine all=true with a build ID");
        }

        List<KillerBuildTagDto> tagDtos = new ArrayList<>();
        for (KillerBuildTag tag : tags) {
            KillerBuildTagDto tagDto = KillerBuildTagDto.fromEntity(tag);
            tagDtos.add(tagDto);
        }
        return ApiResponse.success(tagDtos);
    }

    @POST
    @Path("/build/killer")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse addKillerBuildTag(KillerBuildTagDto dto, @Context SecurityContext securityContext) {
        if (dto == null || dto.getBuild() == null || dto.getBuild().getId() == null || dto.getTag() == null) {
            throw new InvalidInputException("Build ID and tag are required");
        }
        KillerBuildTag tag = new KillerBuildTag();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        KillerBuild build = new KillerBuild();
        build.setId(dto.getBuild().getId());

        tag.setTag(dto.getTag());
        tag.setBuild(build);
        tag.setUser(user);

        killerBuildTagService.addKillerBuildTag(tag);
        return ApiResponse.success();
    }

    @DELETE
    @Path("/build/killer/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse removeKillerBuildTag(@PathParam("id") long id, @Context SecurityContext securityContext) {
        KillerBuildTag tag = new KillerBuildTag();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        tag.setUser(user);
        tag.setId(id);

        killerBuildTagService.removeKillerBuildTag(tag);
        return ApiResponse.success();
    }

    @GET
    @Path("/build/survivor")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getSurvivorBuildTagByBuild(
            @DefaultValue("-1") @QueryParam("build") long buildId,
            @DefaultValue("false") @QueryParam("all") boolean all,
            @Context SecurityContext securityContext
    ) {
        List<SurvivorBuildTag> tags;

        System.out.println("build: " + buildId + ", all: " + all);

        // 1) юзер, 2) билд, 3) все
        if (!all && buildId == -1) {
            System.out.println("user");

            UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
            User user = new User();
            user.setId(userPrincipal.getUserId());

            tags = survivorBuildTagService.getSurvivorBuildTags(user);
        } else if (!all && buildId != -1) {
            System.out.println("build");
            SurvivorBuild build = new SurvivorBuild();
            build.setId(buildId);
            tags = survivorBuildTagService.getSurvivorBuildTags(build);
        } else if (all && buildId == -1) {
            System.out.println("all");
            tags = survivorBuildTagService.findAll();
        } else {
            throw new InvalidInputException("Cannot combine all=true with a build ID");
        }

        List<SurvivorBuildTagDto> tagDtos = new ArrayList<>();
        for (SurvivorBuildTag tag : tags) {
            SurvivorBuildTagDto tagDto = SurvivorBuildTagDto.fromEntity(tag);
            tagDtos.add(tagDto);
        }
        return ApiResponse.success(tagDtos);
    }

    @POST
    @Path("/build/survivor")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse addSurvivorBuildTag(SurvivorBuildTagDto dto, @Context SecurityContext securityContext) {
        if (dto == null || dto.getBuild() == null || dto.getBuild().getId() == null || dto.getTag() == null) {
            throw new InvalidInputException("Build ID and tag are required");
        }
        SurvivorBuildTag tag = new SurvivorBuildTag();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        SurvivorBuild build = new SurvivorBuild();
        build.setId(dto.getBuild().getId());

        tag.setTag(dto.getTag());
        tag.setBuild(build);
        tag.setUser(user);

        survivorBuildTagService.addSurvivorBuildTag(tag);
        return ApiResponse.success();
    }

    @DELETE
    @Path("/build/survivor/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse removeSurvivorBuildTag(@PathParam("id") long id, @Context SecurityContext securityContext) {
        SurvivorBuildTag tag = new SurvivorBuildTag();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        tag.setUser(user);
        tag.setId(id);

        survivorBuildTagService.removeSurvivorBuildTag(tag);
        return ApiResponse.success();
    }
}
