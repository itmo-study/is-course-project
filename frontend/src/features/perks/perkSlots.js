const emptySlotIds = [-1, -2, -3, -4];

export const perkSlotCount = emptySlotIds.length;

export function isEmptySlot(perk) {
    return emptySlotIds.includes(perk.id);
}

export function toPerkRefs(selectedPerks) {
    return emptySlotIds.map((emptyId, index) => ({
        id: selectedPerks[index]?.id ?? emptyId
    }));
}
