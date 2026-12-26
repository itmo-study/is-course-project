import {useState} from 'react';
import {httpClient} from "../../shared/api/httpClient.js";
import Modal from "../../shared/ui/Modal/Modal.jsx";
import PerkSelector from "../../features/perks/components/PerkSelector/PerkSelector.jsx";
import {toPerkRefs} from "../../features/perks/perkSlots.js";
import styles from "./CreateMatchPage.module.css";
import perkImage from "../../assets/images/perk-placeholder.png";
import { useData } from "../../features/catalog/context/DataProvider.jsx";
import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {useNotification} from "../../shared/notifications/NotificationProvider.jsx";

const CreateMatchPage = () => {
    const { addNotification } = useNotification();

    const [selectedPerks, setSelectedPerks] = useState([]);
    const [isPerkSelectorOpen, setIsPerkSelectorOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {killerPerks, survivorPerks, isLoading, error, loadCatalog} = useData();

    const [characterRole, setCharacterRole] = useState("killer");
    const [matchResult, setMatchResult] = useState("win");
    const isBusy = isSubmitting || isPerkSelectorOpen;
    const canSubmit = !isBusy && !isLoading && !error;

    const changeRole = (role) => {
        if (role === characterRole) return;
        setCharacterRole(role);
        setSelectedPerks([]);
    };

    const submitMatch = async () => {
        if (!canSubmit) return;
        setIsSubmitting(true);
        try {
            await httpClient.post(`/match/${characterRole}`, {
                body: {
                    build: {perks: toPerkRefs(selectedPerks)}, // TODO: id -- костыль (long -> Long)
                    won: matchResult === "win"
                }
            });
            addNotification("Успешно добавлены результаты матча!", "success");
        } catch (error) {
            addNotification("Ошибка при добавлении результатов матча!\n" + error.message, "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <NavigationBar />
            <div className={styles.wrapper}>
                <div className={styles.container + " " + styles.centerer}>
                    <h1 className={styles.title}>Добавление матча</h1>
                    {isLoading && <p>Загрузка перков...</p>}
                    {error && (
                        <p>
                            Не удалось загрузить каталог. {error}{" "}
                            <button onClick={loadCatalog}>Повторить</button>
                        </p>
                    )}
                    <ToggleSwitch
                        options={[
                            {label: "Killer", value: "killer"},
                            {label: "Survivor", value: "survivor"}
                        ]}
                        selected={characterRole}
                        onChange={changeRole}
                        disabled={isBusy}
                    />
                    <ToggleSwitch
                        options={[
                            {label: "Win", value: "win"},
                            {label: "Loss", value: "loss"}
                        ]}
                        selected={matchResult}
                        onChange={setMatchResult}
                        disabled={isBusy}
                    />
                    <div className={styles.selectedPerks}>
                        {selectedPerks.length === 0 && <span>Без перков</span>}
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
                        disabled={!canSubmit}
                    >
                        Выбрать перки
                    </button>
                    <button
                        className={styles.selectButton}
                        onClick={submitMatch}
                        disabled={!canSubmit}
                    >
                        {isSubmitting ? "Отправка..." : "Отправить"}
                    </button>
                </div>
                {isPerkSelectorOpen && (
                    <Modal isOpen setIsOpen={setIsPerkSelectorOpen}>
                        <h2>Выберите перки</h2>
                        <PerkSelector
                            initialPerks={selectedPerks}
                            onSelect={setSelectedPerks}
                            closeModal={() => setIsPerkSelectorOpen(false)}
                            allPerks={characterRole === "killer" ? killerPerks : survivorPerks}
                        />
                        <button onClick={() => setIsPerkSelectorOpen(false)}>Закрыть</button>
                    </Modal>
                )}
            </div>
        </>
    );
};

export default CreateMatchPage;
