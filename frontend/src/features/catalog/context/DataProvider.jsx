import React, { createContext, useState, useEffect, useContext } from "react";

const DataContext = createContext();

const BASE_URL = "/api";

export const DataProvider = ({ children }) => {
    const [dlcs, setDlcs] = useState(null);

    const [areDlcsLoaded, setAreDlcsLoaded] = useState(false);

    const DLC_URL = `${BASE_URL}/dlc`;

    const [survivorPerks, setSurvivorPerks] = useState([]);
    const [killerPerks, setKillerPerks] = useState([]);
    // ------
    const [favoriteSurvivorBuilds, setFavoriteSurvivorBuilds] = useState([]);
    const [favoriteKillerBuilds, setFavoriteKillerBuilds] = useState([]);

    const [areFavoriteBuildsLoaded, setAreFavoriteBuildsLoaded] = useState(false);

    const FAVORITE_SURVIVOR_BUILDS_URL = `${BASE_URL}/favorites/build/survivor`;
    const FAVORITE_KILLER_BUILDS_URL = `${BASE_URL}/favorites/build/killer`;

    const [favoriteSurvivorBuildIds, setFavoriteSurvivorBuildIds] = useState([]);
    const [favoriteKillerBuildIds, setFavoriteKillerBuildIds] = useState([]);
    // ------
    const [ratedSurvivorBuilds, setRatedSurvivorBuilds] = useState([]);
    const [ratedKillerBuilds, setRatedKillerBuilds] = useState([]);

    const [areRatedBuildsLoaded, setAreRatedBuildsLoaded] = useState(false);

    // TODO: rating -> ratings
    const RATED_SURVIVOR_BUILDS_URL = `${BASE_URL}/build/survivor/ratings`;
    const RATED_KILLER_BUILDS_URL = `${BASE_URL}/build/killer/ratings`;


    useEffect(() => {
        console.log(favoriteKillerBuildIds);
    }, [favoriteKillerBuildIds])

    useEffect(() => {
        console.log("Загрузка перков")
        console.log("Перки Выживших: ", survivorPerks)
        console.log("Перки Убийц: ", killerPerks)
        const fetchData  = async () => {
            if (!areDlcsLoaded) {
                await fetch(DLC_URL, {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                    }
                })
                    .then((res) => res.json())
                    .then((result) => {
                        setDlcs(result.data);
                        setAreDlcsLoaded(true);
                        return result.data;
                    })
                    .then((result) => {
                        for(const dlc of result) {
                            for(const survivor of dlc.survivors) {
                                for(const perk of survivor.perks) {
                                    setSurvivorPerks((prev) => [...prev, perk]);
                                }
                            }
                            for(const killer of dlc.killers) {
                                for(const perk of killer.perks) {
                                    setKillerPerks((prev) => [...prev, perk]);
                                }
                            }
                        }
                    })
                    .catch(console.error);
            }
        }
        fetchData();
    }, [areDlcsLoaded]);

    useEffect(() => {
        const fetchFavoriteBuilds = async () => {
            try {
                const [survivorResponse, killerResponse] = await Promise.all([
                    fetch(FAVORITE_SURVIVOR_BUILDS_URL, {
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                        }
                    }).then(res => res.json()),
                    fetch(FAVORITE_KILLER_BUILDS_URL, {
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                        }
                    }).then(res => res.json())
                ]);

                if (survivorResponse.status !== 'SUCCESS') throw new Error('Survivor fetch failed');
                if (killerResponse.status !== 'SUCCESS') throw new Error('Killer fetch failed');

                const survivorBuilds = Array.isArray(survivorResponse.data) ? survivorResponse.data : [];
                const killerBuilds = Array.isArray(killerResponse.data) ? killerResponse.data : [];

                setFavoriteSurvivorBuilds(survivorBuilds);
                setFavoriteSurvivorBuildIds(survivorBuilds.map(build => Number(build.id)));
                setFavoriteKillerBuilds(killerBuilds);
                setFavoriteKillerBuildIds(killerBuilds.map(build => Number(build.id)));
            } catch (error) {
                console.error('Error fetching favorite builds:', error);
                setFavoriteSurvivorBuilds([]);
                setFavoriteSurvivorBuildIds([]);
                setFavoriteKillerBuilds([]);
                setFavoriteKillerBuildIds([]);
            } finally {
                setAreFavoriteBuildsLoaded(true);
            }
        };

        if (!areFavoriteBuildsLoaded) fetchFavoriteBuilds();
    }, [areFavoriteBuildsLoaded]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [survivorResponse, killerResponse] = await Promise.all([
                    fetch(RATED_SURVIVOR_BUILDS_URL, {
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                        }
                    }).then(res => res.json()),
                    fetch(RATED_KILLER_BUILDS_URL, {
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('session-token')}`
                        }
                    }).then(res => res.json())
                ]);

                if (survivorResponse.status !== 'SUCCESS') throw new Error('Survivor fetch failed');
                if (killerResponse.status !== 'SUCCESS') throw new Error('Killer fetch failed');

                const survivorBuilds = Array.isArray(survivorResponse.data) ? survivorResponse.data : [];
                const killerBuilds = Array.isArray(killerResponse.data) ? killerResponse.data : [];

                setRatedSurvivorBuilds(survivorBuilds);
                setRatedKillerBuilds(killerBuilds);
            } catch (error) {
                console.error('Error fetching rated builds:', error);
                setRatedKillerBuilds([]);
                setRatedSurvivorBuilds([]);
            } finally {
                setAreRatedBuildsLoaded(true);
            }
        }

        if(!areRatedBuildsLoaded) fetchData();
    }, [areRatedBuildsLoaded]);

    return (
        <DataContext.Provider value={{
            BASE_URL,
            dlcs,
            survivorPerks, killerPerks,
            favoriteSurvivorBuildIds, setFavoriteSurvivorBuildIds, favoriteKillerBuildIds, setFavoriteKillerBuildIds, setAreFavoriteBuildsLoaded,
            ratedSurvivorBuilds, ratedKillerBuilds, areRatedBuildsLoaded, setAreRatedBuildsLoaded
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
