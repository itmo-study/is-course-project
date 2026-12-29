import {useMemo, useState} from 'react';
import {useData} from "../../../catalog/context/DataProvider.jsx";
import {perkSlotCount} from "../../perkSlots.js";
import styles from './PerkSelector.module.css';

function comparePerks(a, b) {
    return a.name.localeCompare(b.name, "en");
}

const PerkSelector = ({ initialPerks, onSelect, closeModal, side }) => {
    const {killerPerks, survivorPerks, status, isLoading, error, loadCatalog} = useData();
    const allPerks = side === "killer" ? killerPerks : survivorPerks;
    const isReady = status === "ready";
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPerks, setSelectedPerks] = useState(initialPerks);
    const isFull = selectedPerks.length >= perkSlotCount;
    const isSelected = perk => selectedPerks.some(selected => selected.id === perk.id);

    // Фильтрация перков по поисковому запросу
    const filteredPerks = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return allPerks.filter(perk => perk.name.toLowerCase().includes(query)).sort(comparePerks);
    }, [allPerks, searchTerm]);

    const handleSelect = (perk) => {
        if (isSelected(perk)) {
            // Если перк уже выбран, удаляем его
            setSelectedPerks(selectedPerks.filter(p => p.id !== perk.id));
        } else if (!isFull) {
            // Если перк не выбран и есть место, добавляем его
            setSelectedPerks([...selectedPerks, perk].sort(comparePerks));
        }
    };

    const handleConfirm = () => {
        onSelect(selectedPerks); // Передаем обновленный список в родительский компонент
        closeModal(); // Закрываем модальное окно только после подтверждения
    };

    return (
        <div className={styles.perkSelector}>
            <h2>Выберите перки</h2>
            <div>
                <strong>Выбрано {selectedPerks.length} из {perkSlotCount}</strong>
                <div className={styles.selectedPerks}>
                    {selectedPerks.length === 0 && "Без перков"}
                    {selectedPerks.map(perk => (
                        <button
                            key={perk.id}
                            type="button"
                            aria-label={`Снять выбор перка «${perk.name}»`}
                            onClick={() => handleSelect(perk)}
                        >
                            {perk.name} ×
                        </button>
                    ))}
                </div>
            </div>
            <input
                type="text"
                placeholder="Поиск перков..."
                disabled={!isReady}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className={styles.perksContainer}>
                {isLoading && "Загрузка перков…"}
                {status === "error" && (
                    <div>
                        Не удалось загрузить каталог. {error}{" "}
                        <button onClick={loadCatalog}>Повторить</button>
                    </div>
                )}
                {isReady && filteredPerks.length === 0 && "Перки не найдены"}
                {filteredPerks.map(perk => {
                    const checked = isSelected(perk);
                    // Предотвращаем вызов handleSelect для пятого перка
                    const disabled = isFull && !checked;
                    return (
                        <label key={perk.id} className={styles.perkItem}>
                            <input
                                type="checkbox"
                                checked={checked}
                                disabled={disabled}
                                onChange={() => handleSelect(perk)}
                            />
                            {perk.name}
                        </label>
                    );
                })}
            </div>
            <div className={styles.actions}>
                <button onClick={closeModal}>Отмена</button>
                <button className="primaryButton" onClick={handleConfirm} disabled={!isReady}>
                    Подтвердить
                </button>
            </div>
        </div>
    );
};

export default PerkSelector;
