package io.github.itmostudy.dbd;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.emptyOrNullString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.not;

import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import java.util.Map;

final class ApiClient {
    private ApiClient() {}

    static RequestSpecification api() {
        return given().baseUri("http://127.0.0.1").port(18080).basePath("/app/api");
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
