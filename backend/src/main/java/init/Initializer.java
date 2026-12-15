package init;

import _repository.UserRepository;
import _repository.build.KillerBuildRepository;
import _repository.build.SurvivorBuildRepository;
import _repository.perk.KillerPerkRepository;
import _repository.perk.SurvivorPerkRepository;
import jakarta.annotation.PostConstruct;
import jakarta.ejb.EJB;
import jakarta.ejb.Startup;
import jakarta.ejb.Singleton;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import model._utils.Role;
import model.build.KillerBuild;
import model.build.SurvivorBuild;
import model._utils.User;
import utils.Utility;

import java.util.*;

import static utils.UserGenerator.generateUser;
import static utils.UserGenerator.hashPassword;

@Startup
@Singleton
public class Initializer {

    @PersistenceContext
    private EntityManager em;

    // До V3 каталог загружался из JSON при старте приложения.
    // TOOD: локалка
    // private static final String PATH = "C:\\Users\\danis\\Desktop\\is-course-project\\is-course-project\\src\\main\\resources\\json\\final-output.json";
    // try (FileInputStream fis = new FileInputStream(filePath); // TODO: ЛОКАЛКА
    // TODO: докер
    // private static final String PATH = "json/final-output.json";

    @EJB
    protected GlobalState globalState;

    @EJB
    protected Utility utility;

    @EJB
    protected UserRepository userRepository;

    @EJB
    protected KillerPerkRepository killerPerkRepository;

    @EJB
    protected KillerBuildRepository killerBuildRepository;

    @EJB
    protected SurvivorPerkRepository survivorPerkRepository;

    @EJB
    protected SurvivorBuildRepository survivorBuildRepository;

    public void generateUsers(int count) {
        List<User> users = new ArrayList<>();

        User dada = new User();
        dada.setUsername("dada");
        dada.setEmail("dada@gmail.com");
        dada.setRoles(new HashSet<Role>(List.of(Role.ROLE_USER)));
        dada.setPassword(hashPassword("dada"));
        users.add(dada);

        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@gmail.com");
        admin.setRoles(new HashSet<Role>(List.of(Role.ROLE_ADMIN, Role.ROLE_USER)));
        admin.setPassword(hashPassword("admin"));
        users.add(admin);

        for(int i = 0; i < count; i++) {
            User user = new User();
            // нужно ли инжектить сервис?
            users.add(generateUser());
        }

        userRepository.createAll(users);
    }

    public void generateBuilds(int count) {
        List<KillerBuild> killerBuilds = new ArrayList<>();
        List<SurvivorBuild> survivorBuilds = new ArrayList<>();
        for(int i = 0; i < count; i++) {
            killerBuilds.add(utility.generateRandomKillerBuild(globalState.getKillerPerks()));
            survivorBuilds.add(utility.generateRandomSurvivorBuild(globalState.getSurvivorPerks()));
        }
        killerBuildRepository.createAll(killerBuilds);
        survivorBuildRepository.createAll(survivorBuilds);
    }

    public void generateReviews() {

    }

    // --------------

    @PostConstruct
    public void init() {
        System.out.println("Initializing...");
        // инициализация GlobalState
        globalState.setKillerPerks(killerPerkRepository.findAll());
        globalState.setSurvivorPerks(survivorPerkRepository.findAll());

        long userCount = em.createQuery("select count(u) from User u", Long.class).getSingleResult();
        if (userCount == 0) {
            generateUsers(10);
            generateBuilds(25);
        }
    }

}
