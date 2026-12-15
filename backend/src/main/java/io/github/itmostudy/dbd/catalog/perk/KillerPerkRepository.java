package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class KillerPerkRepository extends BaseRepository<KillerPerk, Long> {
    public KillerPerkRepository() {
        super(KillerPerk.class);
    }
}
