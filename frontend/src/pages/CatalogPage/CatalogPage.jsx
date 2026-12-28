import {useSearchParams} from "react-router-dom";
import CatalogResults from "../../features/catalog/CatalogResults.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import styles from "./CatalogPage.module.css";

const tabs = [
    {value: "perks", label: "Перки"},
    {value: "characters", label: "Персонажи"},
    {value: "dlcs", label: "Дополнения"}
];

function CatalogPage() {
    const [params, setParams] = useSearchParams();
    const tab = tabs.find(item => item.value === params.get("tab")) ?? tabs[0];
    const side = params.get("side") === "survivor" ? "survivor" : "killer";
    const query = params.get("q") ?? "";

    const updateFilter = (key, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key === "tab" && value !== tab.value) next.delete("q");
        setParams(next, {replace: true});
    };

    return (
        <div className={styles.catalog}>
            <h1>Каталог</h1>
            <div className={styles.tabs}>
                {tabs.map(item => (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={tab === item}
                        onClick={() => updateFilter("tab", item.value)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className={styles.filters}>
                {tab.value !== "dlcs" && (
                    <ToggleSwitch
                        options={sideOptions}
                        selected={side}
                        onChange={value => updateFilter("side", value)}
                    />
                )}
                <input
                    type="text"
                    placeholder="Поиск по названию"
                    aria-label="Поиск по названию"
                    value={query}
                    onChange={event => updateFilter("q", event.target.value)}
                />
            </div>

            <CatalogResults tab={tab.value} side={side} query={query} />
        </div>
    );
}

export default CatalogPage;
