import {useEffect, useState} from "react";
import styles from './DataTable.module.css'; // Предполагаемый импорт стилей
import Pagination from "../Pagination/Pagination.jsx";

const DataTable = ({
    header,
    filters,
    rows,
    columns, // Массив строк для заголовков таблицы (например, ['id', 'name', 'description'])
    columnLabels, // Объект для отображения читаемых названий колонок (например, { id: 'ID', name: 'Название' })
    renderRow, // Функция для рендеринга строки таблицы (опционально)
    pagination,
    onRefresh,
    isLoading = false,
    error
}) => {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const canRefresh = Boolean(onRefresh);
    const totalPages = Math.ceil(rows.length / pageSize);

    useEffect(() => {
        if (!canRefresh) setPage(0);
    }, [rows, canRefresh]);

    useEffect(() => {
        setPage(current => Math.min(current, Math.max(0, totalPages - 1)));
    }, [totalPages]);

    const handlePageSizeChange = (newPageSize) => {
        const firstRow = page * pageSize;
        setPage(Math.floor(firstRow / newPageSize));
        setPageSize(newPageSize);
    };

    const visibleRows = pagination ? rows : rows.slice(page * pageSize, (page + 1) * pageSize);
    const controls = pagination ?? {
        page,
        pageSize,
        totalPages,
        onPageChange: setPage,
        onPageSizeChange: handlePageSizeChange
    };

    const message = isLoading && !rows.length ? "Загрузка данных..." : error;

    return (
        <>
            {(header || filters || onRefresh) && (
                <div className={styles.header}>
                    {header && <h2>{header}</h2>}
                    {filters}
                    {onRefresh && <button onClick={onRefresh} disabled={isLoading}>Обновить</button>}
                </div>
            )}

            <div className={styles.tableWrapper}>
                <table className={styles.dataTable}>
                    <thead>
                    <tr>
                        {columns.map(col => (
                            <th key={col}>{columnLabels?.[col] ?? col}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {message || !rows.length ? (
                        <tr>
                            <td colSpan={columns.length}>{message || "Данные отсутствуют"}</td>
                        </tr>
                    ) : visibleRows.map((item, rowIndex) => (
                        renderRow ? renderRow(item, rowIndex) : (
                            <tr key={item.id ?? rowIndex}>
                                {columns.map(col => (
                                    <td key={col}>{item[col]}</td>
                                ))}
                            </tr>
                        )
                    ))}
                    </tbody>
                </table>
            </div>

            {!message && rows.length > 0 && <Pagination {...controls} />}
        </>
    );
};

export default DataTable;
