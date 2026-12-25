export const BASE_URL = "/api";

async function request(method, path, { params, body, signal } = {}) {
    const query = new URLSearchParams(params).toString();
    const url = BASE_URL + path + (query ? `?${query}` : "");
    const headers = {};
    const token = sessionStorage.getItem("session-token");
    if (token && token !== "null") {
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
