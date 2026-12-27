package io.github.itmostudy.dbd.user;

import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;
import jakarta.persistence.TypedQuery;
import java.util.List;

@Stateless
public class UserRepository extends BaseRepository<User, Long> {
    public UserRepository() {
        super(User.class);
    }

    // решение мне не нравится, но это одно из самых понятных
    public long countFavoriteBuilds(Side side, Long userId) {
        String jpql = switch (side) {
            case SURVIVOR ->
                "SELECT COUNT(DISTINCT b.id) FROM User u JOIN u.favoriteSurvivorBuilds b WHERE u.id = :userId";
            case KILLER ->
                "SELECT COUNT(DISTINCT b.id) FROM User u JOIN u.favoriteKillerBuilds b WHERE u.id = :userId";
        };
        return getEm().createQuery(jpql, Long.class).setParameter("userId", userId).getSingleResult();
    }

    public List<Long> findFavoriteBuildPageIds(Side side, Long userId, PageRequest request) {
        return favoriteBuildIdsQuery(side, userId)
                .setFirstResult(request.offset())
                .setMaxResults(request.size())
                .getResultList();
    }

    public List<Long> findFavoriteBuildIds(Side side, Long userId) {
        return favoriteBuildIdsQuery(side, userId).getResultList();
    }

    private TypedQuery<Long> favoriteBuildIdsQuery(Side side, Long userId) {
        String jpql = switch (side) {
            case SURVIVOR -> """
                    SELECT DISTINCT b.id FROM User u JOIN u.favoriteSurvivorBuilds b
                    WHERE u.id = :userId
                    ORDER BY b.id DESC
                    """;
            case KILLER -> """
                    SELECT DISTINCT b.id FROM User u JOIN u.favoriteKillerBuilds b
                    WHERE u.id = :userId
                    ORDER BY b.id DESC
                    """;
        };
        return getEm().createQuery(jpql, Long.class).setParameter("userId", userId);
    }
}
