package io.github.itmostudy.dbd.match;

import io.github.itmostudy.dbd.build.KillerBuildRepository;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

import java.util.List;

@Stateless
public class KillerMatchService extends BaseService<KillerMatch, Long> {
    @EJB
    private KillerMatchRepository repository;

    @EJB
    private UserRepository userRepository;

    @EJB
    private KillerBuildRepository buildRepository;

    @Override
    protected KillerMatchRepository getRepository() {
        return repository;
    }

    public KillerMatch addKillerMatch(KillerMatch match) {
        // получаем managed
        User user = userRepository.findById(match.getUser().getId());
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        // получаем managed
        KillerBuild build = buildRepository.create(match.getBuild());
        // обновляем match
        match.setUser(user);
        match.setBuild(build);
        // обновляем матчи у юзера и самого юзера
        user.addKillerMatch(match);
        // TODO: отдельно обновить билд + вспомнить про методы
        userRepository.update(user);
        return match;
    }

    public List<KillerMatch> getKillerMatches(User user) {
        User managedUser = userRepository.findById(user.getId());
        if (managedUser == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return managedUser.getKillerMatches();
    }
}
