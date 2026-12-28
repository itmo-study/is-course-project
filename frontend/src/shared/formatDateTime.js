const dateTime = new Intl.DateTimeFormat("ru-RU", {dateStyle: "short", timeStyle: "short"});

export function formatDateTime(value) {
    if (!value) return "—";
    const date = new Date(value.replace(/^(\d{4}-\d{2}-\d{2}) /, "$1T"));
    return Number.isNaN(date.getTime()) ? value : dateTime.format(date);
}
