import {Link} from "react-router-dom";
import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./NotFoundPage.module.css";

function NotFoundPage() {
    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                <h2>404 — Страница не найдена</h2>
                <Link to="/">Перейти в каталог DLC</Link>
            </div>
        </>
    );
}

export default NotFoundPage;
