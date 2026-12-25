import {httpClient} from "./httpClient.js";

export function fetchCollection(path, {
    page = 0,
    pageSize = 10,
    filterValue = "",
    filterColumn = "",
    sortBy = "",
    sortDirection = "",
    signal
} = {}) {
    return httpClient.get(path, {
        params: { page, size: pageSize, filterValue, filterCol: filterColumn, sortBy, sortDir: sortDirection },
        signal
    });
}
