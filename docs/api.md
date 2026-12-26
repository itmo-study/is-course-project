<script setup>
import spec from '../backend/target/generated/openapi.json'
import specUrl from '../backend/target/generated/openapi.json?url'
</script>

# REST API

[Перейти к справочнику](#reference) · <a :href="specUrl" download="openapi.json">Скачать OpenAPI JSON</a>

В справочнике можно посмотреть методы, параметры и схемы запросов. Чтобы выполнить запросы, [запустите приложение локально](./index.md#start). Все примеры ниже используют адрес `http://localhost:8080`.

## Вход

Отправьте логин и пароль демопользователя. В поле `data.token` придёт JWT, действительный в течение часа.

```http
POST /api/auth/sign-in HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{"name":"dada","password":"dada"}
```

## Получение перков

Подставьте значение `data.token` вместо `<token>`. Для параметра `{side}` в пути используйте `survivor` или `killer` в нижнем регистре.

```http
GET /api/perk/survivor HTTP/1.1
Host: localhost:8080
Authorization: Bearer <token>
```

При успешном запросе в `data` вернётся массив перков. У каждого перка есть идентификатор, название, описание и идентификатор персонажа. Без токена сервер вернёт `401 Unauthorized`.

## Справочник {#reference}

При публикации SmallRye OpenAPI формирует спецификацию из Java-кода. Для многих методов в ней указана общая оболочка `ApiResponse` без подробной схемы поля `data`. Требования к авторизации и возможные ошибки отражены не полностью.

::: details Как обновить справочник локально

Локально запустите конфигурацию `Backend — OpenAPI` в IntelliJ IDEA или выполните из каталога `backend`

```sh
sh ./mvnw compile io.smallrye:smallrye-open-api-maven-plugin:3.10.0:generate-schema
```

В PowerShell замените `sh ./mvnw` на `.\mvnw.cmd`. Затем из каталога `docs` выполните `npm ci` и `npm run build`. VitePress читает спецификацию из `backend/target/generated/openapi.json`.
:::

<OASpec :spec="spec" hide-info hide-servers />
