import React from 'react';
import styles from './BuildCard.module.css';
import {getPerkLabel} from "../../../perks/perkSlots.js";

// Заглушка для изображения перка
import placeholderImage from '../../../../assets/images/perk-placeholder.png';

const BuildCard = ({ build, characterRole, isNew=true }) => {
    const { perks, usageCount, rating, approvedByAdmin } = build;

    const title = characterRole === "killer" ? "Билд убийцы" : "Билд выжившего";

    return (
        <div className={styles.buildCard}>
            {/* Заголовок карточки */}
            <div className={styles.cardHeader}>
                <h3>{title}</h3>
                {!isNew && (
                    <div className={styles.buildMeta}>
                        <span className={styles.usageCount}>Использований: {usageCount}</span>
                        <span className={styles.rating}>Рейтинг: {rating.toLocaleString("ru-RU", {maximumFractionDigits: 1})}</span>
                        <span
                            className={`${styles.approvalStatus} ${
                                approvedByAdmin ? styles.approved : styles.notApproved
                            }`}
                        >
                            {approvedByAdmin ? "Одобрен" : "Не одобрен"}
                        </span>
                    </div>
                )}
            </div>

            {/* Список перков */}
            <div className={styles.perksContainer}>
                {perks.map((perk) => (
                    <div key={perk.id} className={styles.perkItem}>
                        <img
                            src={placeholderImage}
                            alt={getPerkLabel(perk)}
                            className={styles.perkImage}
                        />
                        <span className={styles.perkName}>{getPerkLabel(perk)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BuildCard;
