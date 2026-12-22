package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.dto.CreateBuildDto;
import io.github.itmostudy.dbd.build.dto.KillerBuildDto;
import io.github.itmostudy.dbd.build.dto.SurvivorBuildDto;
import io.github.itmostudy.dbd.build.model.Build;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRatingDto;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRatingRepository;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRatingDto;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRatingRepository;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkRepository;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkRepository;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.startup.PerkCache;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;

@Stateless
public class BuildService {
    @EJB
    private UserRepository userRepository;

    @EJB
    private SurvivorBuildRepository survivorBuildRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    @EJB
    private SurvivorPerkRepository survivorPerkRepository;

    @EJB
    private KillerPerkRepository killerPerkRepository;

    @EJB
    private UserSurvivorBuildRatingRepository survivorRatingRepository;

    @EJB
    private UserKillerBuildRatingRepository killerRatingRepository;

    @EJB
    private PerkCache perkCache;

    @EJB
    private RandomBuildGenerator randomBuildGenerator;

    public List<?> getBuilds(Side side) {
        return switch (side) {
            case SURVIVOR ->
                survivorBuildRepository.findAll().stream()
                        .map(SurvivorBuildDto::fromEntity)
                        .toList();
            case KILLER ->
                killerBuildRepository.findAll().stream()
                        .map(KillerBuildDto::fromEntity)
                        .toList();
        };
    }

    public void addBuild(Side side, CreateBuildDto dto) {
        List<Long> perkIds = dto.perkIds().stream().sorted().toList();
        switch (side) {
            case SURVIVOR -> saveSurvivorBuild(perkIds);
            case KILLER -> saveKillerBuild(perkIds);
        }
    }

    public SurvivorBuild saveSurvivorBuild(List<Long> perkIds) {
        SurvivorBuild build = new SurvivorBuild();
        for (Long perkId : perkIds) {
            build.getPerks().add(survivorPerkRepository.getReference(perkId));
        }
        return survivorBuildRepository.create(build);
    }

    public KillerBuild saveKillerBuild(List<Long> perkIds) {
        KillerBuild build = new KillerBuild();
        for (Long perkId : perkIds) {
            build.getPerks().add(killerPerkRepository.getReference(perkId));
        }
        return killerBuildRepository.create(build);
    }

    public void approveBuild(Side side, long buildId, boolean approved) {
        Build build = switch (side) {
            case SURVIVOR -> survivorBuildRepository.findById(buildId);
            case KILLER -> killerBuildRepository.findById(buildId);
        };
        requireBuild(build).setApprovedByAdmin(approved);
    }

    public Object getRating(Side side, long userId, long buildId) {
        User user = requireUser(userId);
        return switch (side) {
            case SURVIVOR -> {
                SurvivorBuild build = new SurvivorBuild();
                build.setId(buildId);
                yield UserSurvivorBuildRatingDto.fromEntity(survivorRatingRepository.findByUserAndBuild(user, build));
            }
            case KILLER -> {
                KillerBuild build = new KillerBuild();
                build.setId(buildId);
                yield UserKillerBuildRatingDto.fromEntity(killerRatingRepository.findByUserAndBuild(user, build));
            }
        };
    }

    public List<?> getRatings(Side side, long userId) {
        User user = requireUser(userId);
        return switch (side) {
            case SURVIVOR ->
                survivorRatingRepository.findByUser(user).stream()
                        .map(UserSurvivorBuildRatingDto::fromEntity)
                        .toList();
            case KILLER ->
                killerRatingRepository.findByUser(user).stream()
                        .map(UserKillerBuildRatingDto::fromEntity)
                        .toList();
        };
    }

    public void updateRating(Side side, long userId, long buildId, int rating) {
        User user = requireUser(userId);
        switch (side) {
            case SURVIVOR -> {
                SurvivorBuild build = requireBuild(survivorBuildRepository.findById(buildId));
                UserSurvivorBuildRating existing = survivorRatingRepository.findByUserAndBuild(user, build);
                if (existing == null) {
                    survivorRatingRepository.create(new UserSurvivorBuildRating(null, user, build, rating));
                } else {
                    existing.setRating(rating);
                }
            }
            case KILLER -> {
                KillerBuild build = requireBuild(killerBuildRepository.findById(buildId));
                UserKillerBuildRating existing = killerRatingRepository.findByUserAndBuild(user, build);
                if (existing == null) {
                    killerRatingRepository.create(new UserKillerBuildRating(null, user, build, rating));
                } else {
                    existing.setRating(rating);
                }
            }
        }
    }

    public Object generateRandomBuild(Side side) {
        return switch (side) {
            case SURVIVOR -> {
                var perks = new ArrayList<>(perkCache.getSurvivorPerks());
                yield SurvivorBuildDto.fromEntity(randomBuildGenerator.generateRandomSurvivorBuild(perks));
            }
            case KILLER -> {
                var perks = new ArrayList<>(perkCache.getKillerPerks());
                yield KillerBuildDto.fromEntity(randomBuildGenerator.generateRandomKillerBuild(perks));
            }
        };
    }

    // ------

    // 1. Случайный билд из лучших по rating (топ-10)
    public Object findRandomTopRatedBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomTopRatedBuild,
                killerBuildRepository::findRandomTopRatedBuild,
                "No top-rated builds found");
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public Object findRandomMostPopularBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomMostPopularBuild,
                killerBuildRepository::findRandomMostPopularBuild,
                "No popular builds found");
    }

    // 3. Случайный билд с approvedByAdmin == true
    public Object findRandomApprovedBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomApprovedBuild,
                killerBuildRepository::findRandomApprovedBuild,
                "No approved builds found");
    }

    private Object randomBuild(
            Side side,
            Supplier<Optional<SurvivorBuild>> survivor,
            Supplier<Optional<KillerBuild>> killer,
            String message) {
        Optional<?> build = switch (side) {
            case SURVIVOR -> survivor.get().map(SurvivorBuildDto::fromEntity);
            case KILLER -> killer.get().map(KillerBuildDto::fromEntity);
        };
        return build.orElseThrow(() -> new ResourceNotFoundException(message));
    }

    private <T extends Build> T requireBuild(T build) {
        if (build == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        return build;
    }

    private User requireUser(long userId) {
        User user = userRepository.findById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return user;
    }
}
