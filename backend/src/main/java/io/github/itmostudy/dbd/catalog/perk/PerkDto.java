package io.github.itmostudy.dbd.catalog.perk;

public record PerkDto(Long id, String name, String description, Long characterId) {
    public static PerkDto fromEntity(KillerPerk perk) {
        return new PerkDto(
                perk.getId(),
                perk.getName(),
                perk.getDescription(),
                perk.getKiller() != null ? perk.getKiller().getId() : null); // Только ID для избежания цикла
    }

    public static PerkDto fromEntity(SurvivorPerk perk) {
        return new PerkDto(
                perk.getId(),
                perk.getName(),
                perk.getDescription(),
                perk.getSurvivor() != null ? perk.getSurvivor().getId() : null); // Только ID для избежания цикла
    }
}
