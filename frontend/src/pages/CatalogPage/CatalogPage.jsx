import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CatalogPage.module.css";
import React, {useEffect, useState} from "react";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {crudReadMany} from "../../shared/api/crud.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";

function CatalogPage({ pageTitle }) {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    useEffect(() => {
        document.title = pageTitle;
    })

    const [characterRole, setCharacterRole] = useState("killer");
    const [catalogType, setCatalogType] = useState("build");

    const [reloadPerksTable, setReloadPerksTable] = useState(false);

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

                {/* killer build table / survivor build table */}
                {catalogType === "build" && (
                    <BuildTable key={characterRole} side={characterRole}/>
                )}
            </div>
        </>
    )
}

export default CatalogPage
