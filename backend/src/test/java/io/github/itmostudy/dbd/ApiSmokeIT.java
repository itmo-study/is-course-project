package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;

import io.restassured.http.ContentType;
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

        // У общих перков ID персонажа может быть null, но поле должно соответствовать стороне.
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
                .body("data", everyItem(hasKey(side + "Id")));
    }
}
