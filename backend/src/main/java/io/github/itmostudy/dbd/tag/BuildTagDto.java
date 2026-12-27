package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.build.dto.BuildDto;

public record BuildTagDto(Long id, BuildDto build, String tag, String createdAt, String updatedAt) {
    public static BuildTagDto fromEntity(KillerBuildTag tag) {
        if (tag == null) {
            return null;
        }

        BuildDto build = tag.getBuild() != null ? BuildDto.fromEntity(tag.getBuild()) : null;
        return new BuildTagDto(tag.getId(), build, tag.getTag(), tag.getCreatedAt(), tag.getUpdatedAt());
    }

    public static BuildTagDto fromEntity(SurvivorBuildTag tag) {
        if (tag == null) {
            return null;
        }

        BuildDto build = tag.getBuild() != null ? BuildDto.fromEntity(tag.getBuild()) : null;
        return new BuildTagDto(tag.getId(), build, tag.getTag(), tag.getCreatedAt(), tag.getUpdatedAt());
    }
}
