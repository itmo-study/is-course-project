import styles from "./ProfileCard.module.css";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../shared/session/AuthContext.js";

function ProfileCard() {
    const { username } = useAuth(); // Предполагается, что useAuth возвращает username
    const navigate = useNavigate();

    const handleEditClick = () => {
        navigate("/forbidden");
    };

    const handleStatsClick = () => {
        navigate("/forbidden");
    };

    const description = "Пользователь пока не добавил описание.";

    return (
        <div className={styles.profileContainer}>
            <div className={styles.profilePhoto}></div>
            <div className={styles.profileInfo}>
                <h2 className={styles.profileName}>{username || "Пользователь"}</h2>
                <div className={styles.profileDescription} title={description}>
                    {description}
                </div>
                <div className={styles.profileActions}>
                    <button className={styles.editButton} onClick={handleEditClick}>
                        Изменить профиль
                    </button>
                    <button className={styles.statsButton} onClick={handleStatsClick}>
                        Статистика
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProfileCard;
