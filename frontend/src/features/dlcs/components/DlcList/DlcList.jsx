import React from 'react';
import DlcCard from '../DlcCard/DlcCard.jsx';
import styles from './DlcList.module.css';

// Компонент списка карточек
const DlcList = ({ dlcs }) => {
    return (
        <div className={styles.listContainer}>
            {dlcs && dlcs.map((dlc, index) => (
                <DlcCard key={index} dlc={dlc} />
            ))}
        </div>
    );
};

export default DlcList;