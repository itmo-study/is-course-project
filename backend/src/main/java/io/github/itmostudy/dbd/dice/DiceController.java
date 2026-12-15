package io.github.itmostudy.dbd.dice;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.common.response.ApiResponseStatus;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Stateless
@Path("/external")
public class DiceController {
    @EJB
    protected DiceService diceService;

    @GET
    @Path("/roll-dice")
    @Produces(MediaType.APPLICATION_JSON)
    public Response rollDice(@QueryParam("amount") int amount, @QueryParam("max-value") int maxValue) {
        try {
            DiceRollResponse dice = diceService.rollDice(amount, maxValue);
            return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", dice)).build();
        } catch (Exception e) {
            // пока не работает корректно
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(new ApiResponse(ApiResponseStatus.ERROR, e.getMessage(), null))
                    .build();
        }
    }
}
