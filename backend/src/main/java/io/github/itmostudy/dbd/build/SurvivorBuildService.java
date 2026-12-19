package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRatingRepository;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import io.github.itmostudy.dbd.startup.PerkCache;
import io.github.itmostudy.dbd.user.User;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ejb.TransactionAttribute;

import java.util.List;
import java.util.Optional;

@Stateless
public class SurvivorBuildService extends BaseService<SurvivorBuild, Long> {
    @EJB
    private SurvivorBuildRepository repository;

    @EJB
    private UserSurvivorBuildRatingRepository ratingRepository;

    @EJB
    private PerkCache perkCache;

    @EJB
    private RandomBuildGenerator randomBuildGenerator;

    @Override
    protected SurvivorBuildRepository getRepository() {
        return repository;
    }

    public SurvivorBuild generateRandomSurvivorBuild() {
        return randomBuildGenerator.generateRandomSurvivorBuild(perkCache.getSurvivorPerks());
    }

    @TransactionAttribute
    public SurvivorBuild approveSurvivorBuild(long buildId, boolean approved) {
        SurvivorBuild build = repository.findById(buildId);
        if (build == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        build.setApprovedByAdmin(approved);
        return repository.update(build);
    }

    @TransactionAttribute
    public UserSurvivorBuildRating getRatedBuild(User user, SurvivorBuild build) {
        return ratingRepository.findByUserAndBuild(user, build);
    }

    @TransactionAttribute
    public List<UserSurvivorBuildRating> getRatedBuilds(User user) {
        return ratingRepository.findByUser(user);
    }

    @TransactionAttribute
    public void updateSurvivorBuildRating(User user, SurvivorBuild build, int rating) {
        if (repository.findById(build.getId()) == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        UserSurvivorBuildRating userSurvivorBuildRating = ratingRepository.findByUserAndBuild(user, build);
        if (userSurvivorBuildRating == null) {
            userSurvivorBuildRating = new UserSurvivorBuildRating();
        }
        userSurvivorBuildRating.setUser(user);
        userSurvivorBuildRating.setBuild(build);
        userSurvivorBuildRating.setRating(rating);
        ratingRepository.update(userSurvivorBuildRating);
    }

    // ------

    // 1. Случайный билд из лучших по rating (топ-10)
    public SurvivorBuild findRandomTopRatedBuild() {
        Optional<SurvivorBuild> build = repository.findRandomTopRatedBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No top-rated builds found"));
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public SurvivorBuild findRandomMostPopularBuild() {
        Optional<SurvivorBuild> build = repository.findRandomMostPopularBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No popular builds found"));
    }

    // 3. Случайный билд с approvedByAdmin == true
    public SurvivorBuild findRandomApprovedBuild() {
        Optional<SurvivorBuild> build = repository.findRandomApprovedBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No approved builds found"));
    }
}
