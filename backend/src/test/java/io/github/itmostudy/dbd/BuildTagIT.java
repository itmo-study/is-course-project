package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.buildIds;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.in;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;

import io.restassured.http.ContentType;
import io.restassured.response.ValidatableResponse;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class BuildTagIT {
    private static final String TAGS = "/tag/build/{side}";
    private static final String TAG = TAGS + "/{id}";

    private String token;
    private final String label = "tag-" + UUID.randomUUID();

    @BeforeEach
    void createUser() {
        // Каждый сценарий начинается с пользователя без собственных тегов.
        token = registerAndSignIn();
    }

    @ParameterizedTest
    @CsvSource({"survivor, killer", "killer, survivor"})
    void returnsOnlyOwnTagsForSelectedSide(String side, String otherSide) {
        int buildId = buildIds(token, side).get(0);
        addTag(token, side, buildId, label);

        // Без фильтров видны только свои теги на выбранной стороне.
        tags(token, side)
                .body("data.tag", contains(label))
                .body("data[0]", not(hasKey("user")))
                .body("data[0].build.id", equalTo(buildId))
                .body("data[0].build.perks", hasSize(4))
                .body("data[0].build.perks", everyItem(in(ApiClient.perks(token, side))));
        tags(token, otherSide).body("data", empty());
        tags(registerAndSignIn(), side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void buildFilterShowsOtherAuthorsTagsOnlyForRequestedBuild(String side) {
        List<Integer> ids = buildIds(token, side);
        assertThat("Для проверки фильтра нужны два билда", ids, hasSize(greaterThan(1)));
        addTag(token, side, ids.get(0), label);
        addTag(token, side, ids.get(1), label + "-other");

        // Читаем теги первого билда от имени другого пользователя.
        // У билда уже могут быть демотеги, поэтому ищем свой тег по уникальному имени.
        api().auth()
                .oauth2(registerAndSignIn())
                .queryParam("build", ids.get(0))
                .get(TAGS, side)
                .then()
                .statusCode(200)
                .body("data.tag", hasItem(label))
                .body("data.build.id", everyItem(equalTo(ids.get(0))));
    }

    @ParameterizedTest
    @CsvSource({"survivor, killer", "killer, survivor"})
    void allIncludesOtherAuthorsButOnlyForSelectedSide(String side, String otherSide) {
        addTag(token, side, buildIds(token, side).get(0), label);
        addTag(token, otherSide, buildIds(token, otherSide).get(0), label + "-other");

        // С all=true видны теги всех авторов, но только на выбранной стороне.
        api().auth()
                .oauth2(registerAndSignIn())
                .queryParam("all", true)
                .get(TAGS, side)
                .then()
                .statusCode(200)
                .body("data.tag", hasItem(label))
                .body("data.tag", not(hasItem(label + "-other")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsConflictingFilters(String side) {
        api().auth()
                .oauth2(token)
                .queryParam("all", true)
                .queryParam("build", buildIds(token, side).get(0))
                .get(TAGS, side)
                .then()
                .statusCode(400)
                .body("details", equalTo("Cannot combine all=true with a build ID"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void requiresBuildIdAndTag(String side) {
        post(token, side, Map.of("tag", label)).statusCode(400).body("status", equalTo("ERROR"));
        post(token, side, Map.of("build", Map.of("id", buildIds(token, side).get(0))))
                .statusCode(400)
                .body("status", equalTo("ERROR"));
        tags(token, side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsMissingBuild(String side) {
        // Берём ID за пределами каталога, чтобы не зависеть от набора демоданных.
        int missingId =
                buildIds(token, side).stream().mapToInt(Integer::intValue).max().orElseThrow() + 1;
        api().auth()
                .oauth2(token)
                .queryParam("build", missingId)
                .get(TAGS, side)
                .then()
                .statusCode(404);
        post(token, side, Map.of("build", Map.of("id", missingId), "tag", label))
                .statusCode(404)
                .body("details", equalTo("Build not found"));
        tags(token, side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsRemovalByAnotherUser(String side) {
        addTag(token, side, buildIds(token, side).get(0), label);
        int id = tags(token, side).extract().path("data[0].id");

        api().auth()
                .oauth2(registerAndSignIn())
                .delete(TAG, side, id)
                .then()
                .statusCode(403)
                .body("details", equalTo("Only the author can remove this tag"));
        // После чужой попытки удаления тег должен остаться у автора.
        tags(token, side).body("data.id", contains(id));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void authorRemovesOnlySelectedTag(String side) {
        int buildId = buildIds(token, side).get(0);
        addTag(token, side, buildId, label);
        // Запоминаем ID до добавления второго тега, чтобы не зависеть от порядка выдачи.
        int id = tags(token, side).extract().path("data[0].id");
        addTag(token, side, buildId, label + "-keep");

        api().auth().oauth2(token).delete(TAG, side, id).then().statusCode(200).body("status", equalTo("SUCCESS"));
        tags(token, side).body("data.tag", contains(label + "-keep")).body("data.build.id", contains(buildId));
        api().auth()
                .oauth2(token)
                .queryParam("build", buildId)
                .get(TAGS, side)
                .then()
                .statusCode(200)
                .body("data.tag", hasItem(label + "-keep"))
                .body("data.tag", not(hasItem(label)));
        api().auth()
                .oauth2(token)
                .delete(TAG, side, id)
                .then()
                .statusCode(404)
                .body("details", equalTo("Tag not found"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void removingLastOwnTagKeepsAuthorAndOtherUsersTag(String side) {
        int buildId = buildIds(token, side).get(0);
        String otherToken = registerAndSignIn();
        addTag(token, side, buildId, label);
        int id = tags(token, side).extract().path("data[0].id");
        addTag(otherToken, side, buildId, label + "-other");

        api().auth().oauth2(token).delete(TAG, side, id).then().statusCode(200);

        // Проверяем, что вместе с последним тегом автора не удалились сам автор, билд и чужой тег.
        tags(token, side).body("data", empty());
        tags(otherToken, side).body("data.tag", contains(label + "-other")).body("data.build.id", contains(buildId));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void requiresAuthentication(String side) {
        api().get(TAGS, side).then().statusCode(401);
        api().contentType(ContentType.JSON)
                .body(Map.of())
                .post(TAGS, side)
                .then()
                .statusCode(401);
        api().delete(TAG, side, 0).then().statusCode(401);
    }

    private ValidatableResponse tags(String token, String side) {
        return api().auth()
                .oauth2(token)
                .get(TAGS, side)
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"));
    }

    private void addTag(String token, String side, int buildId, String tag) {
        post(token, side, Map.of("build", Map.of("id", buildId), "tag", tag))
                .statusCode(200)
                .body("status", equalTo("SUCCESS"))
                .body("data", nullValue());
    }

    private ValidatableResponse post(String token, String side, Map<String, ?> body) {
        return api().auth()
                .oauth2(token)
                .contentType(ContentType.JSON)
                .body(body)
                .post(TAGS, side)
                .then();
    }
}
