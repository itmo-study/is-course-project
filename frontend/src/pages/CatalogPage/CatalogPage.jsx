import styles from "./CatalogPage.module.css";
import {useState} from "react";
import PerkTable from "../../features/perks/components/PerkTable/PerkTable.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";

function CatalogPage() {
    const [characterRole, setCharacterRole] = useState("killer");
    const [catalogType, setCatalogType] = useState("build");

    return (
        <>
            <div className={styles.filters}>
                <ToggleSwitch
                    options={sideOptions}
                    selected={characterRole}
                    onChange={setCharacterRole}
                />

                <ToggleSwitch
                    options={[
                        {label: "Билды", value: "build"},
                        {label: "Перки", value: "perk"}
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
        </>
    )
}

export default CatalogPage
