package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.build.RandomBuildGenerator;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

@Stateless
public class SurvivorPerkService extends BaseService<SurvivorPerk, Long> {
    @EJB
    private SurvivorPerkRepository repository;

    @EJB
    private RandomBuildGenerator randomBuildGenerator;

    @Override
    protected SurvivorPerkRepository getRepository() {
        return repository;
    }
}
