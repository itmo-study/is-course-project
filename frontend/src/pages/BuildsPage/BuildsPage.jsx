import {useState} from "react";
import BuildTable from "../../features/builds/components/BuildTable/BuildTable.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import styles from "./BuildsPage.module.css";

function BuildsPage() {
    const [side, setSide] = useState("killer");

    return (
        <>
            <h1 className={styles.header}>Билды</h1>

            <BuildTable
                key={side}
                side={side}
                filters={<ToggleSwitch options={sideOptions} selected={side} onChange={setSide} />}
            />
        </>
    );
}

export default BuildsPage;
