import React from 'react';
import DlcCard from '../DlcCard/DlcCard.jsx';
import styles from './DlcList.module.css';

// Компонент списка карточек
const DlcList = ({ dlcs }) => {
    return (
        <div className={styles.listContainer}>
            {dlcs.map(dlc => (
                <DlcCard key={dlc.id} dlc={dlc} />
            ))}
        </div>
    );
};

export default DlcList;
