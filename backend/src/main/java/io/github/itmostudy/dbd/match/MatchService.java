package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.build.KillerBuildRepository;
import io.github.itmostudy.dbd.build.SurvivorBuildRepository;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.catalog.perk.KillerPerk;
import io.github.itmostudy.dbd.catalog.perk.SurvivorPerk;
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
    private SurvivorBuildRepository survivorBuildRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    public void addMatch(Side side, long userId, CreateMatchDto dto) {
        // получаем managed
        User user = requireUser(userId);
        switch (side) {
            case SURVIVOR -> {
                SurvivorBuild build = new SurvivorBuild();
                for (var perk : dto.build().perks()) {
                    build.getPerks().add(new SurvivorPerk(perk.id(), perk.name(), perk.description(), null));
                }
                // получаем managed
                SurvivorBuild savedBuild = survivorBuildRepository.create(build);
                // обновляем match
                SurvivorMatch match = new SurvivorMatch(0, savedBuild, user, dto.won());
                // обновляем матчи у юзера и самого юзера
                user.addSurvivorMatch(match);
            }
            case KILLER -> {
                KillerBuild build = new KillerBuild();
                for (var perk : dto.build().perks()) {
                    build.getPerks().add(new KillerPerk(perk.id(), perk.name(), perk.description(), null));
                }
                // получаем managed
                KillerBuild savedBuild = killerBuildRepository.create(build);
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
