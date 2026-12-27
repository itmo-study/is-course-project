package io.github.itmostudy.dbd.tag;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.github.itmostudy.dbd.build.dto.BuildDto;
import io.github.itmostudy.dbd.user.UserDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KillerBuildTagDto {
    private Long id;
    private BuildDto build;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private UserDto user;

    private String tag;
    private String createdAt;
    private String updatedAt;

    public static KillerBuildTagDto fromEntity(KillerBuildTag tag) {
        if (tag == null) {
            return null;
        }

        BuildDto buildDto = tag.getBuild() != null ? BuildDto.fromEntity(tag.getBuild()) : null;
        UserDto userDto = tag.getUser() != null ? UserDto.fromEntity(tag.getUser()) : null;

        return new KillerBuildTagDto(
                tag.getId(), buildDto, userDto, tag.getTag(), tag.getCreatedAt(), tag.getUpdatedAt());
    }
}
