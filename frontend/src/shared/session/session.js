function isValidSession({ token, username, roles }) {
    return typeof token === "string" && token.length > 0 && token !== "null"
        && typeof username === "string" && username.length > 0
        && Array.isArray(roles) && roles.every(role => typeof role === "string");
}

export function readSession() {
    const token = sessionStorage.getItem("session-token");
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
        throw new Error("Сервер вернул неполные данные для входа");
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
