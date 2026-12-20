package io.github.itmostudy.dbd.catalog.character;

import io.github.itmostudy.dbd.catalog.dlc.Dlc;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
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
@Table(name = "killer")
public class Killer implements GameCharacter {
    @Id
    // @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String name;
    private String lore;

    @OneToMany(mappedBy = "killer", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<KillerPerk> perks = new ArrayList<>();

    @OneToMany(mappedBy = "killer", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<KillerAddon> addon = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dlc_id")
    private Dlc dlc;
}
