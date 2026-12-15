package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class KillerMatchRepository extends BaseRepository<KillerMatch, Long> {
    public KillerMatchRepository() {
        super(KillerMatch.class);
    }
}
