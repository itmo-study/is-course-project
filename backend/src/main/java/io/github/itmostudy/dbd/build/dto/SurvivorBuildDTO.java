package io.github.itmostudy.dbd.build.dto;

import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SurvivorBuildDto {
    private Long id;
    @NotNull
    @Size(min = 4, max = 4)
    private List<@NotNull @Valid SurvivorPerkDto> perks;
    private long usageCount = 1;
    private double rating = 10;
    private boolean approvedByAdmin;

    public static SurvivorBuildDto fromEntity(SurvivorBuild build) {
        return new SurvivorBuildDto(
                build.getId(),
                build.getPerks().stream()
                        .map(SurvivorPerkDto::fromEntity)
                        .collect(Collectors.toList()),
                build.getUsageCount(),
                build.getRating(),
                build.isApprovedByAdmin()
        );
    }

    public SurvivorBuild toEntity() {
        SurvivorBuild build = new SurvivorBuild();
        build.setId(this.id);
        // perks заполняются отдельно через сервис
        return build;
    }
}


