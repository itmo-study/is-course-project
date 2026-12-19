package io.github.itmostudy.dbd.dice;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.ejb.Stateless;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Stateless
public class DiceService {
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final static String ROLL_D20_DICE_URL = "https://rolz.org/api"; // "https://rolz.org/api/?1d20.json"

    public DiceRollResponse rollDice(int amount, int value) {
        try {
            // Создаем HTTP-запрос
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(ROLL_D20_DICE_URL + "/?" + amount + "d" + value + ".json"))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                return objectMapper.readValue(response.body(), DiceRollResponse.class);
            }
            throw new IllegalStateException("Ошибка при получении данных: " + response.statusCode());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Запрос к API прерван", e);
        } catch (IOException e) {
            throw new IllegalStateException("Ошибка при запросе к API", e);
        }
    }
}
