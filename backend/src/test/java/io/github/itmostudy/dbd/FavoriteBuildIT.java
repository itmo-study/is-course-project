package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static io.restassured.http.Method.DELETE;
import static io.restassured.http.Method.POST;
import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;

import io.restassured.http.ContentType;
import io.restassured.http.Method;
import io.restassured.response.ValidatableResponse;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class FavoriteBuildIT {
    private static final String FAVORITES = "/favorites/build/{side}";
    private static final String BUILD = FAVORITES + "/{id}";

    private String userToken;

    @BeforeEach
    void createUser() {
        // Каждый сценарий начинается с пустого избранного.
        userToken = registerAndSignIn();
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void addsBuildToFavorites(String side) {
        int buildId = buildIds(userToken, side).get(0);
        addFavorite(userToken, side, buildId);

        // Читаем сохранённый билд и проверяем сторону каждого перка.
        favorites(userToken, side)
                .body("data.id", contains(buildId)) // в списке id билдов проверяем точное количество, значение и порядок
                .body("data[0].perks", hasSize(4))
                .body("data[0].perks", everyItem(hasKey(side + "Id")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void repeatedAdditionDoesNotDuplicateBuild(String side) {
        int buildId = buildIds(userToken, side).get(0);

        addFavorite(userToken, side, buildId);
        addFavorite(userToken, side, buildId);

        favorites(userToken, side).body("data.id", contains(buildId));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void removesOnlySelectedBuild(String side) {
        // Второй билд должен остаться в списке после удаления первого.
        List<Integer> ids = buildIds(userToken, side);
        assertThat("Для проверки удаления нужны два билда", ids, hasSize(greaterThan(1)));
        int removedId = ids.get(0);
        int remainingId = ids.get(1);
        addFavorite(userToken, side, removedId);
        addFavorite(userToken, side, remainingId);

        removeFavorite(userToken, side, removedId);

        favorites(userToken, side).body("data.id", contains(remainingId));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void repeatedRemovalKeepsFavoritesEmpty(String side) {
        int buildId = buildIds(userToken, side).get(0);
        addFavorite(userToken, side, buildId);

        removeFavorite(userToken, side, buildId);
        removeFavorite(userToken, side, buildId);

        favorites(userToken, side).body("data", empty());
    }

    @ParameterizedTest
    @CsvSource({"survivor, killer", "killer, survivor"})
    void keepsSidesIndependentForSameBuildId(String side, String otherSide) {
        // У разных сторон могут быть разные билды с одинаковым ID.
        List<Integer> otherIds = buildIds(userToken, otherSide);
        int sharedId = buildIds(userToken, side).stream()
                .filter(otherIds::contains)
                .findFirst()
                .orElseThrow(() -> new AssertionError("В каталогах нет общего ID билда"));

        addFavorite(userToken, side, sharedId);
        favorites(userToken, otherSide).body("data", empty());

        // Теперь сохраняем оба билда и удаляем только один.
        addFavorite(userToken, otherSide, sharedId);
        removeFavorite(userToken, side, sharedId);
        favorites(userToken, side).body("data", empty());
        favorites(userToken, otherSide).body("data.id", contains(sharedId));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void keepsUsersFavoritesIndependent(String side) {
        String otherToken = registerAndSignIn();
        int buildId = buildIds(userToken, side).get(0);

        addFavorite(userToken, side, buildId);
        favorites(otherToken, side).body("data", empty());

        // Оба пользователя сохраняют один билд. Удаляет его только первый.
        addFavorite(otherToken, side, buildId);
        removeFavorite(userToken, side, buildId);
        favorites(userToken, side).body("data", empty());
        favorites(otherToken, side).body("data.id", contains(buildId));
    }

    @ParameterizedTest
    @CsvSource({"survivor, POST", "killer, POST", "survivor, DELETE", "killer, DELETE"})
    void rejectsMissingBuildWithoutChangingFavorites(String side, Method method) {
        List<Integer> ids = buildIds(userToken, side);
        int savedId = ids.get(0);
        int missingId = ids.stream().mapToInt(Integer::intValue).max().orElseThrow() + 1;
        addFavorite(userToken, side, savedId);

        requestChange(userToken, method, side, missingId)
                .statusCode(404)
                .body("status", equalTo("ERROR"))
                .body("details", equalTo("User or build not found"));

        // Неудачный запрос не должен затронуть сохранённый билд.
        favorites(userToken, side).body("data.id", contains(savedId));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void requiresAuthenticationToReadFavorites(String side) {
        api().get(FAVORITES, side).then().statusCode(401);
    }

    @ParameterizedTest
    @CsvSource({"survivor, POST", "killer, POST", "survivor, DELETE", "killer, DELETE"})
    void requiresAuthenticationToChangeFavorites(String side, Method method) {
        // Токен нужен только для получения существующего ID.
        int buildId = buildIds(userToken, side).get(0);
        api().noContentType().request(method, BUILD, side, buildId).then().statusCode(401);
    }

    private List<Integer> buildIds(String token, String side) {
        return api().auth()
                .oauth2(token)
                .get("/build/{side}", side)
                .then()
                .statusCode(200)
                .body("status", equalTo("SUCCESS"))
                .body("data", hasSize(greaterThan(0)))
                .extract()
                .jsonPath()
                .getList("data.id", Integer.class);
    }

    private ValidatableResponse favorites(String token, String side) {
        return api().auth()
                .oauth2(token)
                .get(FAVORITES, side)
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"));
    }

    private void addFavorite(String token, String side, int id) {
        requestChange(token, POST, side, id).statusCode(200).body("status", equalTo("SUCCESS"));
    }

    private void removeFavorite(String token, String side, int id) {
        requestChange(token, DELETE, side, id).statusCode(200).body("status", equalTo("SUCCESS"));
    }

    private ValidatableResponse requestChange(String token, Method method, String side, int id) {
        return api().noContentType()
                .auth()
                .oauth2(token)
                .request(method, BUILD, side, id)
                .then()
                .contentType(ContentType.JSON)
                .body("data", nullValue());
    }
}
