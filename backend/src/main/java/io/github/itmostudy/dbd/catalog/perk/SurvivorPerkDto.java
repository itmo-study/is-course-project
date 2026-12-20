package io.github.itmostudy.dbd.catalog.perk;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SurvivorPerkDto {
    @NotNull
    private Long id;
    private String name;
    private String description;
    private Long survivorId; // Только ID для избежания цикла

    public static SurvivorPerkDto fromEntity(SurvivorPerk perk) {
        return new SurvivorPerkDto(
                perk.getId(),
                perk.getName(),
                perk.getDescription(),
                perk.getSurvivor() != null ? perk.getSurvivor().getId() : null
        );
    }

    public SurvivorPerk toEntity() {
        SurvivorPerk perk = new SurvivorPerk();
        perk.setId(this.id);
        perk.setName(this.name);
        perk.setDescription(this.description);
        // survivor устанавливается отдельно через сервис
        return perk;
    }
}
