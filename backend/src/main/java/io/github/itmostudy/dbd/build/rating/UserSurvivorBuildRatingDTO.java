package io.github.itmostudy.dbd.build.rating;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserSurvivorBuildRatingDto {
    private Long id;
    private Long userId;
    private Long buildId;
    private int rating;

    public static UserSurvivorBuildRatingDto fromEntity(UserSurvivorBuildRating entity) {
        if (entity == null) {
            return null;
        }
        UserSurvivorBuildRatingDto dto = new UserSurvivorBuildRatingDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUser().getId());
        dto.setBuildId(entity.getBuild().getId());
        dto.setRating(entity.getRating());
        return dto;
    }
}
