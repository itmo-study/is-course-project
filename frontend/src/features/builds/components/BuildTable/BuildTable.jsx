import {useState} from "react";
import {useTableData} from "../../../../shared/hooks/useTableData.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import {useAuth} from "../../../../shared/session/AuthContext.js";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";
import {buildsPath, favoriteBuildsPath, setBuildApproval} from "../../api/buildApi.js";
import {useFavoriteBuilds} from "../../hooks/useFavoriteBuilds.js";
import BuildDetailsModal from "../BuildDetailsModal/BuildDetailsModal.jsx";
import styles from "./BuildTable.module.css";
import {getPerkLabel, perkColumnLabels} from "../../../perks/perkSlots.js";

const perkColumns = Object.values(perkColumnLabels);
const columns = [...perkColumns, "Рейтинг", "Использований", "Статус", "Действия"];
const ratingFormat = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 1});

function BuildTable({ side, favoritesOnly = false, filters }) {
    const { hasRole } = useAuth();
    const { addNotification } = useNotification();
    const isAdmin = hasRole("ROLE_ADMIN");
    const tablePath = favoritesOnly ? favoriteBuildsPath(side) : buildsPath(side);

    const {rows, isLoading, error, pagination, refreshCurrentPage} = useTableData(tablePath);
    const [openedBuild, setOpenedBuild] = useState(null);
    const selectedBuild = openedBuild && (rows.find(build => build.id === openedBuild.id) ?? openedBuild);
    const [isApproving, setIsApproving] = useState(false);
    const favorites = useFavoriteBuilds(side, favoritesOnly, refreshCurrentPage);

    const changeApproval = async (id, approved) => {
        setIsApproving(true);
        try {
            await setBuildApproval(side, id, approved);
            refreshCurrentPage();
        } catch (error) {
            addNotification(error.message, "error");
        } finally {
            setIsApproving(false);
        }
    };

    const renderRow = (build) => {
        const favorite = favorites.isFavorite(build.id);
        return (
            <tr key={build.id}>
                {/* "perk 1" -> 0 */}
                {perkColumns.map((column, index) => (
                    <td key={column}>{getPerkLabel(build.perks[index], "—")}</td>
                ))}
                <td>{build.rating > 0 ? ratingFormat.format(build.rating) : "—"}</td>
                <td>{build.usageCount}</td>
                <td>
                    {isAdmin ? (
                        <input
                            type="checkbox"
                            aria-label={`Одобрить билд ${build.id}`}
                            checked={build.approvedByAdmin}
                            disabled={isApproving}
                            onChange={event => changeApproval(build.id, event.target.checked)}
                        />
                    ) : build.approvedByAdmin ? (
                        <span className={styles.approved}>✓ Одобрен</span>
                    ) : "—"}
                </td>
                <td>
                    <div className={styles.actions}>
                        <button
                            className={styles.favorite}
                            aria-pressed={favorite}
                            aria-label={favorite ? "Удалить из избранного" : "Добавить в избранное"}
                            disabled={favorites.isDisabled(build.id)}
                            onClick={() => favorites.toggleFavorite(build.id)}
                        >
                            <i className={favorite ? "fas fa-heart" : "far fa-heart"} aria-hidden="true" />
                        </button>
                        <button onClick={() => setOpenedBuild(build)}>Открыть</button>
                    </div>
                </td>
            </tr>
        );
    };

    return (
        <>
            {favorites.loadFailed && (
                <p>
                    Не удалось загрузить избранное.{" "}
                    <button onClick={favorites.retry}>Повторить</button>
                </p>
            )}
            <DataTable
                filters={filters}
                rows={rows}
                isLoading={isLoading}
                error={error}
                pagination={pagination}
                onRefresh={refreshCurrentPage}
                columns={columns}
                renderRow={renderRow}
            />
            {selectedBuild && (
                <BuildDetailsModal
                    key={selectedBuild.id}
                    build={selectedBuild}
                    side={side}
                    onClose={() => setOpenedBuild(null)}
                    onRatingChange={refreshCurrentPage}
                    refreshError={error}
                />
            )}
        </>
    );
}

export default BuildTable;
