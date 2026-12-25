import {useEffect, useState} from "react";
import {useNotification} from "../../../shared/notifications/NotificationProvider.jsx";
import {getFavoriteBuilds, setBuildFavorite} from "../api/buildApi.js";

export function useFavoriteBuilds(side, favoritesOnly, reloadTable) {
    const { addNotification } = useNotification();
    const [favoriteIds, setFavoriteIds] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        if (favoritesOnly || favoriteIds !== null || loadFailed) return;

        const controller = new AbortController();
        const { signal } = controller;
        const loadFavorites = async () => {
            try {
                const builds = await getFavoriteBuilds(side, signal);
                if (!signal.aborted) setFavoriteIds(builds.map(build => build.id));
            } catch {
                if (!signal.aborted) setLoadFailed(true);
            }
        };

        loadFavorites();
        return () => controller.abort();
    }, [side, favoritesOnly, favoriteIds, loadFailed]);

    const isFavorite = (id) => favoritesOnly || favoriteIds?.includes(id);

    const toggleFavorite = async (id) => {
        const favorite = !isFavorite(id);
        setIsSaving(true);
        try {
            await setBuildFavorite(side, id, favorite);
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
