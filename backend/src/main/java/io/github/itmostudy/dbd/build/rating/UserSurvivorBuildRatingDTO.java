package io.github.itmostudy.dbd.build.rating;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserSurvivorBuildRatingDTO {
    private Long id;
    private Long userId;
    private Long buildId;
    private int rating;

    public static UserSurvivorBuildRatingDTO fromEntity(UserSurvivorBuildRating entity) {
        if (entity == null) {
            return null;
        }
        UserSurvivorBuildRatingDTO dto = new UserSurvivorBuildRatingDTO();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUser().getId());
        dto.setBuildId(entity.getBuild().getId());
        dto.setRating(entity.getRating());
        return dto;
    }
}
