import {useMemo} from "react";
import {useData} from "./context/DataProvider.jsx";
import CharacterTable from "../characters/components/CharacterTable.jsx";
import DlcList from "../dlcs/components/DlcList/DlcList.jsx";
import PerkTable from "../perks/components/PerkTable/PerkTable.jsx";

function CatalogResults({tab, side, query}) {
    const {dlcs, killers, survivors, killerPerks, survivorPerks, isLoading, error, loadCatalog} = useData();
    const items = {
        perks: side === "killer" ? killerPerks : survivorPerks,
        characters: side === "killer" ? killers : survivors,
        dlcs
    }[tab];

    const rows = useMemo(() => {
        const search = query.trim().toLowerCase();
        return items.filter(item => {
            if (tab === "characters" && item.id === 0) return false;
            return item.name.toLowerCase().includes(search);
        });
    }, [items, tab, query]);

    if (isLoading) return <p>Загрузка каталога…</p>;
    if (error) {
        return (
            <p>
                Не удалось загрузить каталог. {error}{" "}
                <button onClick={loadCatalog}>Повторить</button>
            </p>
        );
    }
    if (!rows.length) return <p>{query.trim() ? "Ничего не найдено." : "Данные отсутствуют."}</p>;

    if (tab === "dlcs") return <DlcList dlcs={rows} />;
    if (tab === "characters") return <CharacterTable rows={rows} side={side} />;

    return <PerkTable rows={rows} side={side} />;
}

export default CatalogResults;
