package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.common.persistence.BaseService;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

@Stateless
public class DlcService extends BaseService<Dlc, Long> {
    @EJB
    private DlcRepository repository;

    @Override
    protected DlcRepository getRepository() {
        return repository;
    }
}
