package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;

import io.restassured.http.ContentType;
import io.restassured.path.json.JsonPath;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ApiSmokeIT {
    @Test
    void healthReportsDatabaseReady() {
        api().get("/health")
                .then()
                .statusCode(200)
                .contentType(ContentType.TEXT)
                .body(equalTo("UP"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void protectedEndpointRejectsAnonymousRequest(String side) {
        api().get("/perk/{side}", side)
                .then()
                .statusCode(401)
                .header("WWW-Authenticate", "Bearer")
                .body("status", equalTo("ERROR"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void signedInUserCanReadPerks(String side) {
        String token = registerAndSignIn();

        // У общих перков ID персонажа может быть null, но поле должно присутствовать у обеих сторон.
        api().auth()
                .oauth2(token)
                .get("/perk/{side}", side)
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"))
                .body("data", hasSize(greaterThan(0)))
                .body("data", everyItem(hasKey("id")))
                .body("data", everyItem(hasKey("name")))
                .body("data", everyItem(hasKey("description")))
                .body("data", everyItem(hasKey("characterId")))
                .body("data", everyItem(not(hasKey("survivorId"))))
                .body("data", everyItem(not(hasKey("killerId"))));
    }

    @ParameterizedTest
    @ValueSource(strings = {"survivor", "killer"})
    void perkReferencesItsCharacterFromDlc(String side) {
        JsonPath dlcs = api().get("/dlc").then().statusCode(200).extract().jsonPath();
        String character = "data." + side + "s.flatten().find { it.perks }";
        int characterId = dlcs.getInt(character + ".id");
        int perkId = dlcs.getInt(character + ".perks[0].id");
        String perk = "data.find { it.id == " + perkId + " }";

        api().auth()
                .oauth2(registerAndSignIn())
                .get("/perk/{side}", side)
                .then()
                .statusCode(200)
                .body(perk + ".name", equalTo(dlcs.getString(character + ".perks[0].name")))
                .body(perk + ".characterId", equalTo(characterId));
    }
}
