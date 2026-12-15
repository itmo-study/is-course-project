package io.github.itmostudy.dbd.build.dto;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkDTO;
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
public class KillerBuildDTO {
    private Long id;
    private List<KillerPerkDTO> perks;
    private long usageCount = 1;
    private double rating = 10;
    private boolean approvedByAdmin;

    public static KillerBuildDTO fromEntity(KillerBuild build) {
        return new KillerBuildDTO(
                build.getId(),
                build.getPerks().stream()
                        .map(KillerPerkDTO::fromEntity)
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

