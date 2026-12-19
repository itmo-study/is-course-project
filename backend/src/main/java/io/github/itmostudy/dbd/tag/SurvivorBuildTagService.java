package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.build.SurvivorBuildRepository;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.exception.AccessDeniedException;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.persistence.BaseService;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;

import java.util.List;

@Stateless
public class SurvivorBuildTagService extends BaseService<SurvivorBuildTag, Long> {
    @EJB
    private SurvivorBuildTagRepository repository;

    @EJB
    private UserRepository userRepository;

    @EJB
    private SurvivorBuildRepository buildRepository;

    @Override
    protected SurvivorBuildTagRepository getRepository() {
        return repository;
    }

    public List<SurvivorBuildTag> getSurvivorBuildTags(User user) {
        User managedUser = userRepository.findById(user.getId());
        if (managedUser == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return managedUser.getSurvivorBuildTags();
    }

    public List<SurvivorBuildTag> getSurvivorBuildTags(SurvivorBuild build) {
        SurvivorBuild managedBuild = buildRepository.findById(build.getId());
        if (managedBuild == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        return managedBuild.getTags();
    }

    public SurvivorBuildTag addSurvivorBuildTag(SurvivorBuildTag tag) {
        // получаем managed
        User user = userRepository.findById(tag.getUser().getId());
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        // получаем managed
        SurvivorBuild build = buildRepository.findById(tag.getBuild().getId());
        if (build == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        // обновляем теги у юзера и самого юзера
        user.addSurvivorBuildTag(tag);
        build.addSurvivorBuildTag(tag);
        // обновляем тег
        tag.setUser(user);
        tag.setBuild(build);
        // обновляем в бд
        return repository.create(tag);
    }

    public void removeSurvivorBuildTag(SurvivorBuildTag tag) {
        SurvivorBuildTag managedTag = repository.findById(tag.getId());
        if (managedTag == null) {
            throw new ResourceNotFoundException("Tag not found");
        }
        if (managedTag.getUser().getId() != tag.getUser().getId()) {
            throw new AccessDeniedException("Only the author can remove this tag");
        }
        managedTag.getUser().removeSurvivorBuildTag(managedTag);
        managedTag.getBuild().removeSurvivorBuildTag(managedTag);
        repository.delete(managedTag.getId());
    }
}
