import {useEffect, useRef, useState} from 'react';

import style from "./BuildGeneratorPage.module.css";
import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import BuildCard from "../../features/builds/components/BuildCard/BuildCard.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import SelectButton from "../../shared/ui/SelectButton/SelectButton.jsx";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";
import {getRandomBuild} from "../../features/builds/api/buildApi.js";
import styles from "../CreateMatchPage/CreateMatchPage.module.css";

const BuildGeneratorPage = () => {
    const { addNotification } = useNotification();

    const [generatedBuild, setGeneratedBuild] = useState(null);

    const [characterRole, setCharacterRole] = useState("killer");
    const request = useRef(null);

    const buildSelectionOptions = [
        {label: "top-rated", value: "top-rated"},
        {label: "approved", value: "approved"},
        {label: "most-popular", value: "most-popular"}
    ]
    const [selectedBuildOption, setSelectedBuildOption] = useState(buildSelectionOptions[0]);

    useEffect(() => {
        return () => request.current?.abort();
    }, []);

    const resetBuild = () => {
        request.current?.abort();
        setGeneratedBuild(null);
    };

    const changeRole = (role) => {
        if (role === characterRole) return;
        resetBuild();
        setCharacterRole(role);
    };

    const changeSelection = (option) => {
        if (option.value === selectedBuildOption.value) return;
        resetBuild();
        setSelectedBuildOption(option);
    };

    const generateBuild = async (selection) => {
        resetBuild();
        const controller = new AbortController();
        request.current = controller;
        const {signal} = controller;

        try {
            const build = await getRandomBuild(characterRole, selection, signal);
            if (!signal.aborted) setGeneratedBuild(build);
        } catch (error) {
            if (signal.aborted) return;
            if (selection && error.status === 404) {
                addNotification("Подходящих билдов нет. Попробуйте другой фильтр.", "info");
            } else {
                addNotification(error.message, "error");
            }
        } finally {
            if (!signal.aborted) request.current = null;
        }
    };

    return (
        <>
            <NavigationBar/>
            <div className={style.wrapper}>
                {
                    generatedBuild && <BuildCard build={generatedBuild} characterRole={characterRole} />
                }
                <div className={styles.container + " " + styles.centerer}>
                    <ToggleSwitch
                        options={[
                            {label: "Killer", value: "killer"},
                            {label: "Survivor", value: "survivor"}
                        ]}
                        selected={characterRole}
                        onChange={changeRole}
                    />
                    <button
                        className={style.selectButton}
                        onClick={() => generateBuild()}
                    >
                        Сгенерировать
                    </button>
                    <SelectButton
                        selected={selectedBuildOption}
                        onChange={changeSelection}
                        options={buildSelectionOptions}
                        onButtonClick={selected => generateBuild(selected.value)}
                    />
                </div>
            </div>
        </>
    );
};

export default BuildGeneratorPage;
