import {httpClient} from "./httpClient.js";

export function fetchCollection(path, {page = 0, pageSize, signal} = {}) {
    const params = pageSize === undefined ? undefined : {page, size: pageSize};
    return httpClient.get(path, {params, signal});
}
