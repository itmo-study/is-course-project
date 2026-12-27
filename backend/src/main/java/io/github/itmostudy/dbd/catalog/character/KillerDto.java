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
public class KillerDto {
    private Long id;
    private String name;
    private String lore;
    private List<PerkDto> perks; // Полные объекты PerkDto
    private List<KillerAddonDto> addons; // Полные объекты KillerAddonDto (исправлено с addon)
    private Long dlcId; // Только ID для избежания цикла

    public static KillerDto fromEntity(Killer killer) {
        List<PerkDto> perkDtos =
                killer.getPerks().stream().map(PerkDto::fromEntity).collect(Collectors.toList());
        List<KillerAddonDto> addonDtos =
                killer.getAddon().stream().map(KillerAddonDto::fromEntity).collect(Collectors.toList());

        return new KillerDto(
                killer.getId(),
                killer.getName(),
                killer.getLore(),
                perkDtos,
                addonDtos,
                killer.getDlc() != null ? killer.getDlc().getId() : null);
    }
}
