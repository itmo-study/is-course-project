package io.github.itmostudy.dbd.tag;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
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
    private KillerBuildDto build;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private UserDto user;
    private String tag;
    private String createdAt;
    private String updatedAt;

    public static KillerBuildTagDto fromEntity(KillerBuildTag tag) {
        if (tag == null) {
            return null;
        }

        KillerBuildDto buildDto = tag.getBuild() != null ? KillerBuildDto.fromEntity(tag.getBuild()) : null;
        UserDto userDto = tag.getUser() != null ? UserDto.fromEntity(tag.getUser()) : null;

        return new KillerBuildTagDto(
                tag.getId(),
                buildDto,
                userDto,
                tag.getTag(),
                tag.getCreatedAt(),
                tag.getUpdatedAt()
        );
    }

    public KillerBuildTag toEntity() {
        KillerBuildTag tag = new KillerBuildTag();
        tag.setId(this.id);
        tag.setBuild(this.build != null ? this.build.toEntity() : null);
        tag.setUser(this.user != null ? this.user.toEntity() : null);
        tag.setTag(this.tag);
        tag.setCreatedAt(this.createdAt);
        tag.setUpdatedAt(this.updatedAt);
        return tag;
    }
}
