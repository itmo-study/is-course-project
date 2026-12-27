package io.github.itmostudy.dbd.build.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.hibernate.validator.constraints.UniqueElements;

@JsonIgnoreProperties({"id", "usageCount", "rating", "approvedByAdmin"})
public record CreateBuildDto(
        @NotNull @Size(min = 4, max = 4) @UniqueElements List<@NotNull @Valid PerkRef> perks) {
    @JsonIgnoreProperties({"name", "description", "characterId"})
    public record PerkRef(@NotNull Long id) {}

    public List<Long> perkIds() {
        return perks.stream().map(PerkRef::id).toList();
    }
}
