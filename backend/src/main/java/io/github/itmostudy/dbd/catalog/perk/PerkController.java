package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Stateless
@Path("/perk")
public class PerkController {
    // не происходит никаких create, update и delete событий

    @EJB
    private PerkService perkService;

    @GET
    @Path("/{side:survivor|killer}")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse getPerks(@PathParam("side") Side side) {
        return ApiResponse.success(perkService.getPerks(side));
    }
}
