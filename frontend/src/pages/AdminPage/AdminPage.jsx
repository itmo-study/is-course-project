import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./AdminPage.module.css";
import React, {useEffect, useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {crudReadMany} from "../../shared/api/crud.js";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";

function AdminPage({ pageTitle }) {

    const { BASE_URL } = useData();

    const [characterState, setCharacterState] = useState("killer");

    const [reloadKillerLogTable, setReloadKillerLogTable] = useState(false);
    const [reloadSurvivorLogTable, setReloadSurvivorLogTable] = useState(false);

    useEffect(() => {
        document.title = pageTitle;
    })

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>

                <ToggleSwitch
                    options={[
                        {label: "Killer", value: "killer"},
                        {label: "Survivor", value: "survivor"}
                    ]}
                    selected={characterState}
                    onChange={setCharacterState}
                />

                <div className={styles.container + " " + styles.centerer + " " + styles.table_special}>
                    <DataTable
                        header="Журнал изменений подтверждений"
                        fetchData={crudReadMany}
                        baseUrl={`${BASE_URL}/approve-build/${characterState}`}
                        tableReloadParentState={characterState === "survivor" ? reloadSurvivorLogTable : reloadKillerLogTable}
                        setTableReloadParentState={characterState === "survivor" ? setReloadSurvivorLogTable : setReloadKillerLogTable}
                        columns={["id", "perk 1", "perk 2", "perk 3", "perk 4", "currentValue", "updatedAt"]}

                        renderRow={(item, rowIndex) => {
                            let columns = ["id", "perk 1", "perk 2", "perk 3", "perk 4", "currentValue", "updatedAt"];

                            return (
                                <tr
                                    key={item.id || rowIndex}
                                >
                                    {columns.map((col, colIndex) => {
                                        if (col.startsWith("perk")) {
                                            const perkIndex = parseInt(col.split(" ")[1]) - 1; // "perk 1" -> 0
                                            const perk = item.build.perks[perkIndex];
                                            return <td key={colIndex}>{perk ? perk.name : "N/A"}</td>;
                                        } else if (col === "currentValue") {
                                            return (
                                                <td key={colIndex}>
                                                    <b>
                                                        <span style={{
                                                            color: item.currentValue ? "green" : "red"
                                                        }}>{"" + item.currentValue}</span>
                                                    </b>
                                                </td>
                                            )
                                        } else {
                                            return <td key={colIndex}>{"" + item[col]}</td>;
                                        }
                                    })}
                                </tr>
                            )
                        }}
                    ></DataTable>
                </div>
            </div>
        </>
    )
}

export default AdminPage
