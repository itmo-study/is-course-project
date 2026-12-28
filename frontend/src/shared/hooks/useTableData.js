import {useEffect, useState} from "react";
import {fetchCollection} from "../api/collectionApi.js";

/**
 * @callback FetchTableData
 * @param {string} path Путь относительно /api.
 * @param {Object} options
 * @param {number} [options.page] Номер страницы, начиная с нуля.
 * @param {number} [options.pageSize]
 * @param {AbortSignal} options.signal Сигнал отмены устаревшего запроса.
 * @returns {Promise<Object[] | {content: Object[], totalPages: number, size?: number}>}
 * Полный массив для пагинации на клиенте или одну страницу с общим числом страниц.
 */

/**
 * @param {string|null} path Путь относительно /api или null для отключения загрузки.
 * @param {Object} [options]
 * @param {FetchTableData} [options.fetchData] Загрузчик данных для таблицы.
 */
export function useTableData(path, {fetchData = fetchCollection} = {}) {
    const [request, setRequest] = useState({path});
    const [result, setResult] = useState({rows: []});

    useEffect(() => {
        if (request.path !== path) {
            setRequest({path});
            return;
        }
        if (!path) return;

        const controller = new AbortController();
        const {signal} = controller;
        const {page = 0, pageSize} = request;

        const loadData = async () => {
            try {
                const data = await fetchData(path, {page, pageSize, signal});
                if (signal.aborted) return;

                if (Array.isArray(data)) {
                    setResult({request, rows: data});
                    return;
                }

                const totalPages = data?.totalPages;
                if (!Array.isArray(data?.content) || !Number.isInteger(totalPages) || totalPages < 0) {
                    throw new Error("Сервер вернул некорректные данные таблицы");
                }

                const lastPage = Math.max(0, totalPages - 1);
                if (page > lastPage) {
                    setRequest({path, page: lastPage, pageSize});
                    return;
                }
                setResult({request, rows: data.content, totalPages, pageSize: data.size ?? pageSize ?? 10});
            } catch (error) {
                if (!signal.aborted) setResult({request, rows: [], error: error.message});
            }
        };

        loadData();
        return () => controller.abort();
    }, [path, request, fetchData]);

    const sameSource = result.request?.path === path;
    const samePage = sameSource && result.request?.page === request.page
        && result.request?.pageSize === request.pageSize;
    const isLoading = Boolean(path) && (!sameSource || result.request !== request);
    const page = request.page ?? 0;
    const pageSize = result.pageSize ?? request.pageSize;
    const pagination = !sameSource || result.totalPages === undefined ? undefined : {
        page,
        pageSize,
        totalPages: result.totalPages,
        onPageChange: nextPage => setRequest({path, page: nextPage, pageSize}),
        onPageSizeChange: size => setRequest({path, page: Math.floor(page * pageSize / size), pageSize: size})
    };

    return {
        rows: samePage ? result.rows : [],
        isLoading,
        error: sameSource && !isLoading ? result.error : null,
        pagination,
        refreshCurrentPage: () => setRequest(current => ({...current})),
        refresh: () => setRequest({path, page: 0, pageSize})
    };
}
