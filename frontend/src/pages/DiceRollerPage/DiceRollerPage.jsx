import styles from "./DiceRollerPage.module.css";
import DiceRoller from "../../features/dice/components/DiceRoller/DiceRoller.jsx";

function DiceRollerPage() {
    return (
        <div className={`formPanel ${styles.wrapper}`}>
            <DiceRoller />
        </div>
    )
}

export default DiceRollerPage
