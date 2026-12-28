import {useEffect, useRef, useState} from 'react';
import styles from './DiceRoller.module.css';
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import {httpClient} from "../../../../shared/api/httpClient.js";

const minRollDurationMs = 1000;

const DiceRoller = () => {
    const { addNotification } = useNotification();

    const [isRolling, setIsRolling] = useState(false);
    const [result, setResult] = useState(null);
    const request = useRef(null);
    const timer = useRef(null);

    useEffect(() => {
        return () => {
            request.current?.abort();
            clearTimeout(timer.current);
        };
    }, []);

    const rollDice = async () => {
        if (request.current) return;
        const controller = new AbortController();
        request.current = controller;
        const {signal} = controller;
        setIsRolling(true);
        setResult(null);

        try {
            const animation = new Promise(resolve => {
                timer.current = setTimeout(resolve, minRollDurationMs);
            });
            const [data] = await Promise.all([
                httpClient.get("/external/roll-dice", {
                    params: { amount: 1, "max-value": 20 },
                    signal
                }),
                animation
            ]);
            if (!signal.aborted) setResult(data.result);
        } catch (error) {
            if (!signal.aborted) addNotification(error.message, "error");
        } finally {
            clearTimeout(timer.current);
            request.current = null;
            if (!signal.aborted) setIsRolling(false);
        }
    };

    return (
        <div className={styles.diceRoller}>
            <h1>Бросок кубика</h1>
            <button className="primaryButton" onClick={rollDice} disabled={isRolling}>
                {isRolling ? 'Бросаем…' : 'Бросить'}
            </button>
            <div className={styles.diceContainer}>
                <div className={`${styles.dice} ${isRolling ? styles.rolling : ""}`}>
                    {isRolling ? '?' : result || '?'}
                </div>

            </div>
            {result && !isRolling && <p className={styles.result}>Результат: {result}</p>}
        </div>
    );
};

export default DiceRoller;
