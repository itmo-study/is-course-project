import {useEffect, useState} from "react";
import {useNotification} from "../../../shared/notifications/NotificationProvider.jsx";
import {getFavoriteBuildIds, setBuildFavorite} from "../api/buildApi.js";

export function useFavoriteBuilds(side, favoritesOnly, reloadTable) {
    const { addNotification } = useNotification();
    const [favoriteIds, setFavoriteIds] = useState(null);
    const [pendingIds, setPendingIds] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        if (favoritesOnly || favoriteIds !== null || loadFailed || pendingIds.length) return;

        const controller = new AbortController();
        const { signal } = controller;
        const loadFavorites = async () => {
            try {
                const ids = await getFavoriteBuildIds(side, signal);
                if (!signal.aborted) setFavoriteIds(ids);
            } catch {
                if (!signal.aborted) setLoadFailed(true);
            }
        };

        loadFavorites();
        return () => controller.abort();
    }, [side, favoritesOnly, favoriteIds, loadFailed, pendingIds.length]);

    const isFavorite = (id) => favoritesOnly || favoriteIds?.includes(id);
    const isDisabled = (id) => pendingIds.includes(id) || (!favoritesOnly && favoriteIds === null);

    const toggleFavorite = async (id) => {
        if (isDisabled(id)) return;
        const favorite = !isFavorite(id);
        setPendingIds(ids => [...ids, id]);
        try {
            await setBuildFavorite(side, id, favorite);
            if (!favoritesOnly) {
                setFavoriteIds(ids => {
                    if (ids === null) return null;
                    return favorite ? [...ids, id] : ids.filter(value => value !== id);
                });
            }
        } catch (error) {
            addNotification(error.message, "error");
            // Рефетч при ошибке перенесён из глобального компонента в таблицу
            if (!favoritesOnly) setFavoriteIds(null);
        } finally {
            if (favoritesOnly) reloadTable();
            setPendingIds(ids => ids.filter(value => value !== id));
        }
    };

    return {
        isFavorite,
        toggleFavorite,
        isDisabled,
        loadFailed,
        retry: () => setLoadFailed(false)
    };
}
