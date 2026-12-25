import {getSessionToken} from "../session/session.js";

const BASE_URL = "/api";
let onUnauthorized = null;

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

    const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(body),
        signal
    });
    if (response.status === 204) return null;

    let result;
    try {
        result = await response.json();
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
    }

    if (!response.ok || result?.status !== "SUCCESS") {
        if (response.status === 401 && token && token === getSessionToken()) {
            onUnauthorized?.();
        }
        const error = new Error(result?.details || `Не удалось выполнить запрос (HTTP ${response.status})`);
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
