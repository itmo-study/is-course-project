import Navbar from "../../components/_DBD/Navbar/Navbar.jsx";
import styles from "./DlcCatalogPage.module.css";
import {useEffect, useState} from "react";
import {crudReadMany} from "../../utils/crud.js";
import DynamicDataText from "../../components/_DBD/utils/DynamicDataText.jsx";
import {useData} from "../../components/_DBD/utils/DataProvider.jsx";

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
