import {useState} from "react";
import Modal from "../../../../shared/ui/Modal/Modal.jsx";
import BuildCard from "../BuildCard/BuildCard.jsx";
import BuildTagList from "../BuildTagList/BuildTagList.jsx";
import {addBuildTag, getBuildTags, getUserBuildRating, updateUserBuildRating} from "../../api/buildApi.js";
import {useBuildDetail} from "../../hooks/useBuildDetail.js";
import styles from "./BuildDetailsModal.module.css";

const ratings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const maxTagLength = 255;

function BuildRating({side, buildId, onRatingChange}) {
    const rating = useBuildDetail(getUserBuildRating, side, buildId);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const saveRating = async value => {
        if (isSaving || value === rating.data?.rating) return;
        setIsSaving(true);
        setSaveError("");
        try {
            await updateUserBuildRating(side, buildId, value);
            rating.setData({...rating.data, rating: value});
            onRatingChange();
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (rating.isLoading) return <p>Загрузка оценки…</p>;
    if (rating.error) {
        return (
            <p className={styles.error}>
                Не удалось загрузить оценку. {rating.error}{" "}
                <button onClick={rating.reload}>Повторить</button>
            </p>
        );
    }

    return (
        <>
            <div className={styles.ratings} role="group" aria-label="Ваша оценка">
                {ratings.map(value => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={value === rating.data?.rating}
                        disabled={isSaving}
                        onClick={() => saveRating(value)}
                    >
                        {value}
                    </button>
                ))}
            </div>
            {saveError
                ? <p className={styles.error}>Не удалось сохранить оценку. {saveError}</p>
                : <p className={styles.hint}>{isSaving ? "Сохранение…" : "Оценка сохраняется автоматически."}</p>}
        </>
    );
}

function BuildTags({side, buildId}) {
    const tags = useBuildDetail(getBuildTags, side, buildId);
    const [tagInput, setTagInput] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const isBusy = isSaving || tags.isLoading;
    const postTag = async (tag, clearInput = false) => {
        if (isBusy || !tag.trim() || tag.length > maxTagLength) return;
        setIsSaving(true);
        setSaveError("");
        try {
            await addBuildTag(side, buildId, tag);
            if (clearInput) setTagInput("");
            tags.reload();
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const submitTag = event => {
        event.preventDefault();
        postTag(tagInput.trim(), true);
    };

    return (
        <>
            {tags.isLoading && !tags.data && <p>Загрузка тегов…</p>}
            {tags.error && (
                <p className={styles.error}>
                    Не удалось загрузить теги. {tags.error}{" "}
                    <button onClick={tags.reload} disabled={isSaving}>Повторить</button>
                </p>
            )}
            {tags.data?.length === 0 && <p className={styles.hint}>Тегов пока нет.</p>}
            {tags.data?.length > 0 && (
                <BuildTagList buildTags={tags.data} onAddTag={postTag} disabled={isBusy} />
            )}
            <form className={styles.tagForm} onSubmit={submitTag}>
                <input
                    type="text"
                    aria-label="Новый тег"
                    placeholder="Новый тег"
                    maxLength={maxTagLength}
                    value={tagInput}
                    disabled={isSaving}
                    onChange={event => setTagInput(event.target.value)}
                />
                <button type="submit" disabled={isBusy || !tagInput.trim()}>
                    Добавить
                </button>
            </form>
            {saveError && <p className={styles.error}>Не удалось добавить тег. {saveError}</p>}
        </>
    );
}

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
