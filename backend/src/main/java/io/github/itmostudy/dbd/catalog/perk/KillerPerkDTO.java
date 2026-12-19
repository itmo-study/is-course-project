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
public class KillerPerkDto {
    @NotNull
    private Long id;
    private String name;
    private String description;
    private Long killerId; // Только ID для избежания цикла

    public static KillerPerkDto fromEntity(KillerPerk perk) {
        return new KillerPerkDto(
                perk.getId(),
                perk.getName(),
                perk.getDescription(),
                perk.getKiller() != null ? perk.getKiller().getId() : null
        );
    }

    public KillerPerk toEntity() {
        KillerPerk perk = new KillerPerk();
        perk.setId(this.id);
        perk.setName(this.name);
        perk.setDescription(this.description);
        // killer устанавливается отдельно через сервис
        return perk;
    }
}
