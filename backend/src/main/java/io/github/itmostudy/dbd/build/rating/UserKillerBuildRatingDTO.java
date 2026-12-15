package io.github.itmostudy.dbd.build.rating;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserKillerBuildRatingDto {
    private Long id;
    private Long userId;
    private Long buildId;
    private int rating;

    public static UserKillerBuildRatingDto fromEntity(UserKillerBuildRating entity) {
        if (entity == null) {
            return null;
        }
        UserKillerBuildRatingDto dto = new UserKillerBuildRatingDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUser().getId());
        dto.setBuildId(entity.getBuild().getId());
        dto.setRating(entity.getRating());
        return dto;
    }
}
