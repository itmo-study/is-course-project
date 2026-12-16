import React, {useEffect, useState} from 'react';
import Modal from "../../shared/ui/Modal/Modal.jsx";
import PerkSelector from "../../features/perks/components/PerkSelector/PerkSelector.jsx";
import styles from "./CreateMatchPage.module.css";
import perkImage from "../../assets/images/perk-placeholder.png";
import { useData } from "../../features/catalog/context/DataProvider.jsx";
import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";

const CreateMatchPage = () => {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";
    const { BASE_URL } = useData();

    const { addNotification } = useNotification();

    const [selectedPerks, setSelectedPerks] = useState([]);
    const [isPerkSelectorOpen, setIsPerkSelectorOpen] = useState(false);

    const handleSelect = (selectedPerks) => {
        setSelectedPerks(selectedPerks);
    };

    const { killerPerks, survivorPerks } = useData();

    const [characterRole, setCharacterRole] = useState("killer");
    const [matchResult, setMatchResult] = useState("win");

    return (
        <>
            <NavigationBar />
            <div className={styles.wrapper}>
                <div className={styles.container + " " + styles.centerer}>
                    <h1 className={styles.title}>Добавление матча</h1>
                    <ToggleSwitch
                        options={[
                            {label: "Killer", value: "killer"},
                            {label: "Survivor", value: "survivor"}
                        ]}
                        selected={characterRole}
                        onChange={setCharacterRole}
                    />
                    <ToggleSwitch
                        options={[
                            {label: "Win", value: "win"},
                            {label: "Loss", value: "loss"}
                        ]}
                        selected={matchResult}
                        onChange={setMatchResult}
                    />
                    <div className={styles.selectedPerks}>
                        {selectedPerks.map(perk => (
                            <div key={perk.id} className={styles.perkItem}>
                                <img src={perkImage} alt={perk.name}/>
                                <p>{perk.name}</p>
                            </div>
                        ))}
                    </div>
                    <button
                        className={styles.selectButton}
                        onClick={() => setIsPerkSelectorOpen(true)}
                    >
                        Выбрать перк
                    </button>
                    <button
                        className={styles.selectButton}
                        onClick={() => {
                            fetch(`${BASE_URL}/match/${characterRole}`, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                },
                                body: JSON.stringify({
                                    build: {perks: selectedPerks, id: -1},
                                    won: matchResult === "win"
                                }) // TODO: id -- костыль (long -> Long)
                            })
                                .then((res) => res.json())
                                .then((result) => {
                                    console.log(result);
                                    if (result.status === "SUCCESS") {
                                        addNotification("Успешно добавлены результаты матча!", "success");
                                    } else {
                                        throw new Error(result.details);
                                    }
                                })
                                .catch((error) => {
                                    console.error(error);
                                    addNotification("Ошибка при добавлении результатов матча!\n" + error.message, "error");
                                })
                        }}
                    >
                        Отправить
                    </button>
                </div>
                <Modal
                    isOpen={isPerkSelectorOpen}
                    setIsOpen={setIsPerkSelectorOpen}
                >
                    <h2>Выберите перки</h2>
                    <PerkSelector
                        onSelect={handleSelect}
                        closeModal={() => setIsPerkSelectorOpen(false)}
                        allPerks={characterRole === "killer" ? killerPerks : survivorPerks}
                    />
                    <button onClick={() => setIsPerkSelectorOpen(false)}>Закрыть</button>
                </Modal>
            </div>
        </>
    );
};

export default CreateMatchPage;
