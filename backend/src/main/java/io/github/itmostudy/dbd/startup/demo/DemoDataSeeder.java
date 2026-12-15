package io.github.itmostudy.dbd.startup.demo;

import io.github.itmostudy.dbd.build.KillerBuildRepository;
import io.github.itmostudy.dbd.build.SurvivorBuildRepository;
import io.github.itmostudy.dbd.build.model.Build;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import io.github.itmostudy.dbd.common.persistence.TimestampedEntity;
import io.github.itmostudy.dbd.match.KillerMatch;
import io.github.itmostudy.dbd.match.SurvivorMatch;
import io.github.itmostudy.dbd.tag.KillerBuildTag;
import io.github.itmostudy.dbd.tag.SurvivorBuildTag;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static io.github.itmostudy.dbd.startup.demo.DemoUserGenerator.hashPassword;

@Stateless
public class DemoDataSeeder {

    @EJB
    private UserRepository userRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    @EJB
    private SurvivorBuildRepository survivorBuildRepository;

    @PersistenceContext
    private EntityManager em;

    public void seedIfEmpty(List<KillerPerk> killerPerks, List<SurvivorPerk> survivorPerks) {
        if (userRepository.hasAny() || killerBuildRepository.hasAny() || survivorBuildRepository.hasAny()) {
            return;
        }

        var data = DemoData.load();
        var users = createUsers(data.users());
        var builds = createBuilds(data.builds(), killerPerks, survivorPerks);
        addFavorites(data.favorites(), users, builds);
        addTags(data.tags(), users, builds);
        addMatches(data.matches(), users, builds);
        em.flush();
        addRatings(data.ratings(), users, builds);
    }

    private Map<String, User> createUsers(List<DemoData.Account> accounts) {
        Map<String, User> users = new HashMap<>();
        for (var account : accounts) {
            User user = new User();
            user.setUsername(account.username());
            user.setEmail(account.email());
            user.setRoles(new HashSet<>(account.roles()));
            user.setPassword(hashPassword(account.password()));
            if (users.putIfAbsent(account.username(), user) != null) {
                throw new IllegalStateException("Повторяется логин " + account.username());
            }
            // нужно ли инжектить сервис?
            userRepository.create(user);
        }
        return users;
    }

    private Map<String, Build> createBuilds(List<DemoData.Loadout> loadouts,
                                            List<KillerPerk> killerPerks, List<SurvivorPerk> survivorPerks) {
        var killers = killerPerks.stream().collect(Collectors.toMap(KillerPerk::getId, Function.identity()));
        var survivors = survivorPerks.stream().collect(Collectors.toMap(SurvivorPerk::getId, Function.identity()));
        Map<String, Build> builds = new HashMap<>();
        for (var row : loadouts) {
            if (row.perks().size() != 4 || new HashSet<>(row.perks()).size() != 4) {
                throw new IllegalStateException("Билд должен содержать четыре разных перка: " + row.key());
            }
            Build build = switch (row.side()) {
                case KILLER -> {
                    var killer = new KillerBuild();
                    row.perks().forEach(id -> killer.getPerks().add(required(killers, id)));
                    killer.setUsageCount(row.usageCount());
                    killer.setApprovedByAdmin(row.approved());
                    yield killer;
                }
                case SURVIVOR -> {
                    var survivor = new SurvivorBuild();
                    row.perks().forEach(id -> survivor.getPerks().add(required(survivors, id)));
                    survivor.setUsageCount(row.usageCount());
                    survivor.setApprovedByAdmin(row.approved());
                    yield survivor;
                }
            };
            if (builds.putIfAbsent(row.key(), build) != null) {
                throw new IllegalStateException("Повторяется ключ билда " + row.key());
            }
            em.persist(build);
        }
        return builds;
    }

    private void addFavorites(List<DemoData.Favorites> favorites, Map<String, User> users, Map<String, Build> builds) {
        for (var row : favorites) {
            User user = required(users, row.user());
            for (String key : row.builds()) {
                Build build = required(builds, key);
                if (build instanceof KillerBuild killer) {
                    user.addFavoriteKillerBuild(killer);
                } else {
                    user.addFavoriteSurvivorBuild((SurvivorBuild) build);
                }
            }
        }
    }

    private void addTags(List<DemoData.Tag> tags, Map<String, User> users, Map<String, Build> builds) {
        for (var row : tags) {
            User user = required(users, row.user());
            Build build = required(builds, row.build());
            if (build instanceof KillerBuild killer) {
                em.persist(new KillerBuildTag(0, killer, user, row.tag()));
            } else {
                em.persist(new SurvivorBuildTag(0, (SurvivorBuild) build, user, row.tag()));
            }
        }
    }

    private void addMatches(List<DemoData.Match> matches, Map<String, User> users, Map<String, Build> builds) {
        for (var row : matches) {
            User user = required(users, row.user());
            Build build = required(builds, row.build());
            TimestampedEntity match = build instanceof KillerBuild killer
                    ? new KillerMatch(0, killer, user, row.won())
                    : new SurvivorMatch(0, (SurvivorBuild) build, user, row.won());
            em.persist(match);
            // @PrePersist подставляет текущее время при сохранении матча.
            match.setCreatedAt(row.createdAt());
        }
    }

    private void addRatings(List<DemoData.Ratings> ratings, Map<String, User> users, Map<String, Build> builds) {
        for (var row : ratings) {
            Build build = required(builds, row.build());
            row.scores().forEach((username, score) -> {
                User user = required(users, username);
                if (score == null || score < 1 || score > 10) {
                    throw new IllegalStateException("Недопустимая оценка для билда " + row.build());
                }
                if (build instanceof KillerBuild killer) {
                    em.persist(new UserKillerBuildRating(null, user, killer, score));
                } else {
                    em.persist(new UserSurvivorBuildRating(null, user, (SurvivorBuild) build, score));
                }
            });
        }
    }

    private static <K, V> V required(Map<K, V> values, K key) {
        V value = values.get(key);
        if (value == null) {
            throw new IllegalStateException("Неизвестный ключ в демоданных: " + key);
        }
        return value;
    }
}
