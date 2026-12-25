import React, { useState, useEffect, useRef } from 'react';
import styles from './DataTable.module.css';
import {useNotification} from "../../notifications/NotificationProvider.jsx"; // Предполагаемый импорт стилей

/**
 * @callback FetchTableData
 * @param {string} path Путь относительно /api.
 * @param {Object} options
 * @param {number} options.page Номер страницы, начиная с нуля.
 * @param {number} options.pageSize
 * @param {string} options.filterValue
 * @param {string} options.filterColumn
 * @param {string} options.sortBy
 * @param {"ASC"|"DESC"} options.sortDirection
 * @param {AbortSignal} options.signal Сигнал отмены устаревшего запроса.
 * @returns {Promise<Object[] | {content: Object[], totalPages: number}>}
 * Полный массив для пагинации на клиенте или одну страницу с общим числом страниц.
 */

/**
 * @param {Object} props
 * @param {FetchTableData} [props.fetchData] Загрузчик данных, обязателен при отсутствии rows.
 */
const DataTable = ({
                         header=null,
                         rows=null,

                         path,
                         wsUrl,

                         columns, // Массив строк для заголовков таблицы (например, ['id', 'name', 'description'])
                         columnLabels, // Объект для отображения читаемых названий колонок (например, { id: 'ID', name: 'Название' })
                         renderRow, // Функция для рендеринга строки таблицы (опционально)

                         fetchData,

                         tableReloadParentState,
                         setTableReloadParentState,

                         setAlertMessageParentState,
                         setAlertStatusParentState
                     }) => {
    const { addNotification } = useNotification();

    const [data, setData] = useState([]);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [filterValue, setFilterValue] = useState("");
    const [filterColumn, setFilterColumn] = useState("");
    const [sortBy, setSortBy] = useState("id");
    const [sortDirection, setSortDirection] = useState("ASC");
    const [isLoading, setIsLoading] = useState(true);

    // ------ пагинационный фикс
    const [serverPageCount, setServerPageCount] = useState(null);
    const totalPages = serverPageCount ?? Math.ceil(data.length / pageSize);
    const visibleRows = serverPageCount === null
        ? data.slice(page * pageSize, (page + 1) * pageSize)
        : data;
    // ------

    const handlePageChange = (direction) => {
        setPage((prevPage) => prevPage + direction);
    };

    const handleSelectChange = (event, setFunction) => {
        setFunction(event.target.value);
    };

    const handleSearch = () => {
        setTableReloadParentState((prev) => !prev);
    };

    const handleResetFilters = () => {
        setPage(0);
        setPageSize(10);
        setFilterValue("");
        setFilterColumn("");
        setSortBy("id");
        setSortDirection("ASC");
        handleSearch();
    };

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const loadData = async () => {
            try {
                const result = await fetchData(path, {
                    page, pageSize, filterValue, filterColumn, sortBy, sortDirection, signal
                });
                if (signal.aborted) return;

                const items = result.content ?? result; // TODO: пагинационный фикс
                const pageCount = result.totalPages ?? Math.ceil(items.length / pageSize);
                setData(items);
                setServerPageCount(result.totalPages ?? null);
                if (page >= pageCount) setPage(Math.max(0, pageCount - 1));
            } catch (error) {
                if (signal.aborted) return;
                console.error("Error fetching data:", error);
                addNotification(error.message, "error");
            } finally {
                // setTableReloadParentState(false); // TODO: пока не очень понятно но ладно
                if (!signal.aborted) setIsLoading(false);
            }
        };

        rows ? setData(rows) : loadData();
        return () => controller.abort();
    }, [fetchData, path, page, pageSize, tableReloadParentState]);

