import {useState} from "react";
import {crudReadMany} from "../../../../shared/api/crud.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import {useAuth} from "../../../../shared/session/AuthContext.js";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";
import {useData} from "../../../catalog/context/DataProvider.jsx";
import {setBuildApproval} from "../../api/buildApi.js";
import {useFavoriteBuilds} from "../../hooks/useFavoriteBuilds.js";
import BuildDetailsModal from "../BuildDetailsModal/BuildDetailsModal.jsx";
import styles from "./BuildTable.module.css";

const perkColumns = ["perk 1", "perk 2", "perk 3", "perk 4"];
const columns = ["id", ...perkColumns, "rating", "usageCount", "approvedByAdmin", "favorite"];

function BuildTable({ side, favoritesOnly = false }) {
    const { BASE_URL } = useData();
    const { hasRole } = useAuth();
    const { addNotification } = useNotification();
    const isAdmin = hasRole("ROLE_ADMIN");
    const buildsUrl = `${BASE_URL}/build/${side}`;
    const favoritesUrl = `${BASE_URL}/favorites/build/${side}`;

    const [selectedBuild, setSelectedBuild] = useState(null);
    const [reload, setReload] = useState(false);
    const [isApproving, setIsApproving] = useState(false);
    const reloadTable = () => setReload(prev => !prev);
    const favorites = useFavoriteBuilds(favoritesUrl, favoritesOnly, reloadTable);

    const changeApproval = async (id, approved) => {
        setIsApproving(true);
        try {
            await setBuildApproval(buildsUrl, id, approved);
            reloadTable();
        } catch (error) {
            addNotification(error.message, "error");
        } finally {
            setIsApproving(false);
        }
    };

    const renderRow = (build) => {
        const favorite = favorites.isFavorite(build.id);
        return (
            <tr key={build.id} onClick={() => setSelectedBuild(build)}>
                <td>{build.id}</td>
                {/* "perk 1" -> 0 */}
                {perkColumns.map((column, index) => (
                    <td key={column}>{build.perks[index]?.name ?? "N/A"}</td>
                ))}
                <td>{build.rating}*</td>
                <td>{build.usageCount}</td>
                <td onClick={isAdmin ? event => event.stopPropagation() : undefined}>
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
                            {String(build.approvedByAdmin)}
                        </b>
                    )}
                </td>
                <td onClick={event => event.stopPropagation()}>
                    <button
                        className={favorite ? styles.inFavorite : styles.notInFavorite}
                        aria-label={favorite ? "Удалить из избранного" : "Добавить в избранное"}
                        disabled={favorites.disabled}
                        onClick={() => favorites.toggleFavorite(build.id)}
                    >
                        <i className={favorite ? "fas fa-heart" : "far fa-heart"}/>
                    </button>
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
                fetchData={crudReadMany}
                baseUrl={favoritesOnly ? favoritesUrl : buildsUrl}
                tableReloadParentState={reload}
                setTableReloadParentState={setReload}
                columns={columns}
                renderRow={renderRow}
            />
            {selectedBuild && (
                <BuildDetailsModal
                    build={selectedBuild}
                    side={side}
                    onClose={() => setSelectedBuild(null)}
                    onRatingChange={reloadTable}
                />
            )}
        </>
    );
}

export default BuildTable;
