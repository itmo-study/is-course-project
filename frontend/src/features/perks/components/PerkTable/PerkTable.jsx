import {useMemo} from "react";
import {useData} from "../../../catalog/context/DataProvider.jsx";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";

const emptySlotIds = [-4, -3, -2, -1];
const columnLabels = {
    id: "ID",
    name: "Название",
    description: "Описание",
    characterName: "Персонаж"
};

function PerkTable({side}) {
    const {killerPerks, survivorPerks, isLoading, error, loadCatalog} = useData();
    const perks = side === "killer" ? killerPerks : survivorPerks;
    const rows = useMemo(() => perks.filter(perk => !emptySlotIds.includes(perk.id)), [perks]);
    const columns = rows.some(perk => perk.description?.trim())
        ? ["id", "name", "description", "characterName"]
        : ["id", "name", "characterName"];

    return (
        <DataTable
            rows={rows}
            columns={columns}
            columnLabels={columnLabels}
            isLoading={isLoading}
            error={error}
            onRefresh={loadCatalog}
        />
    );
}

export default PerkTable;
