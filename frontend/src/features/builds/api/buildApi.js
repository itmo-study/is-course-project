async function request(url, method, signal) {
    const response = await fetch(url, {
        method,
        signal,
        headers: {
            Authorization: `Bearer ${sessionStorage.getItem("session-token")}`
        }
    });
    const result = await response.json();
    if (!response.ok || result.status !== "SUCCESS") {
        throw new Error(result.details || "Не удалось выполнить запрос");
    }
    return result.data;
}

export function getFavoriteBuilds(url, signal) {
    return request(url, "GET", signal);
}

export function setBuildFavorite(url, buildId, favorite) {
    return request(`${url}/${buildId}`, favorite ? "POST" : "DELETE");
}

export function setBuildApproval(url, buildId, approved) {
    // оптимистичное обновление можно сделать ?
    return request(`${url}/${buildId}/approve?approved=${approved}`, "PUT");
}

// TODO: rating -> ratings при согласовании путей для личных оценок
