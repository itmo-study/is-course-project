import styles from "./DlcCatalogPage.module.css";
import DlcCatalog from "../../features/dlcs/components/DlcCatalog/DlcCatalog.jsx";

function DlcCatalogPage() {
    return (
        <div className={styles.wrapper}>
            <DlcCatalog />
        </div>
    )
}

export default DlcCatalogPage
