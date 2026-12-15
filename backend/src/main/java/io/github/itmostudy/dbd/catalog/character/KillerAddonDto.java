package io.github.itmostudy.dbd.catalog.character;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class KillerAddonDto {
    private Long id;
    private String name;
    private String description;
    private KillerDto killer; // Полный объект KillerDto

    public static KillerAddonDto fromEntity(KillerAddon addon) {
        return new KillerAddonDto(
                addon.getId(),
                addon.getName(),
                addon.getDescription(),
                addon.getKiller() != null ? KillerDto.fromEntity(addon.getKiller()) : null
        );
    }

    public KillerAddon toEntity() {
        KillerAddon addon = new KillerAddon();
        addon.setId(this.id);
        addon.setName(this.name);
        addon.setDescription(this.description);
        if (this.killer != null) {
            addon.setKiller(this.killer.toEntity());
        }
        return addon;
    }
}
