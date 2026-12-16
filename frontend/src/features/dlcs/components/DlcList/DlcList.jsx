import React from 'react';
import DlcCard from '../DlcCard/DlcCard.jsx';
import styles from './DlcList.module.css';

// Компонент списка карточек
const DlcList = ({ data }) => {
    return (
        <div className={styles.listContainer}>
            {data && data.map((dlc, index) => (
                <DlcCard key={index} dlc={dlc} />
            ))}
        </div>
    );
};

export default DlcList;