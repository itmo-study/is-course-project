package io.github.itmostudy.dbd.dice;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;

@Stateless
@Path("/external")
public class DiceController {
    @EJB
    protected DiceService diceService;

    @GET
    @Path("/roll-dice")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse<DiceRollResponse> rollDice(
            @QueryParam("amount") int amount, @QueryParam("max-value") int maxValue) {
        // пока не работает корректно
        DiceRollResponse dice = diceService.rollDice(amount, maxValue);
        return ApiResponse.success(dice);
    }
}
