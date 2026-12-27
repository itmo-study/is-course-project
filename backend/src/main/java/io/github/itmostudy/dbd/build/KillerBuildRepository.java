package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import jakarta.ejb.Stateless;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.Optional;

@Stateless
public class KillerBuildRepository extends BaseRepository<KillerBuild, Long> {
    public KillerBuildRepository() {
        super(KillerBuild.class);
    }

    public List<KillerBuild> findWithPerksByIds(List<Long> ids) {
        String jpql = """
                SELECT b FROM KillerBuild b
                LEFT JOIN FETCH b.perks p
                LEFT JOIN FETCH p.killer
                WHERE b.id IN :ids
                ORDER BY b.id DESC
                """;
        return em.createQuery(jpql, KillerBuild.class).setParameter("ids", ids).getResultList();
    }

    @Override
    public KillerBuild create(KillerBuild entity) {
        if (entity == null || entity.getPerks() == null || entity.getPerks().size() != 4) {
            throw new InvalidInputException("KillerBuild must have exactly 4 perks");
        }

        List<Long> perkIds = entity.getPerks().stream().map(KillerPerk::getId).toList();
        Optional<KillerBuild> existingBuild = findByPerkIds(perkIds);

        if (existingBuild.isPresent()) {
            // билд существует -- увеличиваем usage_count
            KillerBuild build = existingBuild.get();
            build.setUsageCount(build.getUsageCount() + 1);
            return build;
        }

        // билда нет -- сохраняем новый
        return super.create(entity);
    }

    private Optional<KillerBuild> findByPerkIds(List<Long> perkIds) {
        // SIZE для общего количества перков билда без фильтрации (следует из m2m)
        String jpql = """
                SELECT b
                FROM KillerBuild b
                JOIN b.perks p
                WHERE p.id IN :perkIds AND SIZE(b.perks) = 4
                GROUP BY b
                HAVING COUNT(p.id) = 4
                """;
        return em.createQuery(jpql, KillerBuild.class)
                .setParameter("perkIds", perkIds)
                .setMaxResults(1)
                .getResultList()
                .stream()
                .findFirst();
    }

    // 1. Случайный билд из лучших по rating (топ-10)
    public Optional<KillerBuild> findRandomTopRatedBuild() {
        TypedQuery<KillerBuild> query = em.createQuery(
                "SELECT kb FROM KillerBuild kb "
                        + "WHERE kb.rating IN (SELECT kb2.rating FROM KillerBuild kb2 WHERE kb2.rating > 0 ORDER BY kb2.rating DESC LIMIT 10) "
                        + "ORDER BY RANDOM() LIMIT 1",
                KillerBuild.class);
        return query.getResultList().stream().findFirst();
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public Optional<KillerBuild> findRandomMostPopularBuild() {
        TypedQuery<KillerBuild> query = em.createQuery(
                "SELECT kb FROM KillerBuild kb "
                        + "WHERE kb.usageCount IN (SELECT kb2.usageCount FROM KillerBuild kb2 WHERE kb2.usageCount > 1 ORDER BY kb2.usageCount DESC LIMIT 10) "
                        + "ORDER BY RANDOM() LIMIT 1",
                KillerBuild.class);
        return query.getResultList().stream().findFirst();
    }

    // 3. Случайный билд с approvedByAdmin == true
    public Optional<KillerBuild> findRandomApprovedBuild() {
        TypedQuery<KillerBuild> query = em.createQuery(
                "SELECT kb FROM KillerBuild kb " + "WHERE kb.approvedByAdmin = true " + "ORDER BY RANDOM() LIMIT 1",
                KillerBuild.class);
        return query.getResultList().stream().findFirst();
    }
}
