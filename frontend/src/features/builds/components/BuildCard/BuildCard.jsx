import React from 'react';
import styles from './BuildCard.module.css';

// Заглушка для изображения перка
import placeholderImage from '../../../../assets/images/perk-placeholder.png';

const BuildCard = ({ build, characterRole, isNew=true }) => {
    const { perks, usageCount, rating, approvedByAdmin } = build;

    // надо унести куда-нибудь выше
    const capitalize = (str) => {
        if (!str) return str;
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    return (
        <div className={styles.buildCard}>
            {/* Заголовок карточки */}
            <div className={styles.cardHeader}>
                <h3>{capitalize(characterRole)} Build</h3>
                {!isNew && (
                    <div className={styles.buildMeta}>
                        <span className={styles.usageCount}>Usage: {usageCount}</span>
                        <span className={styles.rating}>Rating: {rating.toFixed(1)}</span>
                        <span
                            className={`${styles.approvalStatus} ${
                                approvedByAdmin ? styles.approved : styles.notApproved
                            }`}
                        >
                            {approvedByAdmin ? 'Approved' : 'Not Approved'}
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
                            alt={perk.name}
                            className={styles.perkImage}
                        />
                        <span className={styles.perkName}>{perk.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BuildCard;
