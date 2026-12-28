import styles from "./Pagination.module.css";

const pageSizes = [10, 50, 100];

function Pagination({ page, pageSize, totalPages, onPageChange, onPageSizeChange }) {
    const isFirstPage = page === 0;
    const isLastPage = page + 1 >= totalPages;

    return (
        <nav aria-label="Страницы таблицы">
            {totalPages > 1 && (
                <div className={styles.pages}>
                    <button
                        type="button"
                        aria-label="Первая страница"
                        disabled={isFirstPage}
                        onClick={() => onPageChange(0)}
                    >
                        «
                    </button>
                    <button
                        type="button"
                        aria-label="Предыдущая страница"
                        disabled={isFirstPage}
                        onClick={() => onPageChange(page - 1)}
                    >
                        ‹
                    </button>
                    <span aria-current="page">{page + 1} из {totalPages}</span>
                    <button
                        type="button"
                        aria-label="Следующая страница"
                        disabled={isLastPage}
                        onClick={() => onPageChange(page + 1)}
                    >
                        ›
                    </button>
                    <button
                        type="button"
                        aria-label="Последняя страница"
                        disabled={isLastPage}
                        onClick={() => onPageChange(totalPages - 1)}
                    >
                        »
                    </button>
                </div>
            )}
            <div className={styles.sizes} role="group" aria-label="Строк на странице">
                {pageSizes.map(size => (
                    <button
                        key={size}
                        type="button"
                        aria-pressed={size === pageSize}
                        onClick={() => onPageSizeChange(size)}
                    >
                        {size}
                    </button>
                ))}
            </div>
        </nav>
    );
}

export default Pagination;
