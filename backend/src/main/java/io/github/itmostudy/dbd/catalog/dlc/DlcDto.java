package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.catalog.character.KillerDto;
import io.github.itmostudy.dbd.catalog.character.SurvivorDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;


@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DlcDto {
    private Long id;
    private String name;
    private String description;
    private LocalDate releaseDate;
    private List<SurvivorDto> survivors; // Полные объекты SurvivorDto
    private List<KillerDto> killers;     // Полные объекты KillerDto

    public static DlcDto fromEntity(Dlc dlc) {
        List<SurvivorDto> survivorDtos = dlc.getSurvivors().stream()
                .map(SurvivorDto::fromEntity)
                .collect(Collectors.toList());
        List<KillerDto> killerDtos = dlc.getKillers().stream()
                .map(KillerDto::fromEntity)
                .collect(Collectors.toList());

        return new DlcDto(
                dlc.getId(),
                dlc.getName(),
                dlc.getDescription(),
                dlc.getReleaseDate(),
                survivorDtos,
                killerDtos
        );
    }

    public Dlc toEntity() {
        Dlc dlc = new Dlc();
        dlc.setId(this.id);
        dlc.setName(this.name);
        dlc.setDescription(this.description);
        dlc.setReleaseDate(this.releaseDate);
        if (this.survivors != null) {
            dlc.setSurvivors(this.survivors.stream().map(SurvivorDto::toEntity).collect(Collectors.toList()));
        }
        if (this.killers != null) {
            dlc.setKillers(this.killers.stream().map(KillerDto::toEntity).collect(Collectors.toList()));
        }
        return dlc;
    }
}
