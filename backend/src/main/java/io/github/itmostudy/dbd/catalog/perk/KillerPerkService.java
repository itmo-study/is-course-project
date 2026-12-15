package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.build.RandomBuildGenerator;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

@Stateless
public class KillerPerkService extends BaseService<KillerPerk, Long> {
    @EJB
    private KillerPerkRepository repository;

    @EJB
    private RandomBuildGenerator randomBuildGenerator;

    @Override
    protected KillerPerkRepository getRepository() {
        return repository;
    }
}
