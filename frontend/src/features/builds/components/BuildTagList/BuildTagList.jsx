import React, { useEffect, useState } from 'react';
import styles from './BuildTagList.module.css'; // Подключим стили

const BuildTagList = ({ buildTags, onTagClick }) => {
    const [tagCounts, setTagCounts] = useState({});

    useEffect(() => {
        const counts = buildTags.reduce((acc, item) => {
            const tag = item.tag;
            acc[tag] = (acc[tag] || 0) + 1;
            return acc;
        }, {});
        setTagCounts(counts);
    }, [buildTags]);

    return (
        <div className={styles.tagList}>
            {
                Object.entries(tagCounts).map(([tag, count]) => (
                    <span
                        key={tag}
                        className={styles.tag}
                        onClick={() => onTagClick(tag)}
                    >
                        <span className={styles.tagCount}>{count}</span>
                        <span className={styles.tagText}>{tag}</span>
                    </span>
                ))
            }
        </div>
    );
};

export default BuildTagList;
