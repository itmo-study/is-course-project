package io.github.itmostudy.dbd.user;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import io.github.itmostudy.dbd.match.KillerMatch;
import io.github.itmostudy.dbd.match.SurvivorMatch;
import jakarta.ejb.Stateless;
import jakarta.ejb.TransactionAttribute;

import java.util.List;

@Stateless
public class UserRepository extends BaseRepository<User, Long> {
    public UserRepository() {
        super(User.class);
    }

    // решение мне не нравится, но это одно из самых понятных
    // TODO: отменить транзацкии
    @TransactionAttribute
    public List<KillerBuild> getFavoriteKillerBuilds(Long userId) {
        // TODO: getEm() -> em
        return getEm()
                .createQuery("SELECT b FROM User u JOIN u.favoriteKillerBuilds b JOIN FETCH b.perks p JOIN FETCH p.killer WHERE u.id = :userId", KillerBuild.class)
                .setParameter("userId", userId)
                .getResultList();
    }

    @TransactionAttribute
    public List<SurvivorBuild> getFavoriteSurvivorBuilds(Long userId) {
        return getEm()
                .createQuery("SELECT b FROM User u JOIN u.favoriteSurvivorBuilds b JOIN FETCH b.perks p JOIN FETCH p.survivor WHERE u.id = :userId", SurvivorBuild.class)
                .setParameter("userId", userId)
                .getResultList();
    }

/*    // решение мне не нравится, но это одно из самых понятных
    // TODO: отменить транзацкии
    @TransactionAttribute
    public List<KillerMatch> getKillerMatches(Long userId) {
        try {

        } catch (Exception e) {
            throw new IllegalArgumentException("Error fetching killer matches for user with ID " + userId, e);
        }
    }

    @TransactionAttribute
    public List<SurvivorMatch> getSurvivorMatches(Long userId) {
        try {
            List<SurvivorBuild> builds = getEm()
                    .createQuery("SELECT b FROM User u JOIN u.favoriteSurvivorBuilds b JOIN FETCH b.perks p JOIN FETCH p.survivor WHERE u.id = :userId", SurvivorBuild.class)
                    .setParameter("userId", userId)
                    .getResultList();
            return builds != null ? builds : new ArrayList<>();
        } catch (Exception e) {
            throw new IllegalArgumentException("Error fetching survivor matches for user with ID " + userId, e);
        }
    }*/
}
