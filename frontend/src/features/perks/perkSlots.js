const emptySlotIds = [-1, -2, -3, -4];

export const perkSlotCount = emptySlotIds.length;

export const perkColumnLabels = {
    "perk 1": "Перк 1",
    "perk 2": "Перк 2",
    "perk 3": "Перк 3",
    "perk 4": "Перк 4"
};

export function isEmptySlot(perk) {
    return emptySlotIds.includes(perk.id);
}

export function getPerkLabel(perk, emptyLabel = "Пустой слот") {
    return !perk || isEmptySlot(perk) ? emptyLabel : perk.name;
}

export function toPerkRefs(selectedPerks) {
    return emptySlotIds.map((emptyId, index) => ({
        id: selectedPerks[index]?.id ?? emptyId
    }));
}
