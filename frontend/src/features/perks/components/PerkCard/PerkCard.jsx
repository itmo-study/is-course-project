import React from 'react';
import styles from './PerkCard.module.css';
import perkImage from '../../../../assets/images/perk-placeholder.png';

const PerkCard = ({ perk }) => {
    const { name, description } = perk;

    return (
        <div className={styles.card}>
            <img src={perkImage} alt={name} className={styles.image} />

            <div className={styles.content}>
                <h2 className={styles.title}>{name}</h2>
                {description?.trim() && <p className={styles.description}>{description}</p>}
            </div>
        </div>
    );
};

export default PerkCard;
