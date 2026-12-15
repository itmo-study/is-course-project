package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;

@Stateless
public class DlcRepository extends BaseRepository<Dlc, Long> {
    public DlcRepository() {
        super(Dlc.class);
    }
}
