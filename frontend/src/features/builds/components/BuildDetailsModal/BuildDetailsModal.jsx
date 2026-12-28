import Modal from "../../../../shared/ui/Modal/Modal.jsx";
import BuildCard from "../BuildCard/BuildCard.jsx";
import BuildRating from "./BuildRating.jsx";
import BuildTags from "./BuildTags.jsx";
import styles from "./BuildDetailsModal.module.css";

function BuildDetailsModal({build, side, onClose, onRatingChange, refreshError}) {
    return (
        <Modal isOpen setIsOpen={onClose}>
            <div className={styles.details}>
                <BuildCard build={build} characterRole={side} isNew={false} />
                {refreshError && (
                    <p className={styles.error}>
                        Не удалось обновить статистику. <button onClick={onRatingChange}>Повторить</button>
                    </p>
                )}
                <section>
                    <h3>Ваша оценка</h3>
                    <BuildRating side={side} buildId={build.id} onRatingChange={onRatingChange} />
                </section>
                <section>
                    <h3>Теги</h3>
                    <BuildTags side={side} buildId={build.id} />
                </section>
                <button className={styles.close} onClick={onClose}>Закрыть</button>
            </div>
        </Modal>
    );
}

export default BuildDetailsModal;
