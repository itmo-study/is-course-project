import React, { useState, useEffect, useRef } from 'react';
import styles from './DataTable.module.css';
import {useAuth} from "../../session/AuthContext.js";
import {useNotification} from "../../notifications/NotificationProvider.jsx"; // Предполагаемый импорт стилей

const DataTable = ({
                         header=null,
                         rows=null,

                         baseUrl,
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
    const { logout } = useAuth();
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
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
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
        const loadData = async () => {
            try {
                const response = await fetchData(baseUrl, page, pageSize, filterValue, filterColumn, sortBy, sortDirection);
                if (!response.ok) {
                    if (response.status === 401) {
                        console.log("Ошибка 401 при загрузке таблицы");
                        logout();
                    }
                    throw new Error();
                }
                const responseData = await response.json();
                setData(responseData.data.content || responseData.data); // TODO: пагинационный фикс
                setTotalElements(responseData.data.content ? responseData.data.totalElements : 0);
                setTotalPages(responseData.data.content ? responseData.data.totalPages : 0);
            } catch (error) {
                console.error("Error fetching data:", error);
                addNotification(error.message, "error");
            } finally {
                // setTableReloadParentState(false); // TODO: пока не очень понятно но ладно
                setIsLoading(false);
            }
        };

        rows ? setData(rows) : loadData();
    }, [fetchData, baseUrl, page, pageSize, tableReloadParentState]);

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
{/*            <div className={styles.filter_block}>
                <div className={styles.filter_block_section}>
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

                <div className={styles.filter_block_section}>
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

            <div className={styles.table_wrapper}>
                <table className={styles.data_table}>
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
                    {data && data.length <= pageSize && data.map((item, rowIndex) => (
                        renderRow ? renderRow(item, rowIndex) : (
                            <tr key={item.id || rowIndex}>
                                {columns.map((col, colIndex) => (
                                    <td key={colIndex}>{item[col]}</td>
                                ))}
                            </tr>
                        )
                    ))}
                    {data && data.length > pageSize && data.slice(page * pageSize, page * pageSize + pageSize).map((item, rowIndex) => (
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

            <div className={styles.button_block}>
                <button
                    className={styles.turn_page}
                    onClick={() => setPage(0)}
                    disabled={page === 0}
                >&lt;&lt;</button>
                <button
                    className={styles.turn_page}
                    onClick={() => handlePageChange(-1)}
                    disabled={page === 0}
                >&lt;</button>
                <p>{page + 1}</p>
                <button
                    className={styles.turn_page}
                    onClick={() => handlePageChange(1)}
                    disabled={data?.length > pageSize ? data?.slice(page * pageSize, page * pageSize + pageSize)?.length < pageSize : data?.length < pageSize}
                >&gt;</button>
                <button
                    className={styles.turn_page}
                    onClick={() => handlePageChange(totalPages - (page + 1))}
                    disabled={totalPages === 0 || page + 1 >= totalPages}
                >&gt;&gt;</button>
            </div>

            <div className={styles.button_block}>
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