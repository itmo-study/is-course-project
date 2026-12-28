import React from 'react';
import styles from './BuildCard.module.css';
import {getPerkLabel} from "../../../perks/perkSlots.js";

// Заглушка для изображения перка
import placeholderImage from '../../../../assets/images/perk-placeholder.png';

const BuildCard = ({ build, characterRole, isNew=true }) => {
    const { perks, usageCount, rating, approvedByAdmin } = build;

    const title = characterRole === "killer" ? "Билд убийцы" : "Билд выжившего";

    return (
        <div className={isNew ? styles.buildCard : styles.savedBuild}>
            {/* Заголовок карточки */}
            <div className={styles.cardHeader}>
                <h3>{title}</h3>
                {!isNew && (
                    <div className={styles.buildMeta}>
                        <span>Средний рейтинг: {rating > 0 ? rating.toLocaleString("ru-RU", {maximumFractionDigits: 1}) : "—"}</span>
                        <span>Использований: {usageCount}</span>
                        <span className={approvedByAdmin ? styles.approved : undefined}>
                            {approvedByAdmin ? "Одобрен" : "Не одобрен"}
                        </span>
                    </div>
                )}
            </div>

            {/* Список перков */}
            <div className={styles.perksContainer}>
                {perks.map((perk) => (
                    <div key={perk.id} className={styles.perkItem}>
                        {isNew && (
                            <img
                                src={placeholderImage}
                                alt={getPerkLabel(perk)}
                                className={styles.perkImage}
                            />
                        )}
                        <span className={styles.perkName}>{getPerkLabel(perk)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BuildCard;
