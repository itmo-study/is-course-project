package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.build.dto.BuildDto;

public record MatchDto(Long id, BuildDto build, boolean won, String createdAt, String updatedAt) {
    public static MatchDto fromEntity(KillerMatch match) {
        if (match == null) {
            return null;
        }

        BuildDto build = match.getBuild() != null ? BuildDto.fromEntity(match.getBuild()) : null;
        return new MatchDto(match.getId(), build, match.isWon(), match.getCreatedAt(), match.getUpdatedAt());
    }

    public static MatchDto fromEntity(SurvivorMatch match) {
        if (match == null) {
            return null;
        }

        BuildDto build = match.getBuild() != null ? BuildDto.fromEntity(match.getBuild()) : null;
        return new MatchDto(match.getId(), build, match.isWon(), match.getCreatedAt(), match.getUpdatedAt());
    }
}
