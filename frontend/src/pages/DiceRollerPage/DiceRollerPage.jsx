import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./DiceRollerPage.module.css";
import {useEffect} from "react";
import DiceRoller from "../../features/dice/components/DiceRoller/DiceRoller.jsx";

function DiceRollerPage({ pageTitle }) {

    useEffect(() => {
        document.title = pageTitle;
    })

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                <div className={styles.container + " " + styles.centerer}>
                    <DiceRoller />
                </div>
            </div>
        </>
    )
}

export default DiceRollerPage
