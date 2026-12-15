package io.github.itmostudy.dbd.build.rating;

import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import io.github.itmostudy.dbd.user.User;
import jakarta.ejb.Stateless;
import jakarta.persistence.NoResultException;
import jakarta.persistence.TypedQuery;

import java.util.List;

@Stateless
public class UserSurvivorBuildRatingRepository extends BaseRepository<UserSurvivorBuildRating, Long> {
    public UserSurvivorBuildRatingRepository() {
        super(UserSurvivorBuildRating.class);
    }

    public List<UserSurvivorBuildRating> findByUser(User user) {
        String jpql = "SELECT ur FROM UserSurvivorBuildRating ur WHERE ur.user = :user";
        TypedQuery<UserSurvivorBuildRating> query = getEm().createQuery(jpql, UserSurvivorBuildRating.class);
        query.setParameter("user", user);
        try {
            return query.getResultList();
        } catch (NoResultException e) {
            return null;
        }
    }

    public UserSurvivorBuildRating findByUserAndBuild(User user, SurvivorBuild build) {
        String jpql = "SELECT ur FROM UserSurvivorBuildRating ur WHERE ur.user = :user AND ur.build = :build";
        TypedQuery<UserSurvivorBuildRating> query = getEm().createQuery(jpql, UserSurvivorBuildRating.class);
        query.setParameter("user", user);
        query.setParameter("build", build);
        try {
            return query.getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }
}
