package io.github.itmostudy.dbd.match;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import io.github.itmostudy.dbd.user.UserDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SurvivorMatchDto {
    private Long id;
    @NotNull
    @Valid
    private SurvivorBuildDto build;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private UserDto user;
    private boolean won;
    private String createdAt;
    private String updatedAt;

    public static SurvivorMatchDto fromEntity(SurvivorMatch match) {
        if (match == null) {
            return null;
        }

        SurvivorBuildDto buildDto = match.getBuild() != null ? SurvivorBuildDto.fromEntity(match.getBuild()) : null;
        UserDto userDto = match.getUser() != null ? UserDto.fromEntity(match.getUser()) : null;

        return new SurvivorMatchDto(
                match.getId(),
                buildDto,
                userDto,
                match.isWon(),
                match.getCreatedAt(),
                match.getUpdatedAt()
        );
    }

    public SurvivorMatch toEntity() {
        SurvivorMatch match = new SurvivorMatch();
        match.setId(this.id);
        match.setBuild(this.build != null ? this.build.toEntity() : null);
        match.setUser(this.user != null ? this.user.toEntity() : null);
        match.setWon(this.won);
        match.setCreatedAt(this.createdAt);
        match.setUpdatedAt(this.updatedAt);
        return match;
    }
}
