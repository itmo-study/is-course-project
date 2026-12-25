import {httpClient} from "../../../shared/api/httpClient.js";

export const buildsPath = side => `/build/${side}`;
export const favoriteBuildsPath = side => `/favorites/build/${side}`;

export function getFavoriteBuilds(side, signal) {
    return httpClient.get(favoriteBuildsPath(side), { signal });
}

export function setBuildFavorite(side, buildId, favorite) {
    const path = `${favoriteBuildsPath(side)}/${buildId}`;
    return favorite ? httpClient.post(path) : httpClient.delete(path);
}

export function setBuildApproval(side, buildId, approved) {
    // оптимистичное обновление можно сделать ?
    return httpClient.put(`${buildsPath(side)}/${buildId}/approve`, { params: { approved } });
}

// TODO: rating -> ratings при согласовании путей для личных оценок
