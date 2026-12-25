import {useCallback, useLayoutEffect, useState} from "react";
import {setUnauthorizedHandler} from "../../../shared/api/httpClient.js";
import {AuthContext} from "../../../shared/session/AuthContext.js";
import {clearSession, readSession, saveSession} from "../../../shared/session/session.js";
import {useNotification} from "../../../shared/notifications/NotificationProvider.jsx";
import * as authApi from "../api/authApi.js";

// компонент AuthProvider оборачивает приложение и предоставляет доступ к AuthContext
export const AuthProvider = ({ children }) => {
    const { addNotification } = useNotification();

    const [session, setSession] = useState(readSession);
    const roles = session?.roles ?? [];
    const hasRole = role => roles.includes(role);

    const startSession = (name, credentials) => {
        const nextSession = saveSession(name, credentials);
        setSession(nextSession);
        addNotification("Успешный вход!", "success");
    };

    const signIn = async (name, password) => {
        const credentials = await authApi.signIn(name, password);
        startSession(name, credentials);
    };

    const signInWithCode = async (name, code) => {
        const credentials = await authApi.signInWithCode(name, code);
        startSession(name, credentials);
    };

    // метод для выхода из системы
    const logout = useCallback(() => setSession(null), []);

    useLayoutEffect(() => {
        if (!session) {
            clearSession();
            return;
        }

        setUnauthorizedHandler(logout);
        return () => setUnauthorizedHandler(null);
    }, [session, logout]);

    // значения, которые будут доступны всем компонентам, использующим AuthContext
    return (
        <AuthContext.Provider value={{
            isAuthenticated: session !== null,
            username: session?.username ?? "",
            roles, hasRole, signIn, signInWithCode, logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};
