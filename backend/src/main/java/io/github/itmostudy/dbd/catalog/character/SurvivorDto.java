package io.github.itmostudy.dbd.catalog.character;

import io.github.itmostudy.dbd.catalog.perk.PerkDto;
import java.util.List;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SurvivorDto {
    private Long id;
    private String name;
    private String lore;
    private List<PerkDto> perks; // Полные объекты PerkDto
    private Long dlcId; // Только ID для избежания цикла

    public static SurvivorDto fromEntity(Survivor survivor) {
        List<PerkDto> perkDtos =
                survivor.getPerks().stream().map(PerkDto::fromEntity).collect(Collectors.toList());

        return new SurvivorDto(
                survivor.getId(),
                survivor.getName(),
                survivor.getLore(),
                perkDtos,
                survivor.getDlc() != null ? survivor.getDlc().getId() : null);
    }
}
