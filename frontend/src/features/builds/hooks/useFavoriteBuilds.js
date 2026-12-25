import {useEffect, useState} from "react";
import {useNotification} from "../../../shared/notifications/NotificationProvider.jsx";
import {getFavoriteBuilds, setBuildFavorite} from "../api/buildApi.js";

export function useFavoriteBuilds(favoritesUrl, favoritesOnly, reloadTable) {
    const { addNotification } = useNotification();
    const [favoriteIds, setFavoriteIds] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        if (favoritesOnly || favoriteIds !== null || loadFailed) return;

        const controller = new AbortController();
        getFavoriteBuilds(favoritesUrl, controller.signal)
            .then(builds => setFavoriteIds(builds.map(build => build.id)))
            .catch(() => {
                if (!controller.signal.aborted) setLoadFailed(true);
            });

        return () => controller.abort();
    }, [favoritesUrl, favoritesOnly, favoriteIds, loadFailed]);

    const isFavorite = (id) => favoritesOnly || favoriteIds?.includes(id);

    const toggleFavorite = async (id) => {
        const favorite = !isFavorite(id);
        setIsSaving(true);
        try {
            await setBuildFavorite(favoritesUrl, id, favorite);
            if (!favoritesOnly) {
                setFavoriteIds(ids => favorite ? [...ids, id] : ids.filter(value => value !== id));
            }
        } catch (error) {
            addNotification(error.message, "error");
            // Рефетч при ошибке перенесён из глобального компонента в таблицу
            if (!favoritesOnly) setFavoriteIds(null);
        } finally {
            if (favoritesOnly) reloadTable();
            setIsSaving(false);
        }
    };

    return {
        isFavorite,
        toggleFavorite,
        disabled: isSaving || (!favoritesOnly && favoriteIds === null),
        loadFailed,
        retry: () => setLoadFailed(false)
    };
}
