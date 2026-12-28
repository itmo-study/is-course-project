import {useState} from 'react';
import {perkSlotCount} from "../../perkSlots.js";
import styles from './PerkSelector.module.css';

const PerkSelector = ({ initialPerks, onSelect, closeModal, allPerks }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPerks, setSelectedPerks] = useState(initialPerks);
    const isFull = selectedPerks.length >= perkSlotCount;
    const isSelected = perk => selectedPerks.some(selected => selected.id === perk.id);

    // Фильтрация перков по поисковому запросу
    const filteredPerks = allPerks.filter(perk =>
        perk.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (perk) => {
        if (isSelected(perk)) {
            // Если перк уже выбран, удаляем его
            setSelectedPerks(selectedPerks.filter(p => p.id !== perk.id));
        } else if (!isFull) {
            // Если перк не выбран и есть место, добавляем его
            setSelectedPerks([...selectedPerks, perk]);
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
                <div>{selectedPerks.map(perk => perk.name).join(", ") || "Без перков"}</div>
            </div>
            <input
                type="text"
                placeholder="Поиск перков..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className={styles.perksContainer}>
                {filteredPerks.length === 0 && "Перки не найдены"}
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
                <button className="primaryButton" onClick={handleConfirm}>Подтвердить</button>
            </div>
        </div>
    );
};

export default PerkSelector;
