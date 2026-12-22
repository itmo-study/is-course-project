import React, {useEffect, useState} from "react";
import Modal from "../../../../shared/ui/Modal/Modal.jsx";
import BuildCard from "../BuildCard/BuildCard.jsx";
import BuildTagList from "../BuildTagList/BuildTagList.jsx";
import {useData} from "../../../catalog/context/DataProvider.jsx";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

const BuildDetailsModal = ({ build, side, onClose, onRatingChange }) => {
    const { BASE_URL } = useData();
    const { addNotification } = useNotification();

    const [tagInput, setTagInput] = useState("");
    const [buildTags, setBuildTags] = useState(null);
    const [refreshToggle, setRefreshToggle] = useState(true);
    const [userBuildRating, setUserBuildRating] = useState(null);

    const postTag = async (tag) => {
        try {
            const response = await fetch(`${BASE_URL}/tag/build/${side}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                },
                body: JSON.stringify({build: {id: build.id}, tag: tag}),
            })
            const json = await response.json();

            if (json.status !== "SUCCESS") {
                throw new Error(json.details);
            }

            setRefreshToggle(prev => !prev);
        } catch (error) {
            addNotification(error.message, "error");
            console.error(error);
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${BASE_URL}/tag/build/${side}?build=${build.id}`, {
                    method: "GET",
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                    }
                })
                const json = await response.json();
                setBuildTags(json.data);
            } catch (error) {
                console.error(error);
            }
        }
        fetchData();

        const fetchUserBuildRating = async () => {
            try {
                const response = await fetch(`${BASE_URL}/build/${side}/rating?build=${build.id}`, {
                    method: "GET",
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                    }
                })
                const json = await response.json();
                setUserBuildRating(json.data);
            } catch (error) {
                console.error(error);
            }
        }
        fetchUserBuildRating();
    }, [build, refreshToggle, side, BASE_URL]);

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
                                    const response = await fetch(
                                        `${BASE_URL}/build/${side}/${build.id}/rating?rating=${newRating}`,
                                        {
                                            method: "PATCH",
                                            // headers: { "Content-Type": "application/json" },
                                            // body: JSON.stringify({ rating: newRating })
                                            headers: {
                                                'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                                            }
                                        }
                                    );
                                    const result = await response.json();
                                    if (result.status === "SUCCESS") {
                                        onRatingChange(prev => !prev);
                                    }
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
                        <button onClick={() => postTag(tagInput)}>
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
