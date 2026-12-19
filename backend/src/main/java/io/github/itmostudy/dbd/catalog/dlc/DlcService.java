package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

@Stateless
public class DlcService extends BaseService<Dlc, Long> {
    @EJB
    private DlcRepository repository;

    public Dlc getDlc(long id) {
        Dlc dlc = findById(id);
        if (dlc == null) {
            throw new ResourceNotFoundException("DLC not found");
        }
        return dlc;
    }

    @Override
    protected DlcRepository getRepository() {
        return repository;
    }
}
