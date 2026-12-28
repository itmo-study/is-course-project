import {useState} from "react";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import styles from "./BuildsPage.module.css";

function BuildsPage() {
    const [side, setSide] = useState("killer");

    return (
        <>
            <div className={styles.header}>
                <h1>Билды</h1>
                <ToggleSwitch options={sideOptions} selected={side} onChange={setSide} />
            </div>

            {/* killer build table / survivor build table */}
            <BuildTable key={side} side={side} />
        </>
    );
}

export default BuildsPage;
