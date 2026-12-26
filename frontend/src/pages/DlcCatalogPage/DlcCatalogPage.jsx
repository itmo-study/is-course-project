import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./DlcCatalogPage.module.css";
import {useEffect} from "react";
import DlcCatalog from "../../features/dlcs/components/DlcCatalog/DlcCatalog.jsx";

function DlcCatalogPage({ pageTitle }) {
    useEffect(() => {
        document.title = pageTitle;
    })

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                {/* dlc content */}
                <DlcCatalog />
            </div>
        </>
    )
}

export default DlcCatalogPage
