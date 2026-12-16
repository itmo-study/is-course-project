import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CatalogPage.module.css";
import React, {useEffect, useState} from "react";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {crudCreate, crudDelete, crudReadMany} from "../../shared/api/crud.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useAuth} from "../../shared/session/AuthContext.js";
import Modal from "../../shared/ui/Modal/Modal.jsx";
import BuildTagList from "../../features/builds/components/BuildTagList/BuildTagList.jsx";
import BuildCard from "../../features/builds/components/BuildCard/BuildCard.jsx";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";

function CatalogPage({ pageTitle }) {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    useEffect(() => {
        document.title = pageTitle;
    })

    const { hasRole } = useAuth();
    const { addNotification } = useNotification();

    const [characterRole, setCharacterRole] = useState("killer");
    const [catalogType, setCatalogType] = useState("build");

    const {killerPerks, survivorPerks} = useData();
    const { favoriteKillerBuildIds, favoriteSurvivorBuildIds, setFavoriteKillerBuildIds, setFavoriteSurvivorBuildIds, setAreFavoriteBuildsLoaded } = useData();

    const [reloadKillerPerksTable, setReloadKillerPerksTable] = useState(false);
    const [reloadSurvivorPerksTable, setReloadSurvivorPerksTable] = useState(false);

    const [reloadKillerBuildTable, setReloadKillerBuildTable] = useState(false);
    const [reloadSurvivorBuildTable, setReloadSurvivorBuildTable] = useState(false);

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

    useEffect(() => {
        if (selectedBuild === null) return;
        const fetchData = async () => {
            await fetch(`${BASE_URL}/tag/build/${characterRole}?build=${selectedBuild.id}`, {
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
            await fetch(`${BASE_URL}/build/${characterRole}/rating?build=${selectedBuild.id}`, {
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

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>

                <div className={styles.container + " " + styles.centerer}>
                    <ToggleSwitch
                        options={[
                            {label: "Killer", value: "killer"},
                            {label: "Survivor", value: "survivor"}
                        ]}
                        selected={characterRole}
                        onChange={setCharacterRole}
                    />

                    <ToggleSwitch
                        options={[
                            {label: "Build", value: "build"},
                            {label: "Perk", value: "perk"}
                        ]}
                        selected={catalogType}
                        onChange={setCatalogType}
                    />
                </div>

                {characterRole === "killer" && catalogType === "perk" && (
                    <>
                        {/* killer perk table */}
                        <DataTable
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/perk/killer`}
                            tableReloadParentState={reloadKillerPerksTable}
                            setTableReloadParentState={setReloadKillerPerksTable}
                            columns={["id", "name", "description", "killerId"]}
                        ></DataTable>
                    </>
                )}

                {characterRole === "survivor" && catalogType === "perk" && (
                    <>
                        {/* survivor perk table */}
                        <DataTable
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/perk/survivor`}
                            tableReloadParentState={reloadSurvivorPerksTable}
                            setTableReloadParentState={setReloadSurvivorPerksTable}
                            columns={["id", "name", "description", "survivorId"]}
                        ></DataTable>
                    </>
                )}

                {characterRole === "killer" && catalogType === "build" && (
                    <>
                        {/* killer build table */}
                        <DataTable
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/build/killer`}
                            tableReloadParentState={reloadKillerBuildTable}
                            setTableReloadParentState={setReloadKillerBuildTable}
                            columns={["id", "perk 1", "perk 2", "perk 3", "perk 4", "rating", "usageCount", "approvedByAdmin", "favorite"]}

                            renderRow={(item, rowIndex) => {
                                let columns= ["id", "perk 1", "perk 2", "perk 3", "perk 4", "rating", "usageCount", "approvedByAdmin", "favorite"];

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
                                                )} else if (col === "approvedByAdmin") {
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
                                                                           onChange={async (e) => {
                                                                               e.stopPropagation();
                                                                               const response = await fetch(
                                                                                   `${BASE_URL}/build/killer/${item.id}/approve?approved=${!item.approvedByAdmin}`,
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
                                                                               setReloadKillerBuildTable(prev => !prev);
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
                                                            className={favoriteKillerBuildIds?.includes(Number(item.id)) ? styles.inFavorite : styles.notInFavorite}
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                const isAboutToAdd = !favoriteKillerBuildIds?.includes(Number(item.id));
                                                                try {
                                                                    if (isAboutToAdd) {
                                                                        const response = await fetch(
                                                                                `${BASE_URL}/favorites/build/killer/${item.id}`,
                                                                                {
                                                                                    method: "POST",
                                                                                    headers: {
                                                                                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                    }
                                                                                }
                                                                            );
                                                                            const result = await response.json();
                                                                            if (result.status === "SUCCESS") {
                                                                                setFavoriteKillerBuildIds(prev => [...prev, Number(item.id)]);
                                                                            }
                                                                        } else {
                                                                            const response = await fetch(
                                                                                `${BASE_URL}/favorites/build/killer/${item.id}`,
                                                                                {
                                                                                    method: "DELETE",
                                                                                    headers: {
                                                                                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                    }
                                                                                }
                                                                            );
                                                                            const result = await response.json();
                                                                            if (result.status === "SUCCESS") {
                                                                                setFavoriteKillerBuildIds(prev => prev.filter(id => id !== Number(item.id)));
                                                                            }
                                                                        }
                                                                    } catch (error) {
                                                                        console.error("Ошибка:", error);
                                                                        setAreFavoriteBuildsLoaded(false); // рефетч в глобальном компоненте при ошибке
                                                                    }
                                                                }}
                                                            >{favoriteKillerBuildIds?.includes(item.id) ? <i className="fas fa-heart"></i> : <i className="far fa-heart"></i>}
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
                    </>
                )}

                {characterRole === "survivor" && catalogType === "build" && (
                    <>
                        {/* survivor build table */}
                        <DataTable
                            fetchData={crudReadMany}
                            baseUrl={`${BASE_URL}/build/survivor`}
                            tableReloadParentState={reloadSurvivorBuildTable}
                            setTableReloadParentState={setReloadSurvivorBuildTable}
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
                                                                       onChange={async (e) => {
                                                                           e.stopPropagation();
                                                                           const response = await fetch(
                                                                               `${BASE_URL}/build/survivor/${item.id}/approve?approved=${!item.approvedByAdmin}`,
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
                                                            className={favoriteSurvivorBuildIds?.includes(Number(item.id)) ? styles.inFavorite : styles.notInFavorite}
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                const isAboutToAdd = !favoriteSurvivorBuildIds?.includes(Number(item.id));
                                                                try {
                                                                    if (isAboutToAdd) {
                                                                        const response = await fetch(
                                                                            `${BASE_URL}/favorites/build/survivor/${item.id}`,
                                                                            {
                                                                                method: "POST",
                                                                                headers: {
                                                                                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                }
                                                                            }
                                                                        );
                                                                        const result = await response.json();
                                                                        if (result.status === "SUCCESS") {
                                                                            setFavoriteSurvivorBuildIds(prev => [...prev, Number(item.id)]);
                                                                        }
                                                                    } else {
                                                                        const response = await fetch(
                                                                            `${BASE_URL}/favorites/build/survivor/${item.id}`,
                                                                            {
                                                                                method: "DELETE",
                                                                                headers: {
                                                                                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                                                                }
                                                                            }
                                                                        );
                                                                        const result = await response.json();
                                                                        if (result.status === "SUCCESS") {
                                                                            setFavoriteSurvivorBuildIds(prev => prev.filter(id => id !== Number(item.id)));
                                                                        }
                                                                    }
                                                                } catch (error) {
                                                                    console.error("Ошибка:", error);
                                                                    setAreFavoriteBuildsLoaded(false); // рефетч при ошибке
                                                                }
                                                            }}
                                                        >{favoriteSurvivorBuildIds?.includes(item.id) ? <i className="fas fa-heart"></i> : <i className="far fa-heart"></i>}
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
                    </>
                )}


                <Modal
                    isOpen={isBuildDetailsOpen}
                    setIsOpen={setIsBuildDetailsOpen}
                >
                    {
                        selectedBuild && (
                            <BuildCard
                                build={selectedBuild}
                                characterRole={characterRole}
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
                                    fetch(`${BASE_URL}/tag/build/${characterRole}`, {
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
                                                `${BASE_URL}/build/${characterRole}/${selectedBuild.id}/rating?rating=${newRating}`,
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
                                                (characterRole === "survivor" ? setReloadSurvivorBuildTable : setReloadKillerBuildTable)(prev => !prev);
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
                                    fetch(`${BASE_URL}/tag/build/${characterRole}`, {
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

export default CatalogPage
