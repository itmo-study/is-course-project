import React from 'react';
import styles from './CharacterCard.module.css';
import PerkList from "../../../perks/components/PerkList/PerkList.jsx";
import {getCharacterLabel} from "../../getCharacterLabel.js";

const CharacterCard = ({ character, imageUrl }) => {
    const { lore, perks } = character;
    const name = getCharacterLabel(character);

    return (
        <div className={styles.card}>
            <div className={styles.centerer}>
                {imageUrl && (
                    <img src={imageUrl} alt={name} className={styles.image} />
                )}
                <div className={styles.header}>
                    <h2 className={styles.title}>{name}</h2>
                </div>
                {lore?.trim() && <p className={styles.description}>{lore}</p>}
            </div>
            <div className={styles.perksSection}>
                <h3 className={styles.perksTitle}>Перки</h3>
                <PerkList perks={perks} />
            </div>
        </div>
    );
};

export default CharacterCard;
