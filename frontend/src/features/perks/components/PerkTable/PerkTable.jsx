import {useData} from "../../../catalog/context/DataProvider.jsx";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";

const columnLabels = {
    id: "ID",
    name: "Название",
    description: "Описание",
    characterName: "Персонаж"
};

function PerkTable({side}) {
    const {killerPerks, survivorPerks, isLoading, error, loadCatalog} = useData();
    const rows = side === "killer" ? killerPerks : survivorPerks;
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
