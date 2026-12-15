package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkDTO;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkDTO;
import io.github.itmostudy.dbd.common.response.ResponseEntity;
import io.github.itmostudy.dbd.common.response.ResponseStatus;
import io.github.itmostudy.dbd.user.User;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.util.List;
import java.util.stream.Collectors;

@Stateless
@Path("/match")
public class MatchController {
    @EJB
    private KillerMatchService killerMatchService;

    @EJB
    private SurvivorMatchService survivorMatchService;

    @POST
    @Path("/killer")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response addKillerMatch(KillerMatchDTO dto, @Context SecurityContext securityContext) {
        KillerMatch match = new KillerMatch();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        KillerBuild build = new KillerBuild();
        build.setPerks(dto.getBuild().getPerks().stream().map(KillerPerkDTO::toEntity).collect(Collectors.toList()));

        match.setWon(dto.isWon());
        match.setBuild(build);
        match.setUser(user);

        killerMatchService.addKillerMatch(match);
        return Response.ok(new ResponseEntity(ResponseStatus.SUCCESS, "", null)).build();
    }

    @GET
    @Path("/killer")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getAllKillerMatchByUser(@Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        List<KillerMatch> matches = killerMatchService.getKillerMatches(user);
        List<KillerMatchDTO> dtos = matches
                .stream()
                .map(KillerMatchDTO::fromEntity)
                .collect(Collectors.toList());
        return Response.ok(new ResponseEntity(ResponseStatus.SUCCESS, "", dtos)).build();
    }

    @POST
    @Path("/survivor")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response addSurvivorMatch(SurvivorMatchDTO dto, @Context SecurityContext securityContext) {
        SurvivorMatch match = new SurvivorMatch();

        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        SurvivorBuild build = new SurvivorBuild();
        build.setPerks(dto.getBuild().getPerks().stream().map(SurvivorPerkDTO::toEntity).collect(Collectors.toList()));

        match.setWon(dto.isWon());
        match.setBuild(build);
        match.setUser(user);

        survivorMatchService.addSurvivorMatch(match);
        return Response.ok(new ResponseEntity(ResponseStatus.SUCCESS, "", null)).build();
    }

    @GET
    @Path("/survivor")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getAllSurvivorMatchByUser(@Context SecurityContext securityContext) {
        UserPrincipal userPrincipal = (UserPrincipal) securityContext.getUserPrincipal();
        User user = new User();
        user.setId(userPrincipal.getUserId());

        List<SurvivorMatch> matches = survivorMatchService.getSurvivorMatches(user);
        List<SurvivorMatchDTO> dtos = matches
                .stream()
                .map(SurvivorMatchDTO::fromEntity)
                .collect(Collectors.toList());
        return Response.ok(new ResponseEntity(ResponseStatus.SUCCESS, "", dtos)).build();
    }
}
