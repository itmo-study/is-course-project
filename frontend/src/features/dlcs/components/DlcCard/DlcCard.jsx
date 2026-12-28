import styles from './DlcCard.module.css'; // Импорт стилей
import {dlcDescriptions} from "../../descriptions.ru.js";
import CharacterLink from "../../../characters/components/CharacterLink.jsx";

function CharacterList({label, side, characters}) {
    if (!characters.length) return null;

    return (
        <div className={styles.characters}>
            <strong>{label}</strong>
            {characters.map(character => (
                <CharacterLink key={character.id} side={side} character={character} />
            ))}
        </div>
    );
}

function DlcCard({dlc}) {
    const description = dlcDescriptions[dlc.name] ?? dlc.description;

    // Преобразуем дату из массива [год, месяц, день] в читаемый формат
    const [year, month, day] = dlc.releaseDate;
    const releaseDate = new Date(year, month - 1, day).toLocaleDateString("ru-RU");

    return (
        <details className={styles.card}>
            <summary>
                {dlc.id !== 0 && <span className={styles.date}>{releaseDate}</span>}
                {dlc.name}
            </summary>
            <div className={styles.content}>
                <CharacterList label="Убийцы" side="killer" characters={dlc.killers} />
                <CharacterList label="Выжившие" side="survivor" characters={dlc.survivors} />
                {description && <p>{description}</p>}
            </div>
        </details>
    );
}

export default DlcCard;
