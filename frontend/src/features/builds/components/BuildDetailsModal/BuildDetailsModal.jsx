import React, {useEffect, useState} from "react";
import Modal from "../../../../shared/ui/Modal/Modal.jsx";
import BuildCard from "../BuildCard/BuildCard.jsx";
import BuildTagList from "../BuildTagList/BuildTagList.jsx";
import {addBuildTag, getBuildTags, getUserBuildRating, updateUserBuildRating} from "../../api/buildApi.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

const BuildDetailsModal = ({ build, side, onClose, onRatingChange }) => {
    const { addNotification } = useNotification();

    const [tagInput, setTagInput] = useState("");
    const [buildTags, setBuildTags] = useState(null);
    const [refreshToggle, setRefreshToggle] = useState(true);
    const [userBuildRating, setUserBuildRating] = useState(null);

    const postTag = async (tag) => {
        try {
            await addBuildTag(side, build.id, tag);
            setRefreshToggle(prev => !prev);
        } catch (error) {
            addNotification(error.message, "error");
            console.error(error);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const loadDetails = async (fetchDetails, setDetails) => {
            try {
                const details = await fetchDetails(side, build.id, signal);
                if (!signal.aborted) setDetails(details);
            } catch (error) {
                if (!signal.aborted) console.error(error);
            }
        };

        loadDetails(getBuildTags, setBuildTags);
        loadDetails(getUserBuildRating, setUserBuildRating);
        return () => controller.abort();
    }, [build.id, refreshToggle, side]);

    return (
        <Modal isOpen setIsOpen={onClose}>
            <BuildCard
                build={build}
                characterRole={side}
            />

            <h2>Комментарии</h2>

            {
                // TODO: оптимистичное обновление для тегов можно сделать
                buildTags && (
                    <BuildTagList
                        buildTags={buildTags}
                        onTagClick={postTag}
                    />
                )
            }
            {/* глюк с этой строчкой ниже при повторном клике */}
            {
                !buildTags && <p>Данные отсутствуют!</p>
            }
            {
                buildTags !== null && buildTags.length === 0 && <p>Комментарии отсутствуют!</p>
            }
            {
                buildTags && (
                    <>
                        <select
                            value={userBuildRating?.rating || 0}
                            onClick={(e) => {
                                e.stopPropagation();
                            }}
                            onChange={async (e) => {
                                const newRating = e.target.value;
                                try {
                                    await updateUserBuildRating(side, build.id, newRating);
                                    onRatingChange();
                                } catch (error) {
                                    console.error("Ошибка при обновлении рейтинга:", error);
                                } finally {
                                    setRefreshToggle(prev => !prev);
                                }
                            }}
                        >
                            <option disabled value={0}>0</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                <option key={num} value={num}>{num}</option>
                            ))}
                        </select>
                        <input type="text" placeholder="от 3 до 10 символов" onChange={(e) => {
                            setTagInput(e.target.value);
                        }}/>
                        <button className="primaryButton" onClick={() => postTag(tagInput)}>
                            Отправить
                        </button>
                        <br/>
                    </>
                )
            }

            <button onClick={onClose}>Закрыть</button>
        </Modal>
    );
};

export default BuildDetailsModal;
