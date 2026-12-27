package io.github.itmostudy.dbd.common.persistence;

import io.github.itmostudy.dbd.common.pagination.PageRequest;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Path;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
public abstract class BaseRepository<T, ID> {
    @Getter
    @PersistenceContext
    protected EntityManager em;

    private final Class<T> entityClass;

    public BaseRepository(Class<T> entityClass) {
        this.entityClass = entityClass;
    }

    public T findById(ID id) {
        return em.find(entityClass, id);
    }

    public T getReference(ID id) {
        return em.getReference(entityClass, id);
    }

    public boolean hasAny() {
        var builder = em.getCriteriaBuilder();
        var query = builder.createQuery(Integer.class);
        query.from(entityClass);
        query.select(builder.literal(1));
        return !em.createQuery(query).setMaxResults(1).getResultList().isEmpty();
    }

    public List<T> findAll() {
        CriteriaQuery<T> cq = em.getCriteriaBuilder().createQuery(entityClass);
        cq.select(cq.from(entityClass));
        return em.createQuery(cq).getResultList();
    }

    public long count() {
        var builder = em.getCriteriaBuilder();
        var query = builder.createQuery(Long.class);
        query.select(builder.count(query.from(entityClass)));
        return em.createQuery(query).getSingleResult();
    }

    public List<ID> findPageIds(PageRequest request, Class<ID> idClass) {
        var builder = em.getCriteriaBuilder();
        var query = builder.createQuery(idClass);
        Path<ID> id = query.from(entityClass).get("id");
        query.select(id).orderBy(builder.desc(id));
        return em.createQuery(query)
                .setFirstResult(request.offset())
                .setMaxResults(request.size())
                .getResultList();
    }

    public T create(T entity) {
        em.persist(entity);
        return entity;
    }

    public List<T> createAll(List<T> entities) {
        for (T entity : entities) {
            em.persist(entity);
        }
        return entities;
    }

    public T update(T entity) {
        return em.merge(entity);
    }

    public void delete(ID id) {
        T entity = findById(id);
        if (entity != null) {
            em.remove(entity);
        }
    }
}
