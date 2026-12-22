package io.github.itmostudy.dbd.build.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

@JsonIgnoreProperties({"id", "usageCount", "rating", "approvedByAdmin"})
public record CreateBuildDto(
        @NotNull @Size(min = 4, max = 4) List<@NotNull @Valid PerkRef> perks) {
    @JsonIgnoreProperties({"name", "description", "survivorId", "killerId"})
    public record PerkRef(@NotNull Long id) {}

    public List<Long> perkIds() {
        return perks.stream().map(PerkRef::id).toList();
    }
}
