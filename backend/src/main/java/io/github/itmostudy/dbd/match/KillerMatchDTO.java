package io.github.itmostudy.dbd.match;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.user.UserDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.stream.Collectors;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KillerMatchDto {
    private Long id;
    @NotNull
    @Valid
    private KillerBuildDto build;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private UserDto user;
    private boolean won;
    private String createdAt;
    private String updatedAt;

    public static KillerMatchDto fromEntity(KillerMatch match) {
        if (match == null) {
            return null;
        }

        KillerBuildDto buildDto = match.getBuild() != null ? KillerBuildDto.fromEntity(match.getBuild()) : null;
        UserDto userDto = match.getUser() != null ? UserDto.fromEntity(match.getUser()) : null;

        return new KillerMatchDto(
                match.getId(),
                buildDto,
                userDto,
                match.isWon(),
                match.getCreatedAt(),
                match.getUpdatedAt()
        );
    }

    public KillerMatch toEntity() {
        KillerMatch match = new KillerMatch();
        match.setId(this.id);
        match.setBuild(this.build != null ? this.build.toEntity() : null);
        match.setUser(this.user != null ? this.user.toEntity() : null);
        match.setWon(this.won);
        match.setCreatedAt(this.createdAt);
        match.setUpdatedAt(this.updatedAt);
        return match;
    }
}
