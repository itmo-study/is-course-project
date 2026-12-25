import {httpClient} from "./httpClient.js";

// -------------------- one-at-a-time

export function crudCreate(path, object) {
    return httpClient.post(path, { body: object });
    //  удалена обработка !response.ok, response.status === 401, catch, превращение в json
}

export function crudRead(path, id) {
    return httpClient.get(`${path}/${id}`);
}

export function crudUpdate(path, id, object = null) {
    return httpClient.put(`${path}/${id}`, { body: object }); // сюда засунуть обновляемый объект
}

export function crudDelete(path, id) {
    return httpClient.delete(`${path}/${id}`);
}

// -------------------- many

export function crudReadMany(path, {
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

export function crudDeleteMany(path) {
    return httpClient.delete(path);
}

// -------------------- ping

export function ping(path) {
    return httpClient.get(`${path}/ping`);
}
