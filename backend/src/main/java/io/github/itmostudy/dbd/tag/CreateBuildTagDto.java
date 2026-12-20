package io.github.itmostudy.dbd.tag;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties({"id", "user", "createdAt", "updatedAt"})
public record CreateBuildTagDto(BuildRef build, String tag) {
    @JsonIgnoreProperties({"perks", "usageCount", "rating", "approvedByAdmin"})
    public record BuildRef(Long id) {}
}
