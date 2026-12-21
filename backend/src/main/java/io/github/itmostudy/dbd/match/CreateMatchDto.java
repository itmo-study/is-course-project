package io.github.itmostudy.dbd.match;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

@JsonIgnoreProperties({"id", "user", "createdAt", "updatedAt"})
public record CreateMatchDto(@NotNull @Valid BuildRef build, boolean won) {
    @JsonIgnoreProperties({"id", "usageCount", "rating", "approvedByAdmin"})
    public record BuildRef(@NotNull @Size(min = 4, max = 4) List<@NotNull @Valid PerkRef> perks) {}

    @JsonIgnoreProperties({"survivorId", "killerId"})
    public record PerkRef(@NotNull Long id, String name, String description) {}
}
