import {createContext, useCallback, useContext, useEffect, useMemo, useState} from "react";
import {httpClient} from "../../../shared/api/httpClient.js";
import {isEmptySlot} from "../../perks/perkSlots.js";

const DataContext = createContext();

function hasPerkLists(characters) {
    return Array.isArray(characters) && characters.every(character => Array.isArray(character?.perks));
}

function getCharacters(dlcs, group) {
    return dlcs.flatMap(dlc => dlc[group].map(character => ({
        ...character,
        dlcName: dlc.name,
        perks: character.perks.filter(perk => !isEmptySlot(perk))
    })));
}

function getCharacterPerks(character) {
    return character.perks.map(perk => ({...perk, character}));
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
                const orderedDlcs = items
                    .map(dlc => dlc.id === 0 ? {...dlc, name: "Базовая игра"} : dlc)
                    .sort((a, b) => a.id - b.id);
                setCatalog({status: "ready", dlcs: orderedDlcs});
            } catch (error) {
                if (!signal.aborted) {
                    setCatalog({status: "error", dlcs: [], error: error.message});
                }
            }
        };

        loadDlcs();
        return () => controller.abort();
    }, [status]);

    const survivors = useMemo(() => getCharacters(dlcs, "survivors"), [dlcs]);
    const killers = useMemo(() => getCharacters(dlcs, "killers"), [dlcs]);
    const survivorPerks = useMemo(() => survivors.flatMap(getCharacterPerks), [survivors]);
    const killerPerks = useMemo(() => killers.flatMap(getCharacterPerks), [killers]);

    return (
        <DataContext.Provider value={{
            ...catalog, loadCatalog,
            survivors, killers, survivorPerks, killerPerks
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
