import styles from "./AdminPage.module.css";
import {useState} from "react";
import DataTable from "../../shared/ui/DataTable/DataTable.jsx";
import {useTableData} from "../../shared/hooks/useTableData.js";
import ToggleSwitch from "../../shared/ui/ToggleSwitch/ToggleSwitch.jsx";
import {sideOptions} from "../../features/characters/sideOptions.js";
import {getPerkLabel, perkColumnLabels} from "../../features/perks/perkSlots.js";
import {formatDateTime} from "../../shared/formatDateTime.js";

const columnLabels = {
    id: "№",
    ...perkColumnLabels,
    currentValue: "Одобрено",
    updatedAt: "Дата изменения"
};
const columns = Object.keys(columnLabels);

function AdminPage() {
    const [characterRole, setCharacterRole] = useState("killer");

    const log = useTableData(`/approve-build/${characterRole}`);

    return (
        <div className={styles.wrapper}>
            <ToggleSwitch
                options={sideOptions}
                selected={characterRole}
                onChange={setCharacterRole}
            />

            <div className="panel">
                <DataTable
                    header="История одобрения билдов"
                    rows={log.rows}
                    isLoading={log.isLoading}
                    error={log.error}
                    pagination={log.pagination}
                    onRefresh={log.refreshCurrentPage}
                    columns={columns}
                    columnLabels={columnLabels}

                    renderRow={(item, rowIndex) => {
                        return (
                            <tr
                                key={item.id || rowIndex}
                            >
                                {columns.map((col, colIndex) => {
                                    if (col.startsWith("perk")) {
                                        const perkIndex = parseInt(col.split(" ")[1]) - 1; // "perk 1" -> 0
                                        const perk = item.build?.perks[perkIndex];
                                        return <td key={colIndex}>{getPerkLabel(perk)}</td>;
                                    } else if (col === "currentValue") {
                                        return (
                                            <td key={colIndex}>
                                                <b>
                                                    <span style={{
                                                        color: item.currentValue ? "green" : "red"
                                                    }}>{item.currentValue ? "Да" : "Нет"}</span>
                                                </b>
                                            </td>
                                        )
                                    } else {
                                        return <td key={colIndex}>{col === "id" ? item.id : formatDateTime(item[col])}</td>;
                                    }
                                })}
                            </tr>
                        )
                    }}
                ></DataTable>
            </div>
        </div>
    )
}

export default AdminPage
