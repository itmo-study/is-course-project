import styles from "./ProfilePage.module.css";
import React, {useEffect, useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {httpClient} from "../../shared/api/httpClient.js";
import {useTableData} from "../../shared/hooks/useTableData.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import {useAuth} from "../../shared/session/AuthContext.js";
import CollapseToggle from "../../shared/ui/CollapseToggle/CollapseToggle.jsx";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";
import {getPerkLabel, perkColumnLabels} from "../../features/perks/perkSlots.js";
import {formatDateTime} from "../../shared/formatDateTime.js";

const columnLabels = {
    id: "№",
    ...perkColumnLabels,
    won: "Результат",
    createdAt: "Дата матча"
};
const columns = Object.keys(columnLabels);

function ProfilePage() {
    const [isFavoritesCollapsed, setIsFavoritesCollapsed] = useState(true);
    const [favoriteCharacterRole, setFavoriteCharacterRole] = useState("killer");
    // ------
    const { hasRole, username } = useAuth();
    // ------
    const [isMatchHistoryCollapsed, setIsMatchHistoryCollapsed] = useState(true);
    const [matchCharacterRole, setMatchCharacterRole] = useState("killer");
    // ------
    const history = useTableData(isMatchHistoryCollapsed ? null : `/match/${matchCharacterRole}`);
    // ------
    const [userSurvivorMatchStats, setUserSurvivorMatchStats] = useState(null);
    const [userKillerMatchStats, setUserKillerMatchStats] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        const loadStats = async (side, setStats) => {
            try {
                const stats = await httpClient.get(`/match-stats/${side}/user-match`, { signal });
                if (!signal.aborted) setStats(stats);
            } catch (error) {
                if (!signal.aborted) console.error(error);
            }
        };

        loadStats("killer", setUserKillerMatchStats);
        loadStats("survivor", setUserSurvivorMatchStats);
        return () => controller.abort();
    }, []);

    return (
        <div className={styles.wrapper}>
            <div className={`panel ${styles.summary}`}>
                {/*<ProfileCard />*/}
                {username && (
                    <>
                        <p>
                            Пользователь: <b>{username}</b><br/>
                            Роль: <b>{hasRole("ROLE_ADMIN") ? "Администратор" : "Пользователь"}</b><br/>
                        </p>
                    </>
                )}
                {userKillerMatchStats && (
                    <>
                        <p>
                            Сыграно матчей за убийц: <b>{userKillerMatchStats.totalMatches}</b><br/>
                            Выиграно: <b>{userKillerMatchStats.wins}</b><br/>
                            Проиграно: <b>{userKillerMatchStats.losses}</b><br/>
                        </p>
                    </>
                )}
                {userSurvivorMatchStats && (
                    <>
                        <p>
                            Сыграно матчей за выживших: <b>{userSurvivorMatchStats.totalMatches}</b><br/>
                            Выиграно: <b>{userSurvivorMatchStats.wins}</b><br/>
                            Проиграно: <b>{userSurvivorMatchStats.losses}</b><br/>
                        </p>
                    </>
                )}
            </div>
            <div className={`panel ${styles.summary}`}>
                <h2>Избранное</h2>
                <div className={styles.switchContainer}>
                    <CollapseToggle
                        isOpen={isFavoritesCollapsed}
                        onToggle={() => setIsFavoritesCollapsed(!isFavoritesCollapsed)}
                    />
                    <ToggleSwitch
                        options={sideOptions}
                        selected={favoriteCharacterRole}
                        onChange={setFavoriteCharacterRole}
                    />
                </div>
            </div>

            {/*
                BuildTable обновляет таблицу после удаления из избранного и задаёт стили кнопок.
                Таблица отличается от каталога адресом запроса и показывает только избранное.
            */}
            {!isFavoritesCollapsed && (
                <div className="panel">
                    <BuildTable key={favoriteCharacterRole} side={favoriteCharacterRole} favoritesOnly/>
                </div>
            )}

            <div className={`panel ${styles.summary}`}>
                <h2>История матчей</h2>
                <div className={styles.switchContainer}>
                    <CollapseToggle
                        isOpen={isMatchHistoryCollapsed}
                        onToggle={() => setIsMatchHistoryCollapsed(!isMatchHistoryCollapsed)}
                    />
                    <ToggleSwitch
                        options={sideOptions}
                        selected={matchCharacterRole}
                        onChange={setMatchCharacterRole}
                    />
                </div>
            </div>

            {!isMatchHistoryCollapsed && (
                <div className="panel">
                    <DataTable
                        rows={history.rows}
                        isLoading={history.isLoading}
                        error={history.error}
                        pagination={history.pagination}
                        onRefresh={history.refreshCurrentPage}
                        columns={columns}
                        columnLabels={columnLabels}

                        renderRow={(item, rowIndex) => {
                            return (
                                <tr
                                    key={item.id || rowIndex}
                                >
                                    {columns.map((col, colIndex) => {
                                        if (col.startsWith("perk")) {
                                            const perkIndex = parseInt(col.split(" ")[1]) - 1; // "perk 1" -> 0
                                            const perk = item.build?.perks[perkIndex];
                                            return <td key={colIndex}>{getPerkLabel(perk)}</td>;
                                        } else if (col === "won") {
                                            return <td key={colIndex}>{item.won ? "Победа" : "Поражение"}</td>;
                                        } else {
                                            return <td key={colIndex}>{col === "id" ? item.id : formatDateTime(item[col])}</td>;
                                        }
                                    })}
                                </tr>
                            )
                        }}
                    ></DataTable>
                </div>
            )}
        </div>

    )
}

export default ProfilePage;
