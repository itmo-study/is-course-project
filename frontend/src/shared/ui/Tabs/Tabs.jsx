import styles from "./Tabs.module.css";

function Tabs({options, selected, onChange}) {
    return (
        <div className={styles.tabs}>
            {options.map(option => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected === option.value}
                    onClick={() => onChange(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export default Tabs;
