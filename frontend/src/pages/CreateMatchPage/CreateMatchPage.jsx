import {useState} from 'react';
import {httpClient} from "../../shared/api/httpClient.js";
import Modal from "../../shared/ui/Modal/Modal.jsx";
import PerkSelector from "../../features/perks/components/PerkSelector/PerkSelector.jsx";
import {perkSlotCount, toPerkRefs} from "../../features/perks/perkSlots.js";
import styles from "./CreateMatchPage.module.css";
import { useData } from "../../features/catalog/context/DataProvider.jsx";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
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
        <div className={`formPanel ${styles.wrapper}`}>
            <h1 className={styles.title}>Добавление матча</h1>
            {isLoading && <p>Загрузка перков...</p>}
            {error && (
                <p>
                    Не удалось загрузить каталог. {error}{" "}
                    <button onClick={loadCatalog}>Повторить</button>
                </p>
            )}
            <div className={styles.field}>
                <strong>Сторона</strong>
                <ToggleSwitch
                    options={sideOptions}
                    selected={characterRole}
                    onChange={changeRole}
                    disabled={isBusy}
                />
            </div>
            <div className={styles.field}>
                <strong>Результат</strong>
                <ToggleSwitch
                    options={[
                        {label: "Победа", value: "win"},
                        {label: "Поражение", value: "loss"}
                    ]}
                    selected={matchResult}
                    onChange={setMatchResult}
                    disabled={isBusy}
                />
            </div>
            <div className={styles.field}>
                <strong>Перки ({selectedPerks.length} из {perkSlotCount})</strong>
                <div className={styles.selectedPerks}>
                    {selectedPerks.length === 0 && "Без перков"}
                    {selectedPerks.map(perk => <div key={perk.id}>{perk.name}</div>)}
                </div>
            </div>
            <button
                onClick={() => setIsPerkSelectorOpen(true)}
                disabled={!canSubmit}
            >
                Изменить перки
            </button>
            <button
                className="primaryButton"
                onClick={submitMatch}
                disabled={!canSubmit}
            >
                {isSubmitting ? "Отправка..." : "Отправить"}
            </button>
            {isPerkSelectorOpen && (
                <Modal isOpen setIsOpen={setIsPerkSelectorOpen}>
                    <PerkSelector
                        initialPerks={selectedPerks}
                        onSelect={setSelectedPerks}
                        closeModal={() => setIsPerkSelectorOpen(false)}
                        allPerks={characterRole === "killer" ? killerPerks : survivorPerks}
                    />
                </Modal>
            )}
        </div>
    );
};

export default CreateMatchPage;
