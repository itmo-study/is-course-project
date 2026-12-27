package io.github.itmostudy.dbd.favorite;

import io.github.itmostudy.dbd.build.KillerBuildRepository;
import io.github.itmostudy.dbd.build.SurvivorBuildRepository;
import io.github.itmostudy.dbd.build.dto.BuildDto;
import io.github.itmostudy.dbd.build.model.Build;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.pagination.PageDto;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import jakarta.ejb.TransactionAttribute;
import java.util.List;
import java.util.function.Consumer;

@Stateless
public class FavoriteBuildService {
    @EJB
    private UserRepository userRepository;

    @EJB
    private SurvivorBuildRepository survivorBuildRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    @TransactionAttribute
    public PageDto<BuildDto> getFavorites(Side side, Long userId, PageRequest request) {
        long total = userRepository.countFavoriteBuilds(side, userId);
        if (request.offset() >= total) {
            return new PageDto<>(List.of(), request, total);
        }

        List<Long> ids = userRepository.findFavoriteBuildPageIds(side, userId, request);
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

    public List<Long> getFavoriteBuildIds(Side side, Long userId) {
        return userRepository.findFavoriteBuildIds(side, userId);
    }

    @TransactionAttribute
    public void addFavorite(Side side, Long userId, Long buildId) {
        setFavorite(side, userId, buildId, true);
    }

    @TransactionAttribute
    public void removeFavorite(Side side, Long userId, Long buildId) {
        setFavorite(side, userId, buildId, false);
    }

    private void setFavorite(Side side, Long userId, Long buildId, boolean favorite) {
        User user = userRepository.findById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User or build not found");
        }

        switch (side) {
            case SURVIVOR ->
                updateFavorites(
                        survivorBuildRepository.findById(buildId),
                        user.getFavoriteSurvivorBuilds(),
                        favorite,
                        user::addFavoriteSurvivorBuild,
                        user::removeFavoriteSurvivorBuild);
            case KILLER ->
                updateFavorites(
                        killerBuildRepository.findById(buildId),
                        user.getFavoriteKillerBuilds(),
                        favorite,
                        user::addFavoriteKillerBuild,
                        user::removeFavoriteKillerBuild);
        }
    }

    private <T extends Build> void updateFavorites(
            T build, List<T> favorites, boolean favorite, Consumer<T> add, Consumer<T> remove) {
        if (build == null) {
            throw new ResourceNotFoundException("User or build not found");
        }
        if (favorites.contains(build) == favorite) {
            return;
        }
        if (favorite) {
            add.accept(build);
        } else {
            remove.accept(build);
        }
    }
}
