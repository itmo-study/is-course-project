package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.common.response.ApiResponseStatus;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.ArrayList;
import java.util.List;

@Stateless
@Path("/perk")
public class PerkController {
    // не происходит никаких create, update и delete событий

    @EJB
    private SurvivorPerkService survivorPerkService;

    @EJB
    private KillerPerkService killerPerkService;

    @GET
    @Path("/survivor")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getAllSurvivorPerk() {
        List<SurvivorPerk> perks = survivorPerkService.findAll();
        if (perks == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        List<SurvivorPerkDto> perkDtos = new ArrayList<>();
        for (SurvivorPerk perk : perks) {
            SurvivorPerkDto perkDto = SurvivorPerkDto.fromEntity(perk);
            perkDtos.add(perkDto);
        }
        return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", perkDtos)).build();
    }

    @GET
    @Path("/killer")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getAllKillerPerk() {
        List<KillerPerk> perks = killerPerkService.findAll();
        if (perks == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        List<KillerPerkDto> perkDtos = new ArrayList<>();
        for (KillerPerk perk : perks) {
            KillerPerkDto perkDto = KillerPerkDto.fromEntity(perk);
            perkDtos.add(perkDto);
        }
        return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", perkDtos)).build();
    }
}
