package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.Optional;

@Stateless
public class SurvivorBuildRepository extends BaseRepository<SurvivorBuild, Long> {
    public SurvivorBuildRepository() {
        super(SurvivorBuild.class);
    }

    public List<SurvivorBuild> findWithPerksByIds(List<Long> ids) {
        String jpql = """
                SELECT b FROM SurvivorBuild b
                LEFT JOIN FETCH b.perks p
                LEFT JOIN FETCH p.survivor
                WHERE b.id IN :ids
                ORDER BY b.id DESC
                """;
        return em.createQuery(jpql, SurvivorBuild.class).setParameter("ids", ids).getResultList();
    }

    @Override
    public SurvivorBuild create(SurvivorBuild entity) {
        if (entity == null || entity.getPerks() == null || entity.getPerks().size() != 4) {
            throw new InvalidInputException("SurvivorBuild must have exactly 4 perks");
        }

        List<Long> perkIds = entity.getPerks().stream().map(SurvivorPerk::getId).toList();
        Optional<SurvivorBuild> existingBuild = findByPerkIds(perkIds);

        if (existingBuild.isPresent()) {
            // билд существует -- увеличиваем usage_count
            SurvivorBuild build = existingBuild.get();
            build.setUsageCount(build.getUsageCount() + 1);
            return build;
        }

        // билда нет -- сохраняем новый
        return super.create(entity);
    }

    private Optional<SurvivorBuild> findByPerkIds(List<Long> perkIds) {
        String jpql = """
                SELECT b
                FROM SurvivorBuild b
                JOIN b.perks p
                WHERE p.id IN :perkIds AND SIZE(b.perks) = 4
                GROUP BY b
                HAVING COUNT(p.id) = 4
                """;
        return em.createQuery(jpql, SurvivorBuild.class)
                .setParameter("perkIds", perkIds)
                .setMaxResults(1)
                .getResultList()
                .stream()
                .findFirst();
    }

    // 1. Случайный билд из лучших по rating (топ-10)
    public Optional<SurvivorBuild> findRandomTopRatedBuild() {
        TypedQuery<SurvivorBuild> query = em.createQuery(
                "SELECT kb FROM SurvivorBuild kb "
                        + "WHERE kb.rating IN (SELECT kb2.rating FROM SurvivorBuild kb2 WHERE kb2.rating > 0 ORDER BY kb2.rating DESC LIMIT 10) "
                        + "ORDER BY RANDOM() LIMIT 1",
                SurvivorBuild.class);
        return query.getResultList().stream().findFirst();
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public Optional<SurvivorBuild> findRandomMostPopularBuild() {
        TypedQuery<SurvivorBuild> query = em.createQuery(
                "SELECT kb FROM SurvivorBuild kb "
                        + "WHERE kb.usageCount IN (SELECT kb2.usageCount FROM SurvivorBuild kb2 WHERE kb2.usageCount > 1 ORDER BY kb2.usageCount DESC LIMIT 10) "
                        + "ORDER BY RANDOM() LIMIT 1",
                SurvivorBuild.class);
        return query.getResultList().stream().findFirst();
    }

    // 3. Случайный билд с approvedByAdmin == true
    public Optional<SurvivorBuild> findRandomApprovedBuild() {
        TypedQuery<SurvivorBuild> query = em.createQuery(
                "SELECT kb FROM SurvivorBuild kb " + "WHERE kb.approvedByAdmin = true " + "ORDER BY RANDOM() LIMIT 1",
                SurvivorBuild.class);
        return query.getResultList().stream().findFirst();
    }
}
