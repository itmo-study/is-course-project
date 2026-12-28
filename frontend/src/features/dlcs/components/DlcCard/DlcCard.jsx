import React from 'react';
import { Link } from 'react-router-dom';
import styles from './DlcCard.module.css'; // Импорт стилей
import {dlcDescriptions} from "../../descriptions.ru.js";
import {getCharacterLabel} from "../../../characters/getCharacterLabel.js";

const DlcCard = ({ dlc }) => {
    const isBaseGame = dlc.id === 0;
    const description = dlcDescriptions[dlc.name] ?? dlc.description;

    // Преобразуем дату из массива [год, месяц, день] в читаемый формат
    const releaseDate = new Date(dlc.releaseDate[0], dlc.releaseDate[1] - 1, dlc.releaseDate[2]).toLocaleDateString("ru-RU");

    return (
        <div className={styles.card}>
            <h2 className={styles.title}>{isBaseGame ? "Базовая игра" : dlc.name}</h2>
            {!isBaseGame && (
                <>
                    <p className={styles.releaseDate}>
                        <strong>Дата выхода:</strong> {releaseDate}
                    </p>
                    <p className={styles.description}>{description || "Описание отсутствует."}</p>
                </>
            )}

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Выжившие</h3>
                {dlc.survivors && dlc.survivors.length > 0 ? (
                    <ul className={styles.list}>
                        {dlc.survivors.map((survivor, index) => (
                            <li key={index} className={styles.listItem}>
                                <Link
                                    to={`/character/${survivor.name}`}
                                    className={styles.link}
                                    state={{character: survivor, who: "survivor"}}
                                >
                                    {getCharacterLabel(survivor)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.noData}>Нет выживших</p>
                )}
            </div>

            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Убийцы</h3>
                {dlc.killers && dlc.killers.length > 0 ? (
                    <ul className={styles.list}>
                        {dlc.killers.map((killer, index) => (
                            <li key={index} className={styles.listItem}>
                                <Link
                                    to={`/character/${killer.name}`}
                                    className={styles.link}
                                    state={{character: killer, who: "killer"}}
                                >
                                    {getCharacterLabel(killer)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.noData}>Нет убийц</p>
                )}
            </div>
        </div>
    );
};

export default DlcCard;
