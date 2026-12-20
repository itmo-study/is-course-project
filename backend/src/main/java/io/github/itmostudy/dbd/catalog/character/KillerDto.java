package io.github.itmostudy.dbd.catalog.character;

import io.github.itmostudy.dbd.catalog.perk.KillerPerkDto;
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
public class KillerDto {
    private Long id;
    private String name;
    private String lore;
    private List<KillerPerkDto> perks; // Полные объекты KillerPerkDto
    private List<KillerAddonDto> addons;    // Полные объекты KillerAddonDto (исправлено с addon)
    private Long dlcId;               // Только ID для избежания цикла

    public static KillerDto fromEntity(Killer killer) {
        List<KillerPerkDto> perkDtos = killer.getPerks().stream()
                .map(KillerPerkDto::fromEntity)
                .collect(Collectors.toList());
        List<KillerAddonDto> addonDtos = killer.getAddon().stream()
                .map(KillerAddonDto::fromEntity)
                .collect(Collectors.toList());

        return new KillerDto(
                killer.getId(),
                killer.getName(),
                killer.getLore(),
                perkDtos,
                addonDtos,
                killer.getDlc() != null ? killer.getDlc().getId() : null
        );
    }

    public Killer toEntity() {
        Killer killer = new Killer();
        killer.setId(this.id);
        killer.setName(this.name);
        killer.setLore(this.lore);
        if (this.perks != null) {
            killer.setPerks(this.perks.stream().map(KillerPerkDto::toEntity).collect(Collectors.toList()));
        }
        if (this.addons != null) {
            killer.setAddon(this.addons.stream().map(KillerAddonDto::toEntity).collect(Collectors.toList()));
        }
        // dlc устанавливается отдельно через сервис
        return killer;
    }
}
