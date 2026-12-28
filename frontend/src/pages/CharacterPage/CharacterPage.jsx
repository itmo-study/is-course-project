import {Link, useParams} from "react-router-dom";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import CharacterCard from "../../features/characters/components/CharacterCard/CharacterCard.jsx";
import killerImage from "../../assets/images/killer-placeholder.png";
import survivorImage from "../../assets/images/survivor-placeholder.png";
import styles from "./CharacterPage.module.css";

function CharacterPage() {
    const {side, id, text} = useParams();
    const {killers, survivors, isLoading, error, loadCatalog} = useData();

    if (isLoading) return <p>Загрузка персонажа…</p>;
    if (error) {
        return (
            <p>
                Не удалось загрузить каталог. {error}{" "}
                <button onClick={loadCatalog}>Повторить</button>
            </p>
        );
    }

    const killer = text
        ? killers.find(item => item.name === text)
        : side === "killer" && killers.find(item => String(item.id) === id);
    const survivor = text
        ? survivors.find(item => item.name === text)
        : side === "survivor" && survivors.find(item => String(item.id) === id);

    if (killer && survivor) {
        return (
            <p>
                Выберите сторону: <Link to={`/character/killer/${killer.id}`}>Убийца</Link>
                {" или "}<Link to={`/character/survivor/${survivor.id}`}>Выживший</Link>
            </p>
        );
    }

    const character = killer || survivor;
    if (!character) return <p>Персонаж не найден. <Link to="/">Вернуться в каталог</Link></p>;

    return (
        <div className={styles.wrapper}>
            <CharacterCard character={character} imageUrl={killer ? killerImage : survivorImage} />
        </div>
    );
}

export default CharacterPage;
