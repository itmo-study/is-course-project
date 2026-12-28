import {createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";
import {httpClient} from "../../../shared/api/httpClient.js";
import {isEmptySlot} from "../../perks/perkSlots.js";
import {getCharacterLabel} from "../../characters/getCharacterLabel.js";

const DataContext = createContext();

function hasPerkLists(characters) {
    return Array.isArray(characters) && characters.every(character => Array.isArray(character?.perks));
}

function getCharacterPerks(character) {
    return character.perks
        .filter(perk => !isEmptySlot(perk))
        .map(perk => ({...perk, characterName: getCharacterLabel(character)}));
}

export const DataProvider = ({ children }) => {
    const [catalog, setCatalog] = useState({status: "idle", dlcs: []});
    const {status, dlcs} = catalog;
    const loadCatalog = useCallback(() => {
        setCatalog({status: "loading", dlcs: []});
    }, []);

    useEffect(() => {
        if (status !== "loading") return;

        const controller = new AbortController();
        const { signal } = controller;

        const loadDlcs = async () => {
            try {
                const items = await httpClient.get("/dlc", {signal, auth: false});
                if (signal.aborted) return;
                if (!Array.isArray(items) || !items.every(dlc =>
                    hasPerkLists(dlc?.survivors) && hasPerkLists(dlc?.killers)
                )) {
                    throw new Error("Сервер вернул некорректный каталог");
                }
                setCatalog({status: "ready", dlcs: items});
            } catch (error) {
                if (!signal.aborted) {
                    setCatalog({status: "error", dlcs: [], error: error.message});
                }
            }
        };

        loadDlcs();
        return () => controller.abort();
    }, [status]);

    const survivorPerks = useMemo(() =>
        dlcs.flatMap(dlc => dlc.survivors.flatMap(getCharacterPerks)), [dlcs]);
    const killerPerks = useMemo(() =>
        dlcs.flatMap(dlc => dlc.killers.flatMap(getCharacterPerks)), [dlcs]);

    return (
        <DataContext.Provider value={{
            ...catalog, loadCatalog,
            survivorPerks, killerPerks
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const data = useContext(DataContext);
    const {status, loadCatalog} = data;

    useEffect(() => {
        if (status === "idle") loadCatalog();
    }, [status, loadCatalog]);

    return {...data, isLoading: status === "idle" || status === "loading"};
};
