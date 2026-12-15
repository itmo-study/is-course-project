package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class SurvivorBuildTagRepository extends BaseRepository<SurvivorBuildTag, Long> {
    public SurvivorBuildTagRepository() {
        super(SurvivorBuildTag.class);
    }
}
