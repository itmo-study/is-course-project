import {httpClient} from "../../../shared/api/httpClient.js";

export const buildsPath = side => `/build/${side}`;
export const favoriteBuildsPath = side => `/favorites/build/${side}`;

export function getFavoriteBuildIds(side, signal) {
    return httpClient.get(`${favoriteBuildsPath(side)}/ids`, { signal });
}

export function setBuildFavorite(side, buildId, favorite) {
    const path = `${favoriteBuildsPath(side)}/${buildId}`;
    return favorite ? httpClient.post(path) : httpClient.delete(path);
}

export function setBuildApproval(side, buildId, approved) {
    return httpClient.put(`${buildsPath(side)}/${buildId}/approve`, { params: { approved } });
}

export function getUserBuildRating(side, buildId, signal) {
    return httpClient.get(`${buildsPath(side)}/rating`, { params: { build: buildId }, signal });
}

export function updateUserBuildRating(side, buildId, rating) {
    return httpClient.patch(`${buildsPath(side)}/${buildId}/rating`, { params: { rating } });
}

export function getBuildTags(side, buildId, signal) {
    return httpClient.get(`/tag/build/${side}`, { params: { build: buildId }, signal });
}

export function addBuildTag(side, buildId, tag) {
    return httpClient.post(`/tag/build/${side}`, { body: { build: { id: buildId }, tag } });
}

export function getRandomBuild(side, selection, signal) {
    const path = `${buildsPath(side)}/random`;
    return httpClient.get(selection ? `${path}/${selection}` : path, {signal});
}
