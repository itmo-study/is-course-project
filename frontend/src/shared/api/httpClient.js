import {getSessionToken} from "../session/session.js";

const BASE_URL = "/api";
let onUnauthorized = null;

const errorMessages = {
    "Invalid username or password": "Неверное имя пользователя или пароль.",
    "User already exists": "Это имя пользователя уже занято.",
    "Admin registration already requested": "Заявка на регистрацию администратора уже подана.",
    "User not found": "Пользователь не найден.",
    "Build not found": "Билд не найден.",
    "User or build not found": "Пользователь или билд не найден.",
    "Build ID and tag are required": "Выберите билд и укажите тег.",
    "Page offset is too large": "Запрошенная страница недоступна."
};

const statusMessages = {
    400: "Проверьте введённые данные.",
    401: "Войдите в аккаунт, чтобы продолжить.",
    403: "Недостаточно прав для этого действия.",
    404: "Запрошенные данные не найдены.",
    500: "Ошибка сервера. Попробуйте позже."
};

export function setUnauthorizedHandler(handler) {
    onUnauthorized = handler;
}

async function request(method, path, { params, body, signal, auth = true } = {}) {
    const query = new URLSearchParams(params).toString();
    const url = BASE_URL + path + (query ? `?${query}` : "");
    const headers = {};
    const token = auth ? getSessionToken() : null;
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    const options = {method, headers, body: JSON.stringify(body), signal};
    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        if (signal?.aborted) throw error;
        throw new Error("Не удалось связаться с сервером. Проверьте подключение к сети.", {cause: error});
    }
    if (response.status === 204) return null;

    let result;
    try {
        result = await response.json();
    } catch (error) {
        if (signal?.aborted) throw error;
        if (response.ok) throw new Error("Сервер вернул некорректный ответ.", {cause: error});
    }

    if (!response.ok || result?.status !== "SUCCESS") {
        if (response.status === 401 && token && token === getSessionToken()) {
            onUnauthorized?.();
        }
        const message = errorMessages[result?.details] ?? statusMessages[response.status]
            ?? `Не удалось выполнить запрос (код ${response.status}).`;
        const error = new Error(message);
        error.details = result?.details;
        error.status = response.status;
        throw error;
    }
    return result.data;
}

export const httpClient = {
    get: (path, options) => request("GET", path, options),
    post: (path, options) => request("POST", path, options),
    put: (path, options) => request("PUT", path, options),
    patch: (path, options) => request("PATCH", path, options),
    delete: (path, options) => request("DELETE", path, options)
};
