package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.build.BuildService;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.pagination.PageDto;
import io.github.itmostudy.dbd.common.pagination.PageRequest;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import java.util.List;

@Stateless
public class MatchService {
    @EJB
    private UserRepository userRepository;

    @EJB
    private BuildService buildService;

    @EJB
    private SurvivorMatchRepository survivorMatchRepository;

    @EJB
    private KillerMatchRepository killerMatchRepository;

    public void addMatch(Side side, long userId, CreateMatchDto dto) {
        // получаем managed
        User user = requireUser(userId);
        List<Long> perkIds = dto.build().perkIds();
        switch (side) {
            case SURVIVOR -> {
                // получаем managed
                SurvivorBuild savedBuild = buildService.saveSurvivorBuild(perkIds);
                SurvivorMatch match = new SurvivorMatch(0, savedBuild, user, dto.won());
                // обновляем матчи у юзера и самого юзера
                user.addSurvivorMatch(match);
            }
            case KILLER -> {
                // получаем managed
                KillerBuild savedBuild = buildService.saveKillerBuild(perkIds);
                KillerMatch match = new KillerMatch(0, savedBuild, user, dto.won());
                // обновляем матчи у юзера и самого юзера
                user.addKillerMatch(match);
            }
        }
        userRepository.update(user);
    }

    public PageDto<MatchDto> getMatches(Side side, long userId, PageRequest request) {
        requireUser(userId);
        long total = switch (side) {
            case SURVIVOR -> survivorMatchRepository.countByUserId(userId);
            case KILLER -> killerMatchRepository.countByUserId(userId);
        };
        if (request.offset() >= total) {
            return new PageDto<>(List.of(), request, total);
        }

        List<Long> ids = switch (side) {
            case SURVIVOR -> survivorMatchRepository.findPageIdsByUserId(userId, request);
            case KILLER -> killerMatchRepository.findPageIdsByUserId(userId, request);
        };
        if (ids.isEmpty()) {
            return new PageDto<>(List.of(), request, total);
        }

        List<MatchDto> matches = switch (side) {
            case SURVIVOR ->
                survivorMatchRepository.findWithBuildsByIds(userId, ids).stream()
                        .map(MatchDto::fromEntity)
                        .toList();
            case KILLER ->
                killerMatchRepository.findWithBuildsByIds(userId, ids).stream()
                        .map(MatchDto::fromEntity)
                        .toList();
        };
        return new PageDto<>(matches, request, total);
    }

    private User requireUser(long userId) {
        User user = userRepository.findById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return user;
    }
}
