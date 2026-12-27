package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.auth.UserPrincipal;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;
import java.util.List;

@Stateless
@Path("/match/{side:survivor|killer}")
@Produces(MediaType.APPLICATION_JSON)
public class MatchController {
    @EJB
    private MatchService matchService;

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public ApiResponse<Void> addMatch(
            @PathParam("side") Side side,
            @NotNull @Valid CreateMatchDto dto,
            @Context SecurityContext securityContext) {
        matchService.addMatch(side, userId(securityContext), dto);
        return ApiResponse.success();
    }

    @GET
    public ApiResponse<List<MatchDto>> getMatches(
            @PathParam("side") Side side, @Context SecurityContext securityContext) {
        return ApiResponse.success(matchService.getMatches(side, userId(securityContext)));
    }

    private long userId(SecurityContext securityContext) {
        return ((UserPrincipal) securityContext.getUserPrincipal()).getUserId();
    }
}
