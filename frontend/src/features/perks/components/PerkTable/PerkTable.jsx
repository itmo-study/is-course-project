import CharacterLink from "../../../characters/components/CharacterLink.jsx";
import DataTable from "../../../../shared/ui/DataTable/DataTable.jsx";

function PerkTable({rows, side}) {
    return (
        <DataTable
            rows={rows}
            columns={["Название", "Персонаж", "Дополнение"]}
            renderRow={perk => (
                <tr key={perk.id}>
                    <td>{perk.name}</td>
                    <td>
                        {perk.character.id === 0
                            ? "Общий перк"
                            : <CharacterLink side={side} character={perk.character} />}
                    </td>
                    <td>{perk.character.dlcName}</td>
                </tr>
            )}
        />
    );
}

export default PerkTable;
