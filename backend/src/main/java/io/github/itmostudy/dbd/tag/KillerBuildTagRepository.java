package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class KillerBuildTagRepository extends BaseRepository<KillerBuildTag, Long> {
    public KillerBuildTagRepository() {
        super(KillerBuildTag.class);
    }
}
