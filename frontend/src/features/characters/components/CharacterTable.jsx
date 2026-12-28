import DataTable from "../../../shared/ui/DataTable/DataTable.jsx";
import CharacterLink from "./CharacterLink.jsx";

function CharacterTable({rows, side}) {
    return (
        <DataTable
            rows={rows}
            columns={["Персонаж", "Дополнение", "Перки"]}
            renderRow={character => (
                <tr key={character.id}>
                    <td><CharacterLink side={side} character={character} /></td>
                    <td>{character.dlcName}</td>
                    <td>{character.perks.map(perk => perk.name).join(", ") || "—"}</td>
                </tr>
            )}
        />
    );
}

export default CharacterTable;
