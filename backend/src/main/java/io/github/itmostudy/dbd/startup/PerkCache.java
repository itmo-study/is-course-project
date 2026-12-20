package io.github.itmostudy.dbd.startup;

import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Singleton
@Startup
@Getter
@Setter
public class PerkCache {
    public List<KillerPerk> killerPerks = new ArrayList<>();
    public List<SurvivorPerk> survivorPerks = new ArrayList<>();
}
