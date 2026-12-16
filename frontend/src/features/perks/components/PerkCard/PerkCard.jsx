import React from 'react';
import styles from './PerkCard.module.css';
import perkImage from '../../../../assets/images/perk-placeholder.png';

const PerkCard = ({ perk }) => {
    const { id, name, description } = perk;
    const characterId = perk.killerId ? perk.killerId : perk.survivorId;

    // формируем URL для изображения на основе id перка
    // const imageUrl = `/images/perks/${id}.png`;

    return (
        <div className={styles.card}>

            <img src={perkImage} alt={name} className={styles.image} />

            <div className={styles.content}>
                <h2 className={styles.title}>{name}</h2>
                <p className={styles.id}>Perk ID: {id}</p>
                <p className={styles.description}>
                    {description || 'Описание отсутствует'}
                </p>
                <p className={styles.characterId}>Character ID: {characterId}</p>
            </div>
        </div>
    );
};

export default PerkCard;