/*
    // WebSocket
    const wsRef = useRef(null);
    useEffect(() => {
        wsRef.current = new WebSocket(wsUrl);
        wsRef.current.onopen = () => console.log("[WS] Connection opened.");
        wsRef.current.onmessage = (event) => {
            console.log("[WS] Event: ", event.data);
            setTableReloadParentState((prev) => !prev);
        };
        wsRef.current.onerror = (error) => console.log("[WS] Error: ", error);
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
            console.log('[WS] Connection closed.');
        };
    }, [WS_URL]);
*/

    return (
        <>
            {header && <h2>{header}</h2>}

            {/* TODO: временная мера, пока фильтрация и сортировка отсутствуют */}
{/*            <div className={styles.filterBlock}>
                <div className={styles.filterBlockSection}>
                    <label>
                        Filter by column:
                        <select value={filterColumn} onChange={(event) => handleSelectChange(event, setFilterColumn)}>
                            <option value="" disabled>Select an option</option>
                            {columns && columns.map((col, index) => (
                                <option key={index} value={col}>
                                    {columnLabels?.[col] || col}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <input
                            value={filterValue}
                            onChange={(e) => setFilterValue(e.target.value)}
                            type="text"
                            placeholder="key word"
                        />
                    </label>
                </div>

                <div className={styles.filterBlockSection}>
                    <label>
                        Sort by column:
                        <select value={sortBy} onChange={(event) => handleSelectChange(event, setSortBy)}>
                            <option value="id">id</option>
                            {columns && columns.map((col, index) => (
                                <option key={index} value={col}>
                                    {columnLabels?.[col] || col}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <button onClick={() => setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"))}>
                            {sortDirection}
                        </button>
                    </label>
                </div>
                <button onClick={handleSearch}>Find</button>
                <button onClick={handleResetFilters}>Reset</button>
            </div>*/}

            <div className={styles.tableWrapper}>
                <table className={styles.dataTable}>
                    <thead>
                    <tr>
                        {columns && columns.map((col, index) => (
                            <th key={index}>{columnLabels?.[col] || col}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {isLoading && (
                        <tr>
                            <td colSpan={columns?.length || 1}>Загрузка данных...</td>
                        </tr>
                    )}
                    {!isLoading && (!data || !data.length) && (
                        <tr>
                            <td colSpan={columns?.length || 1}>Данные отсутствуют</td>
                        </tr>
                    )}
                    {visibleRows.map((item, rowIndex) => (
                        renderRow ? renderRow(item, rowIndex) : (
                            <tr key={item.id || rowIndex}>
                                {columns.map((col, colIndex) => (
                                    <td key={colIndex}>{item[col]}</td>
                                ))}
                            </tr>
                        )
                    ))}
                    </tbody>
                </table>
            </div>

            <div className={styles.buttonBlock}>
                <button
                    className={styles.turnPage}
                    onClick={() => setPage(0)}
                    disabled={page === 0}
                >&lt;&lt;</button>
                <button
                    className={styles.turnPage}
                    onClick={() => handlePageChange(-1)}
                    disabled={page === 0}
                >&lt;</button>
                <p>{page + 1}</p>
                <button
                    className={styles.turnPage}
                    onClick={() => handlePageChange(1)}
                    disabled={page + 1 >= totalPages}
                >&gt;</button>
                <button
                    className={styles.turnPage}
                    onClick={() => setPage(totalPages - 1)}
                    disabled={page + 1 >= totalPages}
                >&gt;&gt;</button>
            </div>

            <div className={styles.buttonBlock}>
                <a style={{textDecoration: pageSize === 10 ? "underline" : ""}} onClick={() => {
                    const newPageSize = 10;
                    setPageSize(newPageSize);
                    totalPages === 0 ? setPage(0) : setPage(
                        Math.floor(page * pageSize / newPageSize)
                    );
                }}>10</a>
                <a style={{textDecoration: pageSize === 50 ? "underline" : ""}} onClick={() => {
                    const newPageSize = 50;
                    setPageSize(newPageSize);
                    totalPages === 0 ? setPage(0) : setPage(
                        Math.floor(page * pageSize / newPageSize)
                    );
                }}>50</a>
                <a style={{textDecoration: pageSize === 100 ? "underline" : ""}} onClick={() => {
                    const newPageSize = 100;
                    setPageSize(newPageSize);
                    totalPages === 0 ? setPage(0) : setPage(
                        Math.floor(page * pageSize / newPageSize)
                    );
                }}>100</a>
            </div>
        </>
    );
};

export default DataTable;
