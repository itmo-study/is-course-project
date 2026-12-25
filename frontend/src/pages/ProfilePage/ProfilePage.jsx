import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./ProfilePage.module.css";
import React, {useEffect, useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {httpClient} from "../../shared/api/httpClient.js";
import {fetchCollection} from "../../shared/api/collectionApi.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useAuth} from "../../shared/session/AuthContext.js";
import CollapseToggle from "../../shared/ui/CollapseToggle/CollapseToggle.jsx";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";

function ProfilePage({ pageTitle }) {
    useEffect(() => {
        document.title = pageTitle;
    })

    const [isFavoritesCollapsed, setIsFavoritesCollapsed] = useState(true);
    const [favoriteCharacterRole, setFavoriteCharacterRole] = useState("killer");
    // ------
    const { hasRole, username } = useAuth();
    // ------
    const [isMatchHistoryCollapsed, setIsMatchHistoryCollapsed] = useState(true);
    const [matchCharacterRole, setMatchCharacterRole] = useState("killer");
    // ------
    const [reloadKillerMatchTable, setReloadKillerMatchTable] = useState(false);
    const [reloadSurvivorMatchTable, setReloadSurvivorMatchTable] = useState(false);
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
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                <div className={styles.container + " " + styles.centerer}>
                    {/*<ProfileCard />*/}
                    {username && (
                        <>
                            <p>
                                Пользователь: <b>{username}</b><br/>
                                Статус: <b>{hasRole("ROLE_ADMIN") ? "Администратор" : "Пользователь"}</b><br/>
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
                <div className={styles.container + " " + styles.centerer}>
                    <div className={styles.switchContainer}>
                        <CollapseToggle
                            isOpen={isFavoritesCollapsed}
                            onToggle={() => setIsFavoritesCollapsed(!isFavoritesCollapsed)}
                        />
                        <ToggleSwitch
                            options={[
                                {label: "Killer", value: "killer"},
                                {label: "Survivor", value: "survivor"}
                            ]}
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
                    <div className={styles.container + " " + styles.centerer + " " + styles.tableSpecial}>
                        <BuildTable key={favoriteCharacterRole} side={favoriteCharacterRole} favoritesOnly/>
                    </div>
                )}

                <div className={styles.container + " " + styles.centerer}>
                    <div className={styles.switchContainer}>
                        <CollapseToggle
                            isOpen={isMatchHistoryCollapsed}
                            onToggle={() => setIsMatchHistoryCollapsed(!isMatchHistoryCollapsed)}
                        />
                        <ToggleSwitch
                            options={[
                                {label: "Killer", value: "killer"},
                                {label: "Survivor", value: "survivor"}
                            ]}
                            selected={matchCharacterRole}
                            onChange={setMatchCharacterRole}
                        />
                    </div>
                </div>

                {!isMatchHistoryCollapsed && (
                    <div className={styles.container + " " + styles.centerer + " " + styles.tableSpecial}>
                        <DataTable
                            header="Добавленные матчи"
                            fetchData={fetchCollection}
                            path={`/match/${matchCharacterRole}`}
                            tableReloadParentState={matchCharacterRole === "survivor" ? reloadSurvivorMatchTable : reloadKillerMatchTable}
                            setTableReloadParentState={matchCharacterRole === "survivor" ? setReloadSurvivorMatchTable : setReloadKillerMatchTable}
                            columns={["id", "perk 1", "perk 2", "perk 3", "perk 4", "won", "createdAt"]}

                            renderRow={(item, rowIndex) => {
                                let columns= ["id", "perk 1", "perk 2", "perk 3", "perk 4", "won", "createdAt"];

                                return (
                                    <tr
                                        key={item.id || rowIndex}
                                    >
                                        {columns.map((col, colIndex) => {
                                            if (col.startsWith("perk")) {
                                                const perkIndex = parseInt(col.split(" ")[1]) - 1; // "perk 1" -> 0
                                                const perk = item.build.perks[perkIndex];
                                                return <td key={colIndex}>{perk ? perk.name : "N/A"}</td>;
                                            } else {
                                                return <td key={colIndex}>{"" + item[col]}</td>;
                                            }
                                        })}
                                    </tr>
                                )
                            }}
                        ></DataTable>
                    </div>
                )}
            </div>
        </>

    )
}

export default ProfilePage;
