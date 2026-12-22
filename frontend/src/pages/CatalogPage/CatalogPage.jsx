import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CatalogPage.module.css";
import React, {useEffect, useState} from "react";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {crudReadMany} from "../../shared/api/crud.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useAuth} from "../../shared/session/AuthContext.js";
import BuildDetailsModal from "../../features/builds/components/BuildDetailsModal/BuildDetailsModal.jsx";

function CatalogPage({ pageTitle }) {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    useEffect(() => {
        document.title = pageTitle;
    })

    const { hasRole } = useAuth();

    const [characterRole, setCharacterRole] = useState("killer");
    const [catalogType, setCatalogType] = useState("build");

    const { favoriteKillerBuildIds, favoriteSurvivorBuildIds, setFavoriteKillerBuildIds, setFavoriteSurvivorBuildIds, setAreFavoriteBuildsLoaded } = useData();

    const [reloadPerksTable, setReloadPerksTable] = useState(false);

    const [reloadKillerBuildTable, setReloadKillerBuildTable] = useState(false);
    const [reloadSurvivorBuildTable, setReloadSurvivorBuildTable] = useState(false);

    const [selectedBuild, setSelectedBuild] = useState(null);

    const handleBuildRowClick = (item) => {
        setSelectedBuild(item);
    }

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

                {/* killer perk table / survivor perk table */}
                {catalogType === "perk" && (
                    <DataTable
                        key={characterRole}
                        fetchData={crudReadMany}
                        baseUrl={`${BASE_URL}/perk/${characterRole}`}
                        tableReloadParentState={reloadPerksTable}
                        setTableReloadParentState={setReloadPerksTable}
                        columns={["id", "name", "description", "characterId"]}
                    />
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

                {selectedBuild && (
                    <BuildDetailsModal
                        build={selectedBuild}
                        side={characterRole}
                        onClose={() => setSelectedBuild(null)}
                        onRatingChange={() => {
                            const reload = characterRole === "survivor"
                                ? setReloadSurvivorBuildTable
                                : setReloadKillerBuildTable;

                            reload(prev => !prev);
                        }}
                    />
                )}

            </div>
        </>
    )
}

export default CatalogPage
