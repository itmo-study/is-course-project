package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.common.response.ApiResponse;
import io.github.itmostudy.dbd.common.response.ApiResponseStatus;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.ArrayList;
import java.util.List;

@Stateless
@Path("/dlc")
public class DlcController {
    // не происходит никаких create, update и delete событий

    @EJB
    private DlcService dlcService;

    @GET
    @Path("/{id}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response getDlc(@PathParam("id") long id) {
        Dlc dlc = dlcService.findById(id);
        if (dlc == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        DlcDto dlcDto = DlcDto.fromEntity(dlc);
        return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", dlcDto)).build();
    }

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response getAllDlc() {
        List<Dlc> dlcs = dlcService.findAll();
        if (dlcs == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        List<DlcDto> dlcDtos = new ArrayList<>();
        for (Dlc dlc : dlcs) {
            DlcDto dlcDto = DlcDto.fromEntity(dlc);
            dlcDtos.add(dlcDto);
        }
        return Response.ok(new ApiResponse(ApiResponseStatus.SUCCESS, "", dlcDtos)).build();
    }
}
