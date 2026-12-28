import {useState} from "react";
import {getUserBuildRating, updateUserBuildRating} from "../../api/buildApi.js";
import {useBuildDetail} from "../../hooks/useBuildDetail.js";
import styles from "./BuildDetailsModal.module.css";

const ratings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

async function loadRating(side, buildId, signal) {
    const data = await getUserBuildRating(side, buildId, signal);
    return data?.rating ?? null;
}

function BuildRating({side, buildId, onRatingChange}) {
    const {data: rating, setData: setRating, isLoading, error, retry} =
        useBuildDetail(loadRating, side, buildId);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const saveRating = async value => {
        if (isSaving || value === rating) return;
        setIsSaving(true);
        setSaveError("");
        try {
            await updateUserBuildRating(side, buildId, value);
            setRating(value);
            onRatingChange();
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <p>Загрузка оценки…</p>;
    if (error) {
        return (
            <p className={styles.error}>
                Не удалось загрузить оценку. {error}{" "}
                <button onClick={retry}>Повторить</button>
            </p>
        );
    }

    return (
        <>
            <div className={styles.ratings} role="group" aria-label="Ваша оценка" aria-busy={isSaving}>
                {ratings.map(value => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={value === rating}
                        aria-disabled={isSaving || value === rating}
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

export default BuildRating;
