import styles from './BuildTagList.module.css'; // Подключим стили

function BuildTagList({tags, onAddTag, pendingTags}) {
    const counts = new Map();
    for (const tag of tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }

    return (
        <div className={styles.tagList}>
            {Array.from(counts, ([tag, count]) => (
                <div key={tag} className={styles.tag}>
                    <span className={styles.tagCount}>{count}</span>
                    <span className={styles.tagText}>{tag}</span>
                    <button
                        type="button"
                        aria-label={`Добавить ещё один тег «${tag}»`}
                        disabled={pendingTags.includes(tag)}
                        onClick={() => onAddTag(tag)}
                    >
                        +1
                    </button>
                </div>
            ))}
        </div>
    );
}

export default BuildTagList;
