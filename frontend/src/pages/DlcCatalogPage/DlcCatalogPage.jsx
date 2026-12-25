import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./DlcCatalogPage.module.css";
import {useEffect, useState} from "react";
import {fetchCollection} from "../../shared/api/collectionApi.js";
import DlcCatalog from "../../features/dlcs/components/DlcCatalog/DlcCatalog.jsx";

function DlcCatalogPage({ pageTitle }) {
    useEffect(() => {
        document.title = pageTitle;
    })

    const [reloadDlcContent, setReloadDlcContent] = useState(false);

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                {/* dlc content */}
                <DlcCatalog
                    fetchData={fetchCollection}
                    path="/dlc"
                    contentReloadParentState={reloadDlcContent}
                    setContentReloadParentState={setReloadDlcContent}
                ></DlcCatalog>
            </div>
        </>
    )
}

export default DlcCatalogPage
