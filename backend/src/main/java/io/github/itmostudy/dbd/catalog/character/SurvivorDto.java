package io.github.itmostudy.dbd.catalog.character;

import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkDto;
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
public class SurvivorDto {
    private Long id;
    private String name;
    private String lore;
    private List<SurvivorPerkDto> perks; // Полные объекты SurvivorPerkDto
    private Long dlcId;                  // Только ID для избежания цикла

    public static SurvivorDto fromEntity(Survivor survivor) {
        List<SurvivorPerkDto> perkDtos = survivor.getPerks().stream()
                .map(SurvivorPerkDto::fromEntity)
                .collect(Collectors.toList());

        return new SurvivorDto(
                survivor.getId(),
                survivor.getName(),
                survivor.getLore(),
                perkDtos,
                survivor.getDlc() != null ? survivor.getDlc().getId() : null
        );
    }

    public Survivor toEntity() {
        Survivor survivor = new Survivor();
        survivor.setId(this.id);
        survivor.setName(this.name);
        survivor.setLore(this.lore);
        if (this.perks != null) {
            survivor.setPerks(this.perks.stream().map(SurvivorPerkDto::toEntity).collect(Collectors.toList()));
        }
        // dlc устанавливается отдельно через сервис
        return survivor;
    }
}
