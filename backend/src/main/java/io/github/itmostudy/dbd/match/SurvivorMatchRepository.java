package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class SurvivorMatchRepository extends BaseRepository<SurvivorMatch, Long> {
    public SurvivorMatchRepository() {
        super(SurvivorMatch.class);
    }
}
