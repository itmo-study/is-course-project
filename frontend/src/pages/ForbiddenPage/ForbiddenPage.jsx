import {useEffect} from "react";
import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./ForbiddenPage.module.css";

function ForbiddenPage({ pageTitle }) {
    useEffect(() => {
        document.title = pageTitle;
    })

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                <h3>403: Упс, доступ запрещён!</h3>
                <p>
                    К сожалению, у Вас нет разрешения на просмотр этой страницы. <br/>
                    Если Вы считаете, что это ошибка, свяжитесь с нашей поддержкой.
                </p>
            </div>
        </>
    )
}

export default ForbiddenPage
