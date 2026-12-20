package io.github.itmostudy.dbd.build.dto;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkDto;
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
public class KillerBuildDto {
    private Long id;
    @NotNull
    @Size(min = 4, max = 4)
    private List<@NotNull @Valid KillerPerkDto> perks;
    private long usageCount = 1;
    private double rating = 10;
    private boolean approvedByAdmin;

    public static KillerBuildDto fromEntity(KillerBuild build) {
        return new KillerBuildDto(
                build.getId(),
                build.getPerks().stream()
                        .map(KillerPerkDto::fromEntity)
                        .collect(Collectors.toList()),
                build.getUsageCount(),
                build.getRating(),
                build.isApprovedByAdmin()
        );
    }

    public KillerBuild toEntity() {
        KillerBuild build = new KillerBuild();
        build.setId(this.id);
        // perks устанавливаются отдельно через сервис
        return build;
    }
}

