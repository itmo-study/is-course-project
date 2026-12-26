package io.github.itmostudy.dbd.startup;

import io.github.itmostudy.dbd.catalog.perk.KillerPerkRepository;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkRepository;
import io.github.itmostudy.dbd.startup.demo.DemoDataSeeder;
import jakarta.annotation.PostConstruct;
import jakarta.ejb.EJB;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;

@Startup
@Singleton
public class ApplicationInitializer {

    // До V3 каталог загружался из JSON при старте приложения.

    @EJB
    private PerkCache perkCache;

    @EJB
    private KillerPerkRepository killerPerkRepository;

    @EJB
    private SurvivorPerkRepository survivorPerkRepository;

    @EJB
    private DemoDataSeeder demoDataSeeder;

    // --------------

    @PostConstruct
    public void init() {
        System.out.println("Initializing...");
        // инициализация PerkCache
        var killerPerks = killerPerkRepository.findAll();
        var survivorPerks = survivorPerkRepository.findAll();
        perkCache.setKillerPerks(killerPerks);
        perkCache.setSurvivorPerks(survivorPerks);

        if (Boolean.parseBoolean(System.getenv("DEMO_DATA_ENABLED"))) {
            demoDataSeeder.seedIfEmpty(killerPerks, survivorPerks);
        }
    }
}
