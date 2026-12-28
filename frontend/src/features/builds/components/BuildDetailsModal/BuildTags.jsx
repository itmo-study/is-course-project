import {useState} from "react";
import {addBuildTag, getBuildTags} from "../../api/buildApi.js";
import {useBuildDetail} from "../../hooks/useBuildDetail.js";
import BuildTagList from "../BuildTagList/BuildTagList.jsx";
import styles from "./BuildDetailsModal.module.css";

const maxTagLength = 255;

async function loadTags(side, buildId, signal) {
    const tags = await getBuildTags(side, buildId, signal);
    return tags.map(item => item.tag);
}

function BuildTags({side, buildId}) {
    const {data: tags, setData: setTags, isLoading, error, retry} =
        useBuildDetail(loadTags, side, buildId);
    const [tagInput, setTagInput] = useState("");
    const [pendingTags, setPendingTags] = useState([]);
    const [saveError, setSaveError] = useState("");
    const newTag = tagInput.trim();

    const postTag = async tag => {
        if (!tag || pendingTags.includes(tag)) return false;
        setPendingTags(pending => [...pending, tag]);
        setSaveError("");
        try {
            await addBuildTag(side, buildId, tag);
            setTags(previous => [...previous, tag]);
            return true;
        } catch (error) {
            setSaveError(`Не удалось добавить тег «${tag}». ${error.message}`);
            return false;
        } finally {
            setPendingTags(pending => pending.filter(item => item !== tag));
        }
    };

    const submitTag = async event => {
        event.preventDefault();
        if (await postTag(newTag)) {
            setTagInput(current => current.trim() === newTag ? "" : current);
        }
    };

    if (isLoading) return <p>Загрузка тегов…</p>;
    if (error) {
        return (
            <p className={styles.error}>
                Не удалось загрузить теги. {error}{" "}
                <button onClick={retry}>Повторить</button>
            </p>
        );
    }

    return (
        <>
            {tags.length === 0
                ? <p className={styles.hint}>Тегов пока нет.</p>
                : <BuildTagList tags={tags} onAddTag={postTag} pendingTags={pendingTags} />}
            <form className={styles.tagForm} onSubmit={submitTag}>
                <input
                    type="text"
                    aria-label="Новый тег"
                    placeholder="Новый тег"
                    maxLength={maxTagLength}
                    value={tagInput}
                    onChange={event => setTagInput(event.target.value)}
                />
                <button type="submit" disabled={!newTag || pendingTags.includes(newTag)}>
                    Добавить
                </button>
            </form>
            {saveError && <p className={styles.error}>{saveError}</p>}
        </>
    );
}

export default BuildTags;
