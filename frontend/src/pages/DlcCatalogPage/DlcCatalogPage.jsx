import Navbar from "../../layouts/Navbar/Navbar.jsx";
import styles from "./DlcCatalogPage.module.css";
import {useEffect, useState} from "react";
import {crudReadMany} from "../../shared/api/crud.js";
import DynamicDataText from "../../features/dlcs/components/DynamicDataText/DynamicDataText.jsx";
import {useData} from "../../features/catalog/context/DataProvider.jsx";

function DlcCatalogPage({ pageTitle }) {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    useEffect(() => {
        document.title = pageTitle;
    })

    const [reloadDlcContent, setReloadDlcContent] = useState(false);

    return (
        <>
            <Navbar/>
            <div className={styles.wrapper}>
                {/* dlc content */}
                <DynamicDataText
                    fetchData={crudReadMany}
                    baseUrl={`${BASE_URL}/dlc`}
                    contentReloadParentState={reloadDlcContent}
                    setContentReloadParentState={setReloadDlcContent}
                ></DynamicDataText>
            </div>
        </>
    )
}

export default DlcCatalogPage
