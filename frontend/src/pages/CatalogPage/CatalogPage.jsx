import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CatalogPage.module.css";
import {useEffect, useState} from "react";
import PerkTable from "../../features/perks/components/PerkTable/PerkTable.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";

function CatalogPage({ pageTitle }) {
    useEffect(() => {
        document.title = pageTitle;
    })

    const [characterRole, setCharacterRole] = useState("killer");
    const [catalogType, setCatalogType] = useState("build");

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
                    <PerkTable key={characterRole} side={characterRole}/>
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
