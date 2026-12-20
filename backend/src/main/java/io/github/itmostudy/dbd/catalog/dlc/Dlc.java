package io.github.itmostudy.dbd.catalog.dlc;

import io.github.itmostudy.dbd.catalog.character.Killer;
import io.github.itmostudy.dbd.catalog.character.Survivor;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "dlc")
public class Dlc {
    @Id
    // @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String name;
    private String description;
    private LocalDate releaseDate;

    @OneToMany(mappedBy = "dlc", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Survivor> survivors = new ArrayList<>();

    @OneToMany(mappedBy = "dlc", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Killer> killers = new ArrayList<>();
}
