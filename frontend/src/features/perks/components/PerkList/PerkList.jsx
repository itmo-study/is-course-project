import React from 'react';
import styles from './PerkList.module.css';
import PerkCard from "../PerkCard/PerkCard.jsx";

const PerkList = ({ perks }) => {
    if (!perks || perks.length === 0) {
        return <p>Перки отсутствуют</p>
    }

    return (
        <div className={styles.perkContainer}>
            {perks.map((perk, index) => (
                <PerkCard key={index} perk={perk} />
            ))}
        </div>
    );
};

export default PerkList;
