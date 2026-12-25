function isTokenCurrent(token) {
    if (typeof token !== "string" || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return false;

    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(payload));
        return Number.isFinite(exp) && exp > Date.now() / 1000;
    } catch {
        return false;
    }
}

function isValidSession({ token, username, roles }) {
    return isTokenCurrent(token)
        && typeof username === "string" && username.length > 0
        && Array.isArray(roles) && roles.every(role => typeof role === "string");
}

export function getSessionToken() {
    return sessionStorage.getItem("session-token");
}

export function readSession() {
    const token = getSessionToken();
    if (!token) return null;

    const username = sessionStorage.getItem("session-username");
    const savedRoles = sessionStorage.getItem("session-roles");
    try {
        const session = { token, username, roles: JSON.parse(savedRoles) };
        return isValidSession(session) ? session : null;
    } catch {
        return null;
    }
}

export function saveSession(username, credentials) {
    const session = { username, token: credentials?.token, roles: credentials?.roles };
    if (!isValidSession(session)) {
        throw new Error("Сервер вернул некорректные данные для входа");
    }

    sessionStorage.setItem("session-username", username);
    sessionStorage.setItem("session-roles", JSON.stringify(session.roles));
    sessionStorage.setItem("session-token", session.token);
    return session;
}

export function clearSession() {
    sessionStorage.removeItem("session-token");
    sessionStorage.removeItem("session-username");
    sessionStorage.removeItem("session-roles");
    sessionStorage.removeItem("isAuthenticated");
}
