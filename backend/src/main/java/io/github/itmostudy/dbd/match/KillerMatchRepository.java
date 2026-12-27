package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;
import java.util.List;

@Stateless
public class KillerMatchRepository extends BaseRepository<KillerMatch, Long> {
    public KillerMatchRepository() {
        super(KillerMatch.class);
    }

    public long countByUserId(long userId) {
        return em.createQuery("SELECT COUNT(m) FROM KillerMatch m WHERE m.user.id = :userId", Long.class)
                .setParameter("userId", userId)
                .getSingleResult();
    }

    public List<Long> findPageIdsByUserId(long userId, PageRequest request) {
        String jpql = """
                SELECT m.id FROM KillerMatch m
                WHERE m.user.id = :userId
                ORDER BY m.id DESC
                """;
        return em.createQuery(jpql, Long.class)
                .setParameter("userId", userId)
                .setFirstResult(request.offset())
                .setMaxResults(request.size())
                .getResultList();
    }

    public List<KillerMatch> findWithBuildsByIds(long userId, List<Long> ids) {
        String jpql = """
                SELECT m FROM KillerMatch m
                LEFT JOIN FETCH m.build b
                LEFT JOIN FETCH b.perks p
                LEFT JOIN FETCH p.killer
                WHERE m.user.id = :userId AND m.id IN :ids
                ORDER BY m.id DESC
                """;
        return em.createQuery(jpql, KillerMatch.class)
                .setParameter("userId", userId)
                .setParameter("ids", ids)
                .getResultList();
    }
}
