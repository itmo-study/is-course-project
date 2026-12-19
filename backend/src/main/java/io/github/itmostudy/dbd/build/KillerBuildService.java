package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRatingRepository;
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
public class KillerBuildService extends BaseService<KillerBuild, Long> {
    @EJB
    private KillerBuildRepository repository;

    @EJB
    private UserKillerBuildRatingRepository ratingRepository;

    @EJB
    private PerkCache perkCache;

    @EJB
    private RandomBuildGenerator randomBuildGenerator;

    @Override
    protected KillerBuildRepository getRepository() {
        return repository;
    }

    public KillerBuild generateRandomKillerBuild() {
        return randomBuildGenerator.generateRandomKillerBuild(perkCache.getKillerPerks());
    }

    @TransactionAttribute
    public KillerBuild approveKillerBuild(long buildId, boolean approved) {
        KillerBuild build = repository.findById(buildId);
        if (build == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        build.setApprovedByAdmin(approved);
        return repository.update(build);
    }

    @TransactionAttribute
    public UserKillerBuildRating getRatedBuild(User user, KillerBuild build) {
        return ratingRepository.findByUserAndBuild(user, build);
    }

    @TransactionAttribute
    public List<UserKillerBuildRating> getRatedBuilds(User user) {
        return ratingRepository.findByUser(user);
    }

    @TransactionAttribute
    public void updateKillerBuildRating(User user, KillerBuild build, int rating) {
        if (repository.findById(build.getId()) == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        UserKillerBuildRating userKillerBuildRating = ratingRepository.findByUserAndBuild(user, build);
        if (userKillerBuildRating == null) {
            userKillerBuildRating = new UserKillerBuildRating();
        }
        userKillerBuildRating.setUser(user);
        userKillerBuildRating.setBuild(build);
        userKillerBuildRating.setRating(rating);
        ratingRepository.update(userKillerBuildRating);
    }

    // ------

    // 1. Случайный билд из лучших по rating (топ-10)
    public KillerBuild findRandomTopRatedBuild() {
        Optional<KillerBuild> build = repository.findRandomTopRatedBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No top-rated builds found"));
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public KillerBuild findRandomMostPopularBuild() {
        Optional<KillerBuild> build = repository.findRandomMostPopularBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No popular builds found"));
    }

    // 3. Случайный билд с approvedByAdmin == true
    public KillerBuild findRandomApprovedBuild() {
        Optional<KillerBuild> build = repository.findRandomApprovedBuild();
        return build.orElseThrow(() -> new ResourceNotFoundException("No approved builds found"));
    }
}
