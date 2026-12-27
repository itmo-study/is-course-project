package io.github.itmostudy.dbd.build.dto;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.PerkDto;
import java.util.List;

public record BuildDto(Long id, List<PerkDto> perks, long usageCount, double rating, boolean approvedByAdmin) {
    public static BuildDto fromEntity(KillerBuild build) {
        return new BuildDto(
                build.getId(),
                build.getPerks().stream().map(PerkDto::fromEntity).toList(),
                build.getUsageCount(),
                build.getRating(),
                build.isApprovedByAdmin());
    }

    public static BuildDto fromEntity(SurvivorBuild build) {
        return new BuildDto(
                build.getId(),
                build.getPerks().stream().map(PerkDto::fromEntity).toList(),
                build.getUsageCount(),
                build.getRating(),
                build.isApprovedByAdmin());
    }
}
