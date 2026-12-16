import styles from "./CollapseToggle.module.css";

const CollapseToggle = ({ isOpen, onToggle }) => {
    return (
        <button
            className={`${styles.toggleButton} ${isOpen ? styles.open : ""}`}
            onClick={onToggle}
        >
            ▾
        </button>
    );
};

export default CollapseToggle;
