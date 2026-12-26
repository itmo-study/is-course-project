import {useState} from "react";
import {useTableData} from "../../../../shared/hooks/useTableData.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import {useAuth} from "../../../../shared/session/AuthContext.js";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";
import {buildsPath, favoriteBuildsPath, setBuildApproval} from "../../api/buildApi.js";
import {useFavoriteBuilds} from "../../hooks/useFavoriteBuilds.js";
import BuildDetailsModal from "../BuildDetailsModal/BuildDetailsModal.jsx";
import styles from "./BuildTable.module.css";

const perkColumns = ["perk 1", "perk 2", "perk 3", "perk 4"];
const columns = ["id", ...perkColumns, "rating", "usageCount", "approvedByAdmin", "favorite", "actions"];
const columnLabels = {
    id: "ID",
    "perk 1": "Перк 1",
    "perk 2": "Перк 2",
    "perk 3": "Перк 3",
    "perk 4": "Перк 4",
    rating: "Рейтинг",
    usageCount: "Популярность",
    approvedByAdmin: "Одобрено",
    favorite: "Избранное",
    actions: "Действия"
};

function BuildTable({ side, favoritesOnly = false }) {
    const { hasRole } = useAuth();
    const { addNotification } = useNotification();
    const isAdmin = hasRole("ROLE_ADMIN");
    const tablePath = favoritesOnly ? favoriteBuildsPath(side) : buildsPath(side);

    const {rows, isLoading, error, pagination, refresh} = useTableData(tablePath);
    const [selectedBuildId, setSelectedBuildId] = useState(null);
    const selectedBuild = rows.find(build => build.id === selectedBuildId);
    const [isApproving, setIsApproving] = useState(false);
    const favorites = useFavoriteBuilds(side, favoritesOnly, refresh);

    const changeApproval = async (id, approved) => {
        setIsApproving(true);
        try {
            await setBuildApproval(side, id, approved);
            refresh();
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
                <td>{build.id}</td>
                {/* "perk 1" -> 0 */}
                {perkColumns.map((column, index) => (
                    <td key={column}>{build.perks[index]?.name ?? "N/A"}</td>
                ))}
                <td>{build.rating}*</td>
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
                    ) : (
                        <b style={{color: build.approvedByAdmin ? "green" : "red"}}>
                            {build.approvedByAdmin ? "Да" : "Нет"}
                        </b>
                    )}
                </td>
                <td>
                    <button
                        className={favorite ? styles.inFavorite : styles.notInFavorite}
                        aria-label={favorite ? "Удалить из избранного" : "Добавить в избранное"}
                        disabled={favorites.disabled}
                        onClick={() => favorites.toggleFavorite(build.id)}
                    >
                        <i className={favorite ? "fas fa-heart" : "far fa-heart"}/>
                    </button>
                </td>
                <td>
                    <button onClick={() => setSelectedBuildId(build.id)}>Открыть</button>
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
                header={favoritesOnly ? "Избранные сборки" : null}
                rows={rows}
                isLoading={isLoading}
                error={error}
                pagination={pagination}
                onRefresh={refresh}
                columns={columns}
                columnLabels={columnLabels}
                renderRow={renderRow}
            />
            {selectedBuild && (
                <BuildDetailsModal
                    build={selectedBuild}
                    side={side}
                    onClose={() => setSelectedBuildId(null)}
                    onRatingChange={refresh}
                />
            )}
        </>
    );
}

export default BuildTable;
