package init;

import _repository.UserRepository;
import _repository.build.KillerBuildRepository;
import _repository.build.SurvivorBuildRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import model._utils.Role;
import model._utils.User;
import model.build.KillerBuild;
import model.build.SurvivorBuild;
import model.perk.KillerPerk;
import model.perk.SurvivorPerk;
import utils.Utility;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

import static utils.UserGenerator.generateUser;
import static utils.UserGenerator.hashPassword;

@Stateless
public class DemoDataSeeder {

    @EJB
    private UserRepository userRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    @EJB
    private SurvivorBuildRepository survivorBuildRepository;

    @EJB
    private Utility utility;

    public void seedIfEmpty(List<KillerPerk> killerPerks, List<SurvivorPerk> survivorPerks) {
        if (userRepository.hasAny() || killerBuildRepository.hasAny() || survivorBuildRepository.hasAny()) {
            return;
        }

        generateUsers(10);
        generateBuilds(25, new ArrayList<>(killerPerks), new ArrayList<>(survivorPerks));
    }

    private void generateUsers(int count) {
        List<User> users = new ArrayList<>();

        User dada = new User();
        dada.setUsername("dada");
        dada.setEmail("dada@gmail.com");
        dada.setRoles(new HashSet<>(List.of(Role.ROLE_USER)));
        dada.setPassword(hashPassword("dada"));
        users.add(dada);

        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@gmail.com");
        admin.setRoles(new HashSet<>(List.of(Role.ROLE_ADMIN, Role.ROLE_USER)));
        admin.setPassword(hashPassword("admin"));
        users.add(admin);

        for (int i = 0; i < count; i++) {
            // нужно ли инжектить сервис?
            users.add(generateUser());
        }

        userRepository.createAll(users);
    }

    private void generateBuilds(int count, List<KillerPerk> killerPerks, List<SurvivorPerk> survivorPerks) {
        List<KillerBuild> killerBuilds = new ArrayList<>();
        List<SurvivorBuild> survivorBuilds = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            killerBuilds.add(utility.generateRandomKillerBuild(killerPerks));
            survivorBuilds.add(utility.generateRandomSurvivorBuild(survivorPerks));
        }
        killerBuildRepository.createAll(killerBuilds);
        survivorBuildRepository.createAll(survivorBuilds);
    }
}
