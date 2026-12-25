import React, { createContext, useState, useEffect, useContext } from "react";
import {BASE_URL, httpClient} from "../../../shared/api/httpClient.js";

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [dlcs, setDlcs] = useState(null);

    const [survivorPerks, setSurvivorPerks] = useState([]);
    const [killerPerks, setKillerPerks] = useState([]);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        httpClient.get("/dlc", { signal })
            .then(items => {
                if (signal.aborted) return;
                setDlcs(items);
                setSurvivorPerks(items.flatMap(dlc => dlc.survivors.flatMap(survivor => survivor.perks)));
                setKillerPerks(items.flatMap(dlc => dlc.killers.flatMap(killer => killer.perks)));
            })
            .catch(error => {
                if (!signal.aborted) console.error(error);
            });

        return () => controller.abort();
    }, []);

    return (
        <DataContext.Provider value={{
            BASE_URL,
            dlcs,
            survivorPerks, killerPerks
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
