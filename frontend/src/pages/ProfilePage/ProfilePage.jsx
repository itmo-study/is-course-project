import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./ProfilePage.module.css";
import React, {useEffect, useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {crudReadMany} from "../../shared/api/crud.js";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useAuth} from "../../shared/session/AuthContext.js";
import CollapseToggle from "../../shared/ui/CollapseToggle/CollapseToggle.jsx";
import BuildTagList from "../../features/builds/components/BuildTagList/BuildTagList.jsx";
import Modal from "../../shared/ui/Modal/Modal.jsx";
import ProfileCard from "../../features/profile/components/ProfileCard/ProfileCard.jsx";
import BuildCard from "../../features/builds/components/BuildCard/BuildCard.jsx";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";

function ProfilePage({ pageTitle }) {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    const { addNotification } = useNotification();

    useEffect(() => {
        document.title = pageTitle;
    })

    const [isFavoritesCollapsed, setIsFavoritesCollapsed] = useState(true);
    const [favoriteCharacterRole, setFavoriteCharacterRole] = useState("killer");
    // ------
    const { favoriteKillerBuildIds, favoriteSurvivorBuildIds, setFavoriteKillerBuildIds, setFavoriteSurvivorBuildIds, setAreFavoriteBuildsLoaded } = useData();

    const [reloadKillerBuildTable, setReloadKillerBuildTable] = useState(false);
    const [reloadSurvivorBuildTable, setReloadSurvivorBuildTable] = useState(false);

    const { hasRole, username } = useAuth();
    // ------
    const [isMatchHistoryCollapsed, setIsMatchHistoryCollapsed] = useState(true);
    const [matchCharacterRole, setMatchCharacterRole] = useState("killer");
    // ------
    const [reloadKillerMatchTable, setReloadKillerMatchTable] = useState(false);
    const [reloadSurvivorMatchTable, setReloadSurvivorMatchTable] = useState(false);
    // ------
    const [isBuildDetailsOpen, setIsBuildDetailsOpen] = useState(false);
    const [selectedBuild, setSelectedBuild] = useState(null);
    const [buildTags, setBuildTags] = useState(null);
    const [tagInput, setTagInput] = useState("");
    const [buildDetailsRefreshToggle, setBuildDetailsRefreshToggle] = useState(true);

    const [userBuildRating, setUserBuildRating] = useState(null);

    const handleBuildRowClick = (item) => {
        setSelectedBuild(item);
        setIsBuildDetailsOpen(true);
    }
    // ------
    const [userSurvivorMatchStats, setUserSurvivorMatchStats] = useState(null);
    const [userKillerMatchStats, setUserKillerMatchStats] = useState(null);

    useEffect(() => {
        if (selectedBuild === null) return;
        const fetchData = async () => {
            await fetch(`${BASE_URL}/tag/build/${favoriteCharacterRole}?build=${selectedBuild.id}`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                }
            })
                .then((res) => res.json())
                .then((result) => {
                    setBuildTags(result.data);
                })
                .catch((err) => {
                    console.error(err)
                })
        }
        fetchData();

        const fetchUserBuildRating = async () => {
            await fetch(`${BASE_URL}/build/${favoriteCharacterRole}/rating?build=${selectedBuild.id}`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                }
            })
                .then((res) => res.json())
                .then((result) => {
                    setUserBuildRating(result.data);
                })
                .catch((err) => {
                    console.error(err)
                })
        }
        fetchUserBuildRating();
    }, [selectedBuild, buildDetailsRefreshToggle]);

    useEffect(() => {
        const fetchUserKillerMatchStats = async () => {
            await fetch(`${BASE_URL}/match-stats/killer/user-match`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                }
            })
                .then((res) => res.json())
                .then((result) => {
                    setUserKillerMatchStats(result.data);
                })
                .catch((err) => {
                    console.error(err)
                })
        }

        const fetchUserSurvivorMatchStats = async () => {
            await fetch(`${BASE_URL}/match-stats/survivor/user-match`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                }
            })
                .then((res) => res.json())
                .then((result) => {
                    setUserSurvivorMatchStats(result.data);
                })
                .catch((err) => {
                    console.error(err)
                })
        }

        fetchUserKillerMatchStats();
        fetchUserSurvivorMatchStats()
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
                    <div className={styles.switch_container}>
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
                    TODO: удалять из таблицы после удаления из избранного, сделать стили.
                    TODO: таблица отличается только урлами от родительской
                */}
                {!isFavoritesCollapsed && (
                    <div className={styles.container + " " + styles.centerer + " " + styles.table_special}>
                        <DataTable
                            header="Избранные сборки"
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/favorites/build/${favoriteCharacterRole}`}
                            tableReloadParentState={favoriteCharacterRole === "survivor" ? reloadSurvivorBuildTable : reloadKillerBuildTable}
                            setTableReloadParentState={favoriteCharacterRole === "survivor" ? setReloadSurvivorBuildTable : setReloadKillerBuildTable}
                            columns={["id", "perk 1", "perk 2", "perk 3", "perk 4", "rating", "usageCount", "approvedByAdmin", "favorite"]}
                            renderRow={(item, rowIndex) => {
                                let columns = ["id", "perk 1", "perk 2", "perk 3", "perk 4", "rating", "usageCount", "approvedByAdmin", "favorite"];

                                return (
                                    <tr
                                        onClick={() => {
                                            handleBuildRowClick(item);
                                        }}
                                        key={item.id || rowIndex}
                                    >
                                        {columns.map((col, colIndex) => {
                                            if (col.startsWith("perk")) {
                                                const perkIndex = parseInt(col.split(" ")[1]) - 1; // "perk 1" -> 0
                                                const perk = item.perks[perkIndex];
                                                return <td key={colIndex}>{perk ? perk.name : "N/A"}</td>;
                                            } else if (col === "rating") {
                                                return (
                                                    <td key={colIndex}>
                                                        {item.rating + "*"}
                                                    </td>
                                                );
                                            } else if (col === "approvedByAdmin") {
                                                return (
                                                    <td
                                                        onClick={(e) => {
                                                            if (hasRole("ROLE_ADMIN")) e.stopPropagation();
                                                        }}
                                                        key={colIndex}
                                                    >
                                                        {
                                                            hasRole("ROLE_ADMIN") && (
                                                                <input type="checkbox" checked={item.approvedByAdmin}
                                                                       onChange={async () => {
                                                                           const response = await fetch(
                                                                               `${BASE_URL}/build/${favoriteCharacterRole}/${item.id}/approve?approved=${!item.approvedByAdmin}`,
                                                                               {
                                                                                   method: "PUT",
                                                                                   headers: {
                                                                                       'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                   }
                                                                               }
                                                                           );
                                                                           /*const result = await response.json();
                                                                           if (result.status === "SUCCESS") {
                                                                               // оптимистичное обновление можно сделать
                                                                           }*/
                                                                           setReloadSurvivorBuildTable(prev => !prev);
                                                                       }}/>
                                                            )
                                                        }
                                                        {
                                                            !hasRole("ROLE_ADMIN") && (
                                                                <b>
                                                                    <span style={{
                                                                        color: item.approvedByAdmin ? "green" : "red"
                                                                    }}>{"" + item.approvedByAdmin}</span>
                                                                </b>
                                                            )
                                                        }

                                                    </td>
                                                )
                                            } else if (col.startsWith("favorite")) {
                                                return (
                                                    <td
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                        }}
                                                        key={colIndex}
                                                    >
                                                        <button
                                                            className={(favoriteCharacterRole === "survivor" ? favoriteSurvivorBuildIds : favoriteKillerBuildIds)?.includes(Number(item.id)) ? styles.inFavorite : styles.notInFavorite}
                                                            onClick={async () => {
                                                                const isAboutToAdd = !(favoriteCharacterRole === "survivor" ? favoriteSurvivorBuildIds : favoriteKillerBuildIds)?.includes(Number(item.id));
                                                                try {
                                                                    if (isAboutToAdd) {
                                                                        const response = await fetch(
                                                                            `${BASE_URL}/favorites/build/${favoriteCharacterRole}/${item.id}`,
                                                                            {
                                                                                method: "POST",
                                                                                headers: {
                                                                                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                }
                                                                            }
                                                                        );
                                                                        const result = await response.json();
                                                                        if (result.status === "SUCCESS") {
                                                                            (favoriteCharacterRole === "survivor" ? setFavoriteSurvivorBuildIds : setFavoriteKillerBuildIds)(prev => [...prev, Number(item.id)]);
                                                                        }
                                                                    } else {
                                                                        const response = await fetch(
                                                                            `${BASE_URL}/favorites/build/${favoriteCharacterRole}/${item.id}`,
                                                                            {
                                                                                method: "DELETE",
                                                                                headers: {
                                                                                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                }
                                                                            }
                                                                        );
                                                                        const result = await response.json();
                                                                        if (result.status === "SUCCESS") {
                                                                            (favoriteCharacterRole === "survivor" ? setFavoriteSurvivorBuildIds : setFavoriteKillerBuildIds)(prev => prev.filter(id => id !== Number(item.id)));
                                                                        }
                                                                    }
                                                                } catch (error) {
                                                                    console.error("Ошибка:", error);
                                                                    setAreFavoriteBuildsLoaded(false); // рефетч при ошибке
                                                                }
                                                            }}
                                                        >{(favoriteCharacterRole === "survivor" ? favoriteSurvivorBuildIds : favoriteKillerBuildIds)?.includes(item.id) ?
                                                            <i className="fas fa-heart"></i> :
                                                            <i className="far fa-heart"></i>}
                                                        </button>
                                                    </td>
                                                );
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

                <div className={styles.container + " " + styles.centerer}>
                    <div className={styles.switch_container}>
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
                    <div className={styles.container + " " + styles.centerer + " " + styles.table_special}>
                        <DataTable
                            header="Добавленные матчи"
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/match/${matchCharacterRole}`}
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

                <Modal
                    isOpen={isBuildDetailsOpen}
                    setIsOpen={setIsBuildDetailsOpen}
                >
                    {
                        selectedBuild && (
                            <BuildCard
                                build={selectedBuild}
                                characterRole={favoriteCharacterRole}
                            />
                        )
                    }

                    <h2>Комментарии</h2>

                    {
                        // TODO: оптимистичное обновление для тегов можно сделать
                        buildTags && (
                            <BuildTagList
                                buildTags={buildTags}
                                onTagClick={(tag) => {
                                    fetch(`${BASE_URL}/tag/build/${favoriteCharacterRole}`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                        },
                                        body: JSON.stringify({build: {id: selectedBuild.id}, tag: tag}),
                                    })
                                        .then((res) => res.json())
                                        .then((result) => {
                                            if (result.status !== "SUCCESS") {
                                                throw new Error(result.details);
                                            }
                                            setBuildDetailsRefreshToggle(prev => !prev);
                                        })
                                        .catch((error) => {
                                            addNotification(error.message, "error");
                                            console.error(error);
                                        })
                                }}
                            />
                        )
                    }
                    {/* глюк с этой строчкой ниже при повторном клике */}
                    {
                        !buildTags && <p>Данные отсутствуют!</p>
                    }
                    {
                        buildTags !== null && buildTags.length === 0 && <p>Комментарии отсутствуют!</p>
                    }
                    {
                        buildTags && (
                            <>
                                <select
                                    value={userBuildRating?.rating || 0}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                    }}
                                    onChange={async (e) => {
                                        const newRating = e.target.value;
                                        try {
                                            const response = await fetch(
                                                `${BASE_URL}/build/${favoriteCharacterRole}/${selectedBuild.id}/rating?rating=${newRating}`,
                                                {
                                                    method: "PATCH",
                                                    // headers: { "Content-Type": "application/json" },
                                                    // body: JSON.stringify({ rating: newRating })
                                                    headers: {
                                                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                    }
                                                }
                                            );
                                            const result = await response.json();
                                            if (result.status === "SUCCESS") {
                                                (favoriteCharacterRole === "survivor" ? setReloadSurvivorBuildTable : setReloadKillerBuildTable)(prev => !prev);
                                            }
                                        } catch (error) {
                                            console.error("Ошибка при обновлении рейтинга:", error);
                                        } finally {
                                            setBuildDetailsRefreshToggle(prev => !prev);
                                        }
                                    }}
                                >
                                    <option disabled value={0}>0</option>
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                        <option key={num} value={num}>{num}</option>
                                    ))}
                                </select>
                                <input type="text" placeholder="от 3 до 10 символов" onChange={(e) => {
                                    setTagInput(e.target.value);
                                }}/>
                                <button onClick={() => {
                                    fetch(`${BASE_URL}/tag/build/${favoriteCharacterRole}`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                        },
                                        body: JSON.stringify({build: {id: selectedBuild.id}, tag: tagInput}),
                                    })
                                        .then((res) => res.json())
                                        .then((result) => {
                                            if (result.status !== "SUCCESS") {
                                                throw new Error(result.details);
                                            }
                                            setBuildDetailsRefreshToggle(prev => !prev);
                                        })
                                        .catch((error) => {
                                            addNotification(error.message, "error");
                                            console.error(error);
                                        })
                                }}>Отправить
                                </button>
                                <br/>
                            </>
                        )
                    }

                    <button onClick={() => setIsBuildDetailsOpen(false)}>Закрыть</button>
                </Modal>

            </div>
        </>

    )
}

export default ProfilePage;
