package io.github.itmostudy.dbd;

import static io.github.itmostudy.dbd.ApiClient.api;
import static io.github.itmostudy.dbd.ApiClient.registerAndSignIn;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

class ApiSmokeIT {
    @Test
    void healthReportsDatabaseReady() {
        api().get("/health")
                .then()
                .statusCode(200)
                .contentType(ContentType.TEXT)
                .body(equalTo("UP"));
    }

    @Test
    void protectedEndpointRejectsAnonymousRequest() {
        api().get("/perk/survivor")
                .then()
                .statusCode(401)
                .header("WWW-Authenticate", "Bearer")
                .body("status", equalTo("ERROR"));
    }

    @Test
    void signedInUserCanReadPerks() {
        String token = registerAndSignIn();

        api().auth()
                .oauth2(token)
                .get("/perk/survivor")
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"))
                .body("data", hasSize(greaterThan(0)));
    }
}
