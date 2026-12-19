package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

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
    public ApiResponse getAllSurvivorPerk() {
        List<SurvivorPerk> perks = survivorPerkService.findAll();
        List<SurvivorPerkDto> perkDtos = new ArrayList<>();
        for (SurvivorPerk perk : perks) {
            SurvivorPerkDto perkDto = SurvivorPerkDto.fromEntity(perk);
            perkDtos.add(perkDto);
        }
        return ApiResponse.success(perkDtos);
    }

    @GET
    @Path("/killer")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getAllKillerPerk() {
        List<KillerPerk> perks = killerPerkService.findAll();
        List<KillerPerkDto> perkDtos = new ArrayList<>();
        for (KillerPerk perk : perks) {
            KillerPerkDto perkDto = KillerPerkDto.fromEntity(perk);
            perkDtos.add(perkDto);
        }
        return ApiResponse.success(perkDtos);
    }
}
