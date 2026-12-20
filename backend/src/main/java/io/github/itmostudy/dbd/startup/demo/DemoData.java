package io.github.itmostudy.dbd.startup.demo;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.itmostudy.dbd.user.UserRole;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;

record DemoData(
        List<DemoData.Account> users,
        List<DemoData.Loadout> builds,
        List<DemoData.Favorites> favorites,
        List<DemoData.Tag> tags,
        List<DemoData.Match> matches,
        List<DemoData.Ratings> ratings) {

    enum Side {
        KILLER,
        SURVIVOR
    }

    record Account(String username, String email, String password, Set<UserRole> roles) {}

    record Loadout(String key, Side side, List<Long> perks, int usageCount, boolean approved) {}

    record Favorites(String user, List<String> builds) {}

    record Tag(String user, String build, String tag) {}

    record Match(String user, String build, boolean won, String createdAt) {}

    record Ratings(String build, Map<String, Integer> scores) {}

    static DemoData load() {
        var mapper = new ObjectMapper()
                .enable(
                        DeserializationFeature.FAIL_ON_MISSING_CREATOR_PROPERTIES,
                        DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES,
                        DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES);
        return new DemoData(
                read(mapper, "users", Account.class),
                read(mapper, "builds", Loadout.class),
                read(mapper, "favorites", Favorites.class),
                read(mapper, "tags", Tag.class),
                read(mapper, "matches", Match.class),
                read(mapper, "ratings", Ratings.class));
    }

    private static <T> List<T> read(ObjectMapper mapper, String name, Class<T> type) {
        String path = "/demo/" + name + ".json";
        try (var stream = DemoData.class.getResourceAsStream(path)) {
            if (stream == null) {
                throw new IllegalStateException("Отсутствует ресурс " + path);
            }
            return mapper.readerForListOf(type).readValue(stream);
        } catch (IOException e) {
            throw new IllegalStateException("Не удалось прочитать " + path, e);
        }
    }
}
