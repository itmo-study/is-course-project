import {useEffect, useRef, useState} from "react";
import BuildCard from "../../features/builds/components/BuildCard/BuildCard.jsx";
import {getRandomBuild} from "../../features/builds/api/buildApi.js";
import {sideOptions} from "../../features/characters/sideOptions.js";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import styles from "./BuildGeneratorPage.module.css";

const modes = [
    {label: "Из случайных перков", value: ""},
    {label: "Из одобренных", value: "approved"},
    {label: "С высоким рейтингом", value: "top-rated"},
    {label: "Из часто используемых", value: "most-popular"}
];

function BuildGeneratorPage() {
    const {addNotification} = useNotification();
    const [side, setSide] = useState("killer");
    const [mode, setMode] = useState(modes[0].value);
    const [build, setBuild] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const request = useRef(null);

    useEffect(() => {
        return () => request.current?.abort();
    }, []);

    const resetBuild = () => {
        request.current?.abort();
        request.current = null;
        setIsLoading(false);
        setBuild(null);
    };

    const changeSide = value => {
        if (value === side) return;
        resetBuild();
        setSide(value);
    };

    const changeMode = event => {
        resetBuild();
        setMode(event.target.value);
    };

    const generateBuild = async () => {
        if (request.current) return;
        const controller = new AbortController();
        request.current = controller;
        const {signal} = controller;
        setIsLoading(true);

        try {
            const result = await getRandomBuild(side, mode, signal);
            if (!signal.aborted) setBuild(result);
        } catch (error) {
            if (signal.aborted) return;
            setBuild(null);
            if (mode && error.status === 404) {
                addNotification("Подходящих билдов нет. Попробуйте другой режим.", "info");
            } else {
                addNotification(error.message, "error");
            }
        } finally {
            if (!signal.aborted) {
                request.current = null;
                setIsLoading(false);
            }
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className="formPanel">
                <h1>Генератор билдов</h1>
                <ToggleSwitch options={sideOptions} selected={side} onChange={changeSide} />
                <fieldset className={styles.modes}>
                    <legend>Режим генерации</legend>
                    {modes.map(option => (
                        <label key={option.value}>
                            <input
                                type="radio"
                                name="mode"
                                value={option.value}
                                checked={mode === option.value}
                                onChange={changeMode}
                            />
                            {option.label}
                        </label>
                    ))}
                </fieldset>
                <button className="primaryButton" onClick={generateBuild} disabled={isLoading}>
                    {isLoading ? "Генерация…" : "Сгенерировать"}
                </button>
            </div>
            {build && <BuildCard build={build} characterRole={side} showStats={Boolean(mode)} />}
        </div>
    );
}

export default BuildGeneratorPage;
