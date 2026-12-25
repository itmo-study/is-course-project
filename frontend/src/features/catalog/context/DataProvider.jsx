import React, { createContext, useState, useEffect, useContext } from "react";
import {httpClient} from "../../../shared/api/httpClient.js";

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [dlcs, setDlcs] = useState(null);

    const [survivorPerks, setSurvivorPerks] = useState([]);
    const [killerPerks, setKillerPerks] = useState([]);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        const loadDlcs = async () => {
            try {
                const items = await httpClient.get("/dlc", { signal });
                if (signal.aborted) return;
                setDlcs(items);
                setSurvivorPerks(items.flatMap(dlc => dlc.survivors.flatMap(survivor => survivor.perks)));
                setKillerPerks(items.flatMap(dlc => dlc.killers.flatMap(killer => killer.perks)));
            } catch (error) {
                if (!signal.aborted) console.error(error);
            }
        };

        loadDlcs();
        return () => controller.abort();
    }, []);

    return (
        <DataContext.Provider value={{
            dlcs,
            survivorPerks, killerPerks
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
