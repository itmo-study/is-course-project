import React, { createContext, useState, useEffect, useContext } from "react";
import {BASE_URL} from "../../../shared/api/httpClient.js";

const DataContext = createContext();

export const DataProvider = ({ children }) => {
    const [dlcs, setDlcs] = useState(null);

    const [areDlcsLoaded, setAreDlcsLoaded] = useState(false);

    const DLC_URL = `${BASE_URL}/dlc`;

    const [survivorPerks, setSurvivorPerks] = useState([]);
    const [killerPerks, setKillerPerks] = useState([]);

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
