import {useState} from 'react';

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
    const [generatedBuildRole, setGeneratedBuildRole] = useState(characterRole);

    const buildSelectionOptions = [
        {label: "top-rated", value: "top-rated"},
        {label: "approved", value: "approved"},
        {label: "most-popular", value: "most-popular"}
    ]
    const [selectedBuildOption, setSelectedBuildOption] = useState(buildSelectionOptions[0]);

    const generateBuild = async (selection) => {
        try {
            const build = await getRandomBuild(characterRole, selection);
            setGeneratedBuild(build);
            setGeneratedBuildRole(characterRole);
        } catch (error) {
            addNotification(error.message, "error");
        }
    };

    return (
        <>
            <NavigationBar/>
            <div className={style.wrapper}>
                {
                    generatedBuild && <BuildCard build={generatedBuild} characterRole={generatedBuildRole} />
                }
                <div className={styles.container + " " + styles.centerer}>
                    <ToggleSwitch
                        options={[
                            {label: "Killer", value: "killer"},
                            {label: "Survivor", value: "survivor"}
                        ]}
                        selected={characterRole}
                        onChange={setCharacterRole}
                    />
                    <button
                        className={style.selectButton}
                        onClick={() => generateBuild()}
                    >
                        Сгенерировать
                    </button>
                    <SelectButton
                        selected={selectedBuildOption}
                        onChange={setSelectedBuildOption}
                        options={buildSelectionOptions}
                        onButtonClick={selected => generateBuild(selected.value)}
                    />
                </div>
            </div>
        </>
    );
};

export default BuildGeneratorPage;
