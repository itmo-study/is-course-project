package io.github.itmostudy.dbd.match;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.github.itmostudy.dbd.build.dto.CreateBuildDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@JsonIgnoreProperties({"id", "user", "createdAt", "updatedAt"})
public record CreateMatchDto(@NotNull @Valid CreateBuildDto build, boolean won) {}
