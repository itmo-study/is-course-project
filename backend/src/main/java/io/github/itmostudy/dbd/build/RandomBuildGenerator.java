package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.Perk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import jakarta.ejb.Stateless;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Stateless
public class RandomBuildGenerator {
    private static final int PERK_COUNT = 4;

    private <P extends Perk> List<P> selectRandomPerks(List<P> perks) {
        if (perks.size() < 4) {
            throw new IllegalStateException("Недостаточно перков для генерации билда.");
        }

        Set<Integer> indices = new HashSet<>();
        Random random = ThreadLocalRandom.current();

        while (indices.size() < PERK_COUNT) {
            indices.add(random.nextInt(perks.size()));
        }

        return indices.stream()
                .map(perks::get)
                .sorted(Comparator.comparingLong(Perk::getId))
                .toList();
    }

    public KillerBuild generateRandomKillerBuild(List<KillerPerk> perks) {
        KillerBuild build = new KillerBuild();
        build.setPerks(selectRandomPerks(perks));
        return build;
    }

    public SurvivorBuild generateRandomSurvivorBuild(List<SurvivorPerk> perks) {
        SurvivorBuild build = new SurvivorBuild();
        build.setPerks(selectRandomPerks(perks));
        return build;
    }
}
