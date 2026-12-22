package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.build.BuildService;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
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

    public void addMatch(Side side, long userId, CreateMatchDto dto) {
        // получаем managed
        User user = requireUser(userId);
        List<Long> perkIds = dto.build().perkIds();
        switch (side) {
            case SURVIVOR -> {
                // получаем managed
                SurvivorBuild savedBuild = buildService.saveSurvivorBuild(perkIds);
                // обновляем match
                SurvivorMatch match = new SurvivorMatch(0, savedBuild, user, dto.won());
                // обновляем матчи у юзера и самого юзера
                user.addSurvivorMatch(match);
            }
            case KILLER -> {
                // получаем managed
                KillerBuild savedBuild = buildService.saveKillerBuild(perkIds);
                // обновляем match
                KillerMatch match = new KillerMatch(0, savedBuild, user, dto.won());
                // обновляем матчи у юзера и самого юзера
                user.addKillerMatch(match);
            }
        }
        // TODO: отдельно обновить билд + вспомнить про методы
        userRepository.update(user);
    }

    public List<?> getMatches(Side side, long userId) {
        User user = requireUser(userId);
        return switch (side) {
            case SURVIVOR ->
                user.getSurvivorMatches().stream()
                        .map(SurvivorMatchDto::fromEntity)
                        .toList();
            case KILLER ->
                user.getKillerMatches().stream()
                        .map(KillerMatchDto::fromEntity)
                        .toList();
        };
    }

    private User requireUser(long userId) {
        User user = userRepository.findById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return user;
    }
}
