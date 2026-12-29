import {useState} from "react";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import {getPerkLabel, perkColumnLabels} from "../../features/perks/perkSlots.js";
import {formatDateTime} from "../../shared/formatDateTime.js";
import {useTableData} from "../../shared/hooks/useTableData.js";
import {useAuth} from "../../shared/session/AuthContext.js";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import Tabs from "../../shared/ui/Tabs/Tabs.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import styles from "./ProfilePage.module.css";

const tabs = [
    {value: "favorites", label: "Избранное"},
    {value: "history", label: "История матчей"}
];
const perkColumns = Object.values(perkColumnLabels);
const columns = ["Дата матча", "Результат", ...perkColumns];

function MatchHistory({side, filters}) {
    const history = useTableData(`/match/${side}`);
    // ------
    return (
        <DataTable
            filters={filters}
            rows={history.rows}
            isLoading={history.isLoading}
            error={history.error}
            pagination={history.pagination}
            onRefresh={history.refreshCurrentPage}
            columns={columns}
            renderRow={match => (
                <tr key={match.id}>
                    <td>{formatDateTime(match.createdAt)}</td>
                    <td>{match.won ? "Победа" : "Поражение"}</td>
                    {/* "perk 1" -> 0 */}
                    {perkColumns.map((column, index) => (
                        <td key={column}>{getPerkLabel(match.build?.perks?.[index], "—")}</td>
                    ))}
                </tr>
            )}
        />
    );
}

function ProfilePage() {
    const {hasRole, username} = useAuth();
    // ------
    const [tab, setTab] = useState("favorites");
    const [side, setSide] = useState("killer");
    // ------
    const filters = <ToggleSwitch options={sideOptions} selected={side} onChange={setSide} />;
    // ------
    return (
        <>
            <div className={styles.header}>
                <h1>{username}</h1>
                <span>{hasRole("ROLE_ADMIN") ? "Администратор" : "Пользователь"}</span>
            </div>
            <Tabs options={tabs} selected={tab} onChange={setTab} />

            {tab === "favorites" ? (
                <BuildTable key={side} side={side} filters={filters} favoritesOnly />
            ) : (
                <MatchHistory key={side} side={side} filters={filters} />
            )}
        </>
    );
}

export default ProfilePage;
