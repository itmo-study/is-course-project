import {Link, useParams} from "react-router-dom";
import {useData} from "../../features/catalog/context/DataProvider.jsx";
import CharacterCard from "../../features/characters/components/CharacterCard/CharacterCard.jsx";
import killerImage from "../../assets/images/killer-placeholder.png";
import survivorImage from "../../assets/images/survivor-placeholder.png";
import styles from "./CharacterPage.module.css";

function CharacterPage() {
    const {side, id} = useParams();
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

    const characters = side === "killer" ? killers : side === "survivor" ? survivors : [];
    const character = characters.find(item => String(item.id) === id);
    if (!character) return <p>Персонаж не найден. <Link to="/">Вернуться в каталог</Link></p>;

    return (
        <div className={styles.wrapper}>
            <CharacterCard character={character} imageUrl={side === "killer" ? killerImage : survivorImage} />
        </div>
    );
}

export default CharacterPage;
