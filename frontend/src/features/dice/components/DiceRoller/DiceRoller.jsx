import React, { useState } from 'react';
import styles from './DiceRoller.module.css';
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import {useData} from "../../../catalog/context/DataProvider.jsx";

const DiceRoller = () => {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";

    const { BASE_URL } = useData();

    const { addNotification } = useNotification();

    const [isRolling, setIsRolling] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const rollDice = async () => {
        setIsRolling(true);
        setResult(null);
        setError(null);

        try {
            const response = await fetch(
                `${BASE_URL}/external/roll-dice?amount=1&max-value=20`, {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                    }
                }
            );
            const data = await response.json();

            if (data.status === 'SUCCESS') {
                setTimeout(() => {
                    setIsRolling(false);
                    setResult(data.data.result);
                }, 1000);
            } else {
                throw new Error(data.message || 'Unknown error');
            }
        } catch (err) {
            setIsRolling(false);
            setError(err.message);
            addNotification(err.message, "error");
        }
    };

    return (
        <div className={styles.diceRoller}>
            <h1>Roll the Dice!</h1>
            <button className={styles.button} onClick={rollDice} disabled={isRolling}>
                {isRolling ? 'Rolling...' : 'Roll'}
            </button>
            <div className={styles.diceContainer}>
                <div className={`${styles.dice} ${isRolling ? styles.rolling : ""}`}>
                    {isRolling ? '?' : result || '?'}
                </div>

            </div>
            {error && <p className={styles.error}>Error: {error}</p>}
            {result && !isRolling && <p className={styles.result}>Result: {result}</p>}
        </div>
    );
};

export default DiceRoller;