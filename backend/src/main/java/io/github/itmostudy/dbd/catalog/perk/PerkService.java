package io.github.itmostudy.dbd.catalog.perk;

import io.github.itmostudy.dbd.common.Side;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import java.util.List;

@Stateless
public class PerkService {
    @EJB
    private SurvivorPerkRepository survivorPerkRepository;

    @EJB
    private KillerPerkRepository killerPerkRepository;

    public List<?> getPerks(Side side) {
        return switch (side) {
            case SURVIVOR ->
                survivorPerkRepository.findAll().stream()
                        .map(SurvivorPerkDto::fromEntity)
                        .toList();
            case KILLER ->
                killerPerkRepository.findAll().stream()
                        .map(KillerPerkDto::fromEntity)
                        .toList();
        };
    }
}
