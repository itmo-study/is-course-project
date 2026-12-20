package io.github.itmostudy.dbd.tag;

import io.github.itmostudy.dbd.build.KillerBuildRepository;
import io.github.itmostudy.dbd.build.SurvivorBuildRepository;
import io.github.itmostudy.dbd.build.model.Build;
import io.github.itmostudy.dbd.build.model.KillerBuild;
import io.github.itmostudy.dbd.build.model.SurvivorBuild;
import io.github.itmostudy.dbd.common.Side;
import io.github.itmostudy.dbd.common.exception.AccessDeniedException;
import io.github.itmostudy.dbd.common.exception.InvalidInputException;
import io.github.itmostudy.dbd.common.exception.ResourceNotFoundException;
import io.github.itmostudy.dbd.common.persistence.BaseRepository;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRepository;
import jakarta.ejb.EJB;
import jakarta.ejb.Stateless;
import java.util.List;
import java.util.function.Supplier;

@Stateless
public class BuildTagService {
    @EJB
    private UserRepository userRepository;

    @EJB
    private SurvivorBuildRepository survivorBuildRepository;

    @EJB
    private KillerBuildRepository killerBuildRepository;

    @EJB
    private SurvivorBuildTagRepository survivorTagRepository;

    @EJB
    private KillerBuildTagRepository killerTagRepository;

    public List<?> getTags(Side side, long userId, long buildId, boolean all) {
        if (all && buildId != -1) {
            throw new InvalidInputException("Cannot combine all=true with a build ID");
        }

        return switch (side) {
            case SURVIVOR -> {
                List<SurvivorBuildTag> tags = selectTags(
                        buildId,
                        all,
                        () -> requireUser(userId).getSurvivorBuildTags(),
                        () -> requireBuild(survivorBuildRepository, buildId).getTags(),
                        survivorTagRepository::findAll);
                yield tags.stream().map(SurvivorBuildTagDto::fromEntity).toList();
            }
            case KILLER -> {
                List<KillerBuildTag> tags = selectTags(
                        buildId,
                        all,
                        () -> requireUser(userId).getKillerBuildTags(),
                        () -> requireBuild(killerBuildRepository, buildId).getTags(),
                        killerTagRepository::findAll);
                yield tags.stream().map(KillerBuildTagDto::fromEntity).toList();
            }
        };
    }

    private <T> List<T> selectTags(
            long buildId,
            boolean all,
            Supplier<List<T>> userTags,
            Supplier<List<T>> buildTags,
            Supplier<List<T>> allTags) {
        // 1) юзер, 2) билд, 3) все
        if (all) {
            return allTags.get();
        }
        return buildId == -1 ? userTags.get() : buildTags.get();
    }

    public void addTag(Side side, long userId, long buildId, String label) {
        // получаем managed
        User user = requireUser(userId);
        switch (side) {
            case SURVIVOR -> {
                // получаем managed
                SurvivorBuild build = requireBuild(survivorBuildRepository, buildId);
                // обновляем тег
                SurvivorBuildTag tag = new SurvivorBuildTag(0, build, user, label);
                // обновляем теги у юзера и самого юзера
                user.addSurvivorBuildTag(tag);
                build.addSurvivorBuildTag(tag);
                // обновляем в бд
                survivorTagRepository.create(tag);
            }
            case KILLER -> {
                // получаем managed
                KillerBuild build = requireBuild(killerBuildRepository, buildId);
                // обновляем тег
                KillerBuildTag tag = new KillerBuildTag(0, build, user, label);
                // обновляем теги у юзера и самого юзера
                user.addKillerBuildTag(tag);
                build.addKillerBuildTag(tag);
                // обновляем в бд
                killerTagRepository.create(tag);
            }
        }
    }

    public void removeTag(Side side, long userId, long tagId) {
        switch (side) {
            case SURVIVOR -> {
                SurvivorBuildTag tag = requireTag(survivorTagRepository.findById(tagId));
                checkAuthor(tag.getUser(), userId);
                tag.getUser().removeSurvivorBuildTag(tag);
                tag.getBuild().removeSurvivorBuildTag(tag);
                survivorTagRepository.delete(tagId);
            }
            case KILLER -> {
                KillerBuildTag tag = requireTag(killerTagRepository.findById(tagId));
                checkAuthor(tag.getUser(), userId);
                tag.getUser().removeKillerBuildTag(tag);
                tag.getBuild().removeKillerBuildTag(tag);
                killerTagRepository.delete(tagId);
            }
        }
    }

    private <T> T requireTag(T tag) {
        if (tag == null) {
            throw new ResourceNotFoundException("Tag not found");
        }
        return tag;
    }

    private void checkAuthor(User author, long userId) {
        if (author.getId() != userId) {
            throw new AccessDeniedException("Only the author can remove this tag");
        }
    }

    private User requireUser(long userId) {
        // получаем managed
        User user = userRepository.findById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }
        return user;
    }

    private <B extends Build> B requireBuild(BaseRepository<B, Long> builds, long buildId) {
        B build = builds.findById(buildId);
        if (build == null) {
            throw new ResourceNotFoundException("Build not found");
        }
        return build;
    }
}
