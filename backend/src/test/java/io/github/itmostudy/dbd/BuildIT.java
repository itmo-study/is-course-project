package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.buildIds;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static io.github.itmostudy.dbd.ApiClient.signIn;
import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.in;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;

import io.restassured.http.ContentType;
import io.restassured.path.json.JsonPath;
import io.restassured.response.ValidatableResponse;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class BuildIT {
    private static final String BUILDS = "/build/{side}";

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void reusesBuildRegardlessOfPerkOrder(String side) {
        String token = registerAndSignIn();
        JsonPath before = catalog(token, side).extract().jsonPath();
        int id = before.getInt("data[0].id");
        int usageCount = before.getInt("data[0].usageCount");
        List<Integer> ids = before.getList("data.id");
        var perkIds = new ArrayList<>(before.getList("data[0].perks.id", Integer.class));
        Collections.reverse(perkIds);
        var perks = perkIds.stream().map(perkId -> Map.of("id", perkId)).toList();

        api().auth()
                .oauth2(token)
                .contentType(ContentType.JSON)
                .body(Map.of("perks", perks))
                .post(BUILDS, side)
                .then()
                .statusCode(200)
                .body("status", equalTo("SUCCESS"))
                .body("data", nullValue());

        // После записи порядок билдов в каталоге может измениться.
        catalog(token, side)
                .body("data", hasSize(ids.size()))
                .body("data.find { it.id == " + id + " }.usageCount", equalTo(usageCount + 1));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsIncompleteBuild(String side) {
        String token = registerAndSignIn();
        List<?> perks = catalog(token, side).extract().jsonPath().getList("data[0].perks");
        api().auth()
                .oauth2(token)
                .contentType(ContentType.JSON)
                .body(Map.of("perks", perks.subList(0, 3)))
                .post(BUILDS, side)
                .then()
                .statusCode(400);
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void onlyAdminCanChangeApproval(String side) {
        String token = registerAndSignIn();
        String admin = signIn("admin", "admin");
        JsonPath before = catalog(token, side).extract().jsonPath();
        int id = before.getInt("data[0].id");
        boolean approved = before.getBoolean("data[0].approvedByAdmin");
        String flag = "data.find { it.id == " + id + " }.approvedByAdmin";

        try {
            approve(token, side, id, !approved).statusCode(403);
            catalog(token, side).body(flag, equalTo(approved));
            approve(admin, side, id, !approved).statusCode(200);
            catalog(token, side).body(flag, equalTo(!approved));
        } finally {
            // Каталог общий для всех пользователей стенда.
            approve(admin, side, id, approved).statusCode(200);
        }
    }

    @ParameterizedTest
    @CsvSource({"survivor, killer", "killer, survivor"})
    void updatesOnlyCurrentUsersRatingOnSelectedSide(String side, String otherSide) {
        String token = registerAndSignIn();
        int id = buildIds(token, side).get(0);
        rating(token, side, id).body("data", nullValue());

        rate(token, side, id, 6).statusCode(200);
        rating(token, side, id).body("data.buildId", equalTo(id)).body("data.rating", equalTo(6));

        rate(token, side, id, 9).statusCode(200);
        rating(token, side, id).body("data.buildId", equalTo(id)).body("data.rating", equalTo(9));

        // Без параметра build только /ratings должен вернуть одну обновлённую оценку.
        api().auth().oauth2(token).get(BUILDS + "/rating", side).then().statusCode(400);
        get(token, side, "/ratings")
                .body("data.buildId", contains(id))
                .body("data.rating", contains(9))
                .body("data[0]", not(hasKey("user")));
        get(token, otherSide, "/ratings").body("data", empty());
        get(registerAndSignIn(), side, "/ratings").body("data", empty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void rejectsChangesToMissingBuild(String side) {
        String token = registerAndSignIn();
        int missingId =
                buildIds(token, side).stream().mapToInt(Integer::intValue).max().orElseThrow() + 1;

        rate(token, side, missingId, 7).statusCode(404);
        get(token, side, "/ratings").body("data", empty());
        approve(signIn("admin", "admin"), side, missingId, true).statusCode(404);
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void returnsRandomBuildsForSelectedSide(String side) {
        String token = registerAndSignIn();
        var fromSide = everyItem(in(ApiClient.perks(token, side)));
        randomBuild(token, side, "").body("data.perks", fromSide);
        double rating = randomBuild(token, side, "/top-rated")
                .body("data.perks", fromSide)
                .extract()
                .jsonPath()
                .getDouble("data.rating");
        assertThat(rating, greaterThan(0.0));
        randomBuild(token, side, "/most-popular")
                .body("data.perks", fromSide)
                .body("data.usageCount", greaterThan(1));
        randomBuild(token, side, "/approved")
                .body("data.perks", fromSide)
                .body("data.approvedByAdmin", equalTo(true));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void requiresAuthentication(String side) {
        api().get(BUILDS, side).then().statusCode(401);
        api().get(BUILDS + "/ratings", side).then().statusCode(401);
    }

    private ValidatableResponse catalog(String token, String side) {
        return get(token, side, "")
                .body("data", hasSize(greaterThan(0)))
                .body("data[0].perks", hasSize(4))
                .body("data[0].perks", everyItem(hasKey("characterId")));
    }

    private ValidatableResponse randomBuild(String token, String side, String filter) {
        return get(token, side, "/random" + filter).body("data.perks", hasSize(4));
    }

    private ValidatableResponse get(String token, String side, String path) {
        return api().auth()
                .oauth2(token)
                .get(BUILDS + path, side)
                .then()
                .statusCode(200)
                .body("status", equalTo("SUCCESS"));
    }

    private ValidatableResponse approve(String token, String side, int id, boolean approved) {
        return api().noContentType()
                .auth()
                .oauth2(token)
                .queryParam("approved", approved)
                .put(BUILDS + "/{id}/approve", side, id)
                .then();
    }

    private ValidatableResponse rating(String token, String side, int id) {
        return api().auth()
                .oauth2(token)
                .queryParam("build", id)
                .get(BUILDS + "/rating", side)
                .then()
                .statusCode(200)
                .body("status", equalTo("SUCCESS"));
    }

    private ValidatableResponse rate(String token, String side, int id, int rating) {
        return api().noContentType()
                .auth()
                .oauth2(token)
                .queryParam("rating", rating)
                .patch(BUILDS + "/{id}/rating", side, id)
                .then();
    }
}
