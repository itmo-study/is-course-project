package io.github.itmostudy.dbd;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.emptyOrNullString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;

import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import java.util.List;
import java.util.Map;
import java.util.UUID;

final class ApiClient {
    private ApiClient() {}

    static RequestSpecification api() {
        return given().baseUri("http://127.0.0.1").port(18080).basePath("/app/api");
    }

    static List<Map<String, Object>> perks(String token, String side) {
        return api().auth()
                .oauth2(token)
                .get("/perk/{side}", side)
                .then()
                .statusCode(200)
                .body("status", equalTo("SUCCESS"))
                .body("data", hasSize(greaterThan(0)))
                .body("data", everyItem(hasKey("characterId")))
                .extract()
                .jsonPath()
                .getList("data");
    }

    static List<Integer> buildIds(String token, String side) {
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

    static String registerAndSignIn() {
        String name = "it-" + UUID.randomUUID();
        String password = UUID.randomUUID().toString();
        api().contentType(ContentType.JSON)
                .body(Map.of("name", name, "password", password))
                .post("/auth/sign-up")
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"));
        return signIn(name, password);
    }

    static String signIn(String name, String password) {
        return api().contentType(ContentType.JSON)
                .body(Map.of("name", name, "password", password))
                .post("/auth/sign-in")
                .then()
                .statusCode(200)
                .contentType(ContentType.JSON)
                .body("status", equalTo("SUCCESS"))
                .body("data.token", not(emptyOrNullString()))
                .extract()
                .path("data.token");
    }
}
