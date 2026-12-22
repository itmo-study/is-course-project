package io.github.itmostudy.dbd.build.rating;

public record UserBuildRatingDto(Long id, Long userId, Long buildId, int rating) {
    public static UserBuildRatingDto fromEntity(UserSurvivorBuildRating entity) {
        if (entity == null) {
            return null;
        }
        return new UserBuildRatingDto(
                entity.getId(), entity.getUser().getId(), entity.getBuild().getId(), entity.getRating());
    }

    public static UserBuildRatingDto fromEntity(UserKillerBuildRating entity) {
        if (entity == null) {
            return null;
        }
        return new UserBuildRatingDto(
                entity.getId(), entity.getUser().getId(), entity.getBuild().getId(), entity.getRating());
    }
}
