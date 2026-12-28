import {useState} from 'react';
import {perkSlotCount} from "../../perkSlots.js";
import styles from './PerkSelector.module.css';
import perkImage from '../../../../assets/images/perk-placeholder.png';

const PerkSelector = ({ initialPerks, onSelect, closeModal, allPerks }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPerks, setSelectedPerks] = useState(initialPerks);
    const isSelected = perk => selectedPerks.some(selected => selected.id === perk.id);

    // Фильтрация перков по поисковому запросу
    const filteredPerks = allPerks.filter(perk =>
        perk.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (perk) => {
        if (isSelected(perk)) {
            // Если перк уже выбран, удаляем его
            setSelectedPerks(selectedPerks.filter(p => p.id !== perk.id));
        } else if (selectedPerks.length < perkSlotCount) {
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
            <input
                type="text"
                placeholder="Поиск перков..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className={styles.perksContainer}>
                {filteredPerks.map(perk => (
                    <div
                        key={perk.id}
                        onClick={() => handleSelect(perk)}
                        className={`${styles.perkItem} ${
                            isSelected(perk) ? styles.selected : ''
                        }`}
                    >
                        <div className={styles.perkWrapper}>
                            <img src={perkImage} alt={perk.name} />
                            {isSelected(perk) && (
                                <span
                                    className={styles.removeIcon}
                                    onClick={(e) => {
                                        e.stopPropagation(); // Предотвращаем вызов handleSelect
                                        handleSelect(perk);
                                    }}
                                >
                                    ✕
                                </span>
                            )}
                        </div>
                        <p>{perk.name}</p>
                    </div>
                ))}
            </div>
            <button
                className={`primaryButton ${styles.confirmButton}`}
                onClick={handleConfirm}
            >
                Подтвердить выбор ({selectedPerks.length}/{perkSlotCount})
            </button>
        </div>
    );
};

export default PerkSelector;
