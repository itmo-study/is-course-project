package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class SurvivorPerkRepository extends BaseRepository<SurvivorPerk, Long> {
    public SurvivorPerkRepository() {
        super(SurvivorPerk.class);
    }
}
