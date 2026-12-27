package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.auth.PublicEndpoint;
import io.github.itmostudy.dbd.common.response.ApiResponse;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.util.ArrayList;
import java.util.List;

@Stateless
@Path("/dlc")
public class DlcController {
    // не происходит никаких create, update и delete событий

    @EJB
    private DlcService dlcService;

    @GET
    @PublicEndpoint
    @Path("/{id}")
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse<DlcDto> getDlc(@PathParam("id") long id) {
        Dlc dlc = dlcService.getDlc(id);
        DlcDto dlcDto = DlcDto.fromEntity(dlc);
        return ApiResponse.success(dlcDto);
    }

    @GET
    @PublicEndpoint
    @Produces(MediaType.APPLICATION_JSON)
    public ApiResponse<List<DlcDto>> getAllDlc() {
        List<Dlc> dlcs = dlcService.findAll();
        List<DlcDto> dlcDtos = new ArrayList<>();
        for (Dlc dlc : dlcs) {
            DlcDto dlcDto = DlcDto.fromEntity(dlc);
            dlcDtos.add(dlcDto);
        }
        return ApiResponse.success(dlcDtos);
    }
}
