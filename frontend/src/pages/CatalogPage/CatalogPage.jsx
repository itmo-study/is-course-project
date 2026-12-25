import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CatalogPage.module.css";
import React, {useEffect, useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {fetchCollection} from "../../shared/api/collectionApi.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";

function CatalogPage({ pageTitle }) {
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
                        fetchData={fetchCollection}
                        path={`/perk/${characterRole}`}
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
