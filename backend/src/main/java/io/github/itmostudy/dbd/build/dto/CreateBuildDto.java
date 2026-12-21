package io.github.itmostudy.dbd.build.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

@JsonIgnoreProperties({"id", "usageCount", "rating", "approvedByAdmin"})
public record CreateBuildDto(@NotNull @Size(min = 4, max = 4) List<@NotNull @Valid PerkRef> perks) {
    @JsonIgnoreProperties({"survivorId", "killerId"})
    public record PerkRef(@NotNull Long id, String name, String description) {}

    public SurvivorBuild toSurvivorBuild() {
        SurvivorBuild build = new SurvivorBuild();
        for (var perk : perks) {
            build.getPerks().add(new SurvivorPerk(perk.id(), perk.name(), perk.description(), null));
        }
        return build;
    }

    public KillerBuild toKillerBuild() {
        KillerBuild build = new KillerBuild();
        for (var perk : perks) {
            build.getPerks().add(new KillerPerk(perk.id(), perk.name(), perk.description(), null));
        }
        return build;
    }
}
