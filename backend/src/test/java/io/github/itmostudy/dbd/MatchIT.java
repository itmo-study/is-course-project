package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.nullValue;

import io.restassured.http.ContentType;
import io.restassured.path.json.JsonPath;
import io.restassured.response.ValidatableResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class MatchIT {
    private static final String MATCHES = "/match/{side}";

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void returnsSavedMatchWithSelectedPerks(String side) {
        String token = registerAndSignIn();
        List<Map<String, Object>> perks = catalogPerks(token, side, 4);

        addMatch(token, side, perks, true);

        // Порядок перков при чтении может отличаться от порядка в запросе.
        Object[] ids = perks.stream().map(perk -> perk.get("id")).toArray();
        history(token, side)
                .body("data", hasSize(1))
                .body("data[0].id", greaterThan(0))
                .body("data[0].won", equalTo(true))
                .body("data[0].createdAt", notNullValue())
                .body("data[0]", not(hasKey("user")))
                .body("data[0].build.perks.id", containsInAnyOrder(ids))
                .body("data[0].build.perks", everyItem(hasKey(side + "Id")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void recordsBothResultsAndReusesExistingBuild(String side) {
        String token = registerAndSignIn();
        JsonPath builds = api().auth()
                .oauth2(token)
                .get("/build/{side}", side)
                .then()
                .statusCode(200)
                .body("data", hasSize(greaterThan(0)))
                .extract()
                .jsonPath();
        int buildId = builds.getInt("data[0].id");
        int usageCount = builds.getInt("data[0].usageCount");
        List<Map<String, Object>> perks = builds.getList("data[0].perks");

        addMatch(token, side, perks, true);
        addMatch(token, side, perks, false);

        // Счётчик уже мог измениться при предыдущих запусках тестов.
        history(token, side)
                .body("data.won", containsInAnyOrder(true, false))
                .body("data.build.id", everyItem(equalTo(buildId)))
                .body("data.build.usageCount", everyItem(equalTo(usageCount + 2)));
    }

    @ParameterizedTest
    @CsvSource({"survivor, killer", "killer, survivor"})
    void keepsHistorySeparateBySideAndUser(String side, String otherSide) {
        String token = registerAndSignIn();
        addMatch(token, side, catalogPerks(token, side, 4), false);

        history(token, side).body("data", hasSize(1));
        history(token, otherSide).body("data", empty());
        history(registerAndSignIn(), side).body("data", empty());
    }

    @ParameterizedTest
    @CsvSource({"survivor, 3", "survivor, 5", "killer, 3", "killer, 5"})
    void requiresExactlyFourPerks(String side, int count) {
        String token = registerAndSignIn();
        List<Map<String, Object>> perks = catalogPerks(token, side, count);

        postMatch(token, side, perks, true).statusCode(400);
        history(token, side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsMatchWithoutBuild(String side) {
        String token = registerAndSignIn();
        api().auth()
                .oauth2(token)
                .contentType(ContentType.JSON)
                .body(Map.of("won", true))
                .post(MATCHES, side)
                .then()
                .statusCode(400);
        history(token, side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsPerkWithoutId(String side) {
        String token = registerAndSignIn();
        var perks = new ArrayList<>(catalogPerks(token, side, 4));
        perks.set(0, Map.of());

        postMatch(token, side, perks, true).statusCode(400);
        history(token, side).body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void requiresAuthentication(String side) {
        api().get(MATCHES, side).then().statusCode(401);
        api().contentType(ContentType.JSON)
                .body(Map.of())
                .post(MATCHES, side)
                .then()
                .statusCode(401);
    }

    private List<Map<String, Object>> catalogPerks(String token, String side, int count) {
        List<Map<String, Object>> perks = api().auth()
                .oauth2(token)
                .get("/perk/{side}", side)
                .then()
                .statusCode(200)
                .body("data", hasSize(greaterThanOrEqualTo(count)))
                .extract()
                .jsonPath()
                .getList("data");
        return perks.subList(0, count);
    }

    private void addMatch(String token, String side, List<Map<String, Object>> perks, boolean won) {
        postMatch(token, side, perks, won)
                .statusCode(200)
                .body("status", equalTo("SUCCESS"))
                .body("data", nullValue());
    }

    private ValidatableResponse postMatch(String token, String side, List<Map<String, Object>> perks, boolean won) {
        // Форма создания матча передаёт выбранные перки и временный ID билда.
        return api().auth()
                .oauth2(token)
                .contentType(ContentType.JSON)
                .body(Map.of("build", Map.of("id", -1, "perks", perks), "won", won))
                .post(MATCHES, side)
                .then();
    }

    private ValidatableResponse history(String token, String side) {
        return api().auth()
                .oauth2(token)
                .get(MATCHES, side)
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"));
    }
}
