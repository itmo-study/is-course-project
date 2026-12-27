package io.github.itmostudy.dbd.build;

import io.github.itmostudy.dbd.build.dto.BuildDto;
import io.github.itmostudy.dbd.build.dto.CreateBuildDto;
import io.github.itmostudy.dbd.build.model.Build;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.build.rating.UserBuildRatingDto;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRating;
import io.github.itmostudy.dbd.build.rating.UserKillerBuildRatingRepository;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRating;
import io.github.itmostudy.dbd.build.rating.UserSurvivorBuildRatingRepository;
import io.github.itmostudy.dbd.catalog.perk.KillerPerkRepository;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerkRepository;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.pagination.PageDto;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.startup.PerkCache;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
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

    public PageDto<BuildDto> getBuilds(Side side, PageRequest request) {
        var repository = side == Side.SURVIVOR ? survivorBuildRepository : killerBuildRepository;
        long total = repository.count();
        if (request.offset() >= total) {
            return new PageDto<>(List.of(), request, total);
        }

        List<Long> ids = repository.findPageIds(request, Long.class);
        if (ids.isEmpty()) {
            return new PageDto<>(List.of(), request, total);
        }

        List<BuildDto> builds = switch (side) {
            case SURVIVOR ->
                survivorBuildRepository.findWithPerksByIds(ids).stream()
                        .map(BuildDto::fromEntity)
                        .toList();
            case KILLER ->
                killerBuildRepository.findWithPerksByIds(ids).stream()
                        .map(BuildDto::fromEntity)
                        .toList();
        };
        return new PageDto<>(builds, request, total);
    }

    public void addBuild(Side side, CreateBuildDto dto) {
        List<Long> perkIds = dto.perkIds();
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

    public UserBuildRatingDto getRating(Side side, long userId, long buildId) {
        User user = requireUser(userId);
        return switch (side) {
            case SURVIVOR -> {
                SurvivorBuild build = new SurvivorBuild();
                build.setId(buildId);
                yield UserBuildRatingDto.fromEntity(survivorRatingRepository.findByUserAndBuild(user, build));
            }
            case KILLER -> {
                KillerBuild build = new KillerBuild();
                build.setId(buildId);
                yield UserBuildRatingDto.fromEntity(killerRatingRepository.findByUserAndBuild(user, build));
            }
        };
    }

    public List<UserBuildRatingDto> getRatings(Side side, long userId) {
        User user = requireUser(userId);
        return switch (side) {
            case SURVIVOR ->
                survivorRatingRepository.findByUser(user).stream()
                        .map(UserBuildRatingDto::fromEntity)
                        .toList();
            case KILLER ->
                killerRatingRepository.findByUser(user).stream()
                        .map(UserBuildRatingDto::fromEntity)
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

    public BuildDto generateRandomBuild(Side side) {
        return switch (side) {
            case SURVIVOR -> {
                var perks = perkCache.getSurvivorPerks();
                yield BuildDto.fromEntity(randomBuildGenerator.generateRandomSurvivorBuild(perks));
            }
            case KILLER -> {
                var perks = perkCache.getKillerPerks();
                yield BuildDto.fromEntity(randomBuildGenerator.generateRandomKillerBuild(perks));
            }
        };
    }

    // ------

    // 1. Случайный билд из лучших по rating (топ-10)
    public BuildDto findRandomTopRatedBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomTopRatedBuild,
                killerBuildRepository::findRandomTopRatedBuild,
                "No top-rated builds found");
    }

    // 2. Случайный билд из самых популярных по usageCount (топ-10)
    public BuildDto findRandomMostPopularBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomMostPopularBuild,
                killerBuildRepository::findRandomMostPopularBuild,
                "No popular builds found");
    }

    // 3. Случайный билд с approvedByAdmin == true
    public BuildDto findRandomApprovedBuild(Side side) {
        return randomBuild(
                side,
                survivorBuildRepository::findRandomApprovedBuild,
                killerBuildRepository::findRandomApprovedBuild,
                "No approved builds found");
    }

    private BuildDto randomBuild(
            Side side,
            Supplier<Optional<SurvivorBuild>> survivor,
            Supplier<Optional<KillerBuild>> killer,
            String message) {
        Optional<BuildDto> build = switch (side) {
            case SURVIVOR -> survivor.get().map(BuildDto::fromEntity);
            case KILLER -> killer.get().map(BuildDto::fromEntity);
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
