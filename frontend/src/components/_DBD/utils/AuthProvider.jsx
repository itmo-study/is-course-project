import React, { createContext, useState, useContext } from 'react';
import {AuthRequest} from "../../../utils/user.model.js";
import {useData} from "./DataProvider.jsx";
import {useNotification} from "../../_Common/Notification/NotificationProvider.jsx";

const AuthContext = createContext();

// компонент AuthProvider оборачивает приложение и предоставляет доступ к AuthContext
export const AuthProvider = ({ children }) => {
    // const BASE_URL = "http://localhost:25000/is-course-project-1.0-SNAPSHOT/api";

    const { BASE_URL } = useData();
    const AUTH_BASE_URL = `${BASE_URL}/auth`;

    const { addNotification } = useNotification();

    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        const savedAuthState = sessionStorage.getItem("isAuthenticated");
        return savedAuthState === "true";
    });

    const [username, setUsername] = useState(() => {
        const username = sessionStorage.getItem("session-username");
        return username ? username : "";
    });

    const [roles, setRoles] = useState(() => {
        const savedRoles = sessionStorage.getItem("session-roles");
        return savedRoles ? JSON.parse(savedRoles) : [];
    });

    // TODO: new
    const [user, setUser] = useState(null);

    // метод для входа в систему
    const signIn = (name, password) => {
        console.log("Sign in...");

        // было так:
        // crudCreate(`${BASE_URL}/sign-in`, new AuthRequest(name, password));
        return fetch(`${AUTH_BASE_URL}/sign-in`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(new AuthRequest(name, password)),
        })
            .then(response => {
                return response.json();
            })
            .then((responseData) => {
                if (responseData.status === "SUCCESS") {
                    setIsAuthenticated(true);
                    setUsername(name);

                    // костыль, позволяющий не использовать many-to-many на сервере
                    const roles = [...responseData.data.roles];
                    if (roles.includes("ADMIN") && !roles.includes("USER")) roles.push("USER")
                    setRoles(roles);

                    sessionStorage.setItem("isAuthenticated", "true");
                    sessionStorage.setItem("session-token", responseData.data.token)
                    sessionStorage.setItem("session-username", name)
                    sessionStorage.setItem("session-roles", JSON.stringify(roles));

                    // TODO: new
                    setUser({id: 1, username: name, roles: roles});
                }
                return responseData;
            })
            .then((responseData) => {
                if (responseData.status === "SUCCESS") {
                    addNotification("Успешный вход!", "success");
                }
                return responseData;
            })
            .catch(error => {
                console.error('Error:', error)
                addNotification(`Ошибка при попытке войти в аккаунт!\n(Error: ${error})`, "error");
            });
    };

    // метод для входа в систему
    const signInViaCodeName = (name) => {
        console.log("Sign in via code...");

        // было так:
        // crudCreate(`${BASE_URL}/sign-in`, new AuthRequest(name, password));
        return fetch(`${AUTH_BASE_URL}/sign-in-via-code`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(new AuthRequest(name)),
        })
            .then(response => {
                return response.json();
            })
            .catch(error => {
                console.error('Error:', error)
                addNotification(`Ошибка при попытке получить коды!\n(Error: ${error})`, "error");
            });
    };

    const signInViaCodeNameStop = (name) => {
        console.log("Stop sign in via code...");

        // было так:
        // crudCreate(`${BASE_URL}/sign-in`, new AuthRequest(name, password));
        return fetch(`${AUTH_BASE_URL}/sign-in-via-code/stop`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(new AuthRequest(name)),
        })
            .then(response => {
                return response.json();
            })
            .catch(error => {
                console.error('Error:', error)
                addNotification(`Ошибка при попытке отменить получение кодов!\n(Error: ${error})`, "error");
            });
    };

    // метод для входа в систему
    const signInViaCodeCode = (name, password) => {
        console.log("Sign in...");

        // было так:
        // crudCreate(`${BASE_URL}/sign-in`, new AuthRequest(name, password));
        return fetch(`${AUTH_BASE_URL}/sign-in-via-code`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(new AuthRequest(name, password)),
        })
            .then(response => {
                return response.json();
            })
            .then((responseData) => {
                if (responseData.status === "SUCCESS") {
                    setIsAuthenticated(true);
                    setUsername(name);

                    // костыль, позволяющий не использовать many-to-many на сервере
                    const roles = [...responseData.data.roles];
                    if (roles.includes("ADMIN") && !roles.includes("USER")) roles.push("USER")
                    setRoles(roles);

                    sessionStorage.setItem("isAuthenticated", "true");
                    sessionStorage.setItem("session-token", responseData.data.token)
                    sessionStorage.setItem("session-username", name)
                    sessionStorage.setItem("session-roles", JSON.stringify(roles));

                    // TODO: new
                    setUser({id: 1, username: name, roles: roles});
                }
                return responseData;
            })
            .then((responseData) => {
                if (responseData.status === "SUCCESS") {
                    addNotification("Успешный вход!", "success");
                }
                return responseData;
            })
            .catch(error => {
                console.error('Error:', error)
                addNotification(`Ошибка при попытке войти в аккаунт!\n(Error: ${error})`, "error");
            });
    };

    // метод для регистрации в системе
    const signUp = (name, password, isAdmin) => {
        console.log("Sign up...");

        // crudCreate(`${BASE_URL}/sign-up`, new AuthRequest(name, password));
        return fetch(`${AUTH_BASE_URL}/sign-up`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(new AuthRequest(name, password, isAdmin)),
        })
            .then(response => {
                return response.json();
            })
            .then((responseData) => {
                if (responseData.status === "SUCCESS") {
                    addNotification("Успешная регистрация!", "success");
                }
                return responseData;
            })
            .catch(error => {
                console.error('Error:', error)
                addNotification(`Ошибка при попытке войти в аккаунт!\n(Error: ${error})`, "error");
            });
    };

    // метод для выхода из системы
    const logout = () => {
        console.log("Logging out...");
        setIsAuthenticated(false);
        setUsername("");
        setRoles([])
        sessionStorage.setItem("isAuthenticated", "false");
        sessionStorage.setItem("session-token", null)
        sessionStorage.setItem("session-username", "")
        sessionStorage.setItem("session-roles", "[] ")
        console.log("isAuthenticated after logout: ", isAuthenticated, "\nexpected: false");

        // TODO: new
        setUser(null);
    };

    const checkAuthStatus = async () => {
        // здесь запрос к API для проверки состояния аутентификации
        // например, проверка валидности токена
        const status = await fetchAuthStatus();
        setIsAuthenticated(status);
    }

    const fetchAuthStatus = async () => {
        // здесь логика для обращения к API или проверка localStorage
        const savedAuthState = sessionStorage.getItem("isAuthenticated");
        return savedAuthState === "true";
    };

    const hasRole = (role) => roles.includes(role);

    // значения, которые будут доступны всем компонентам, использующим AuthContext
    return (
        <AuthContext.Provider value={{
            isAuthenticated, username, roles, hasRole, signIn, signUp, logout, checkAuthStatus, user, // TODO: new!!!
            signInViaCodeName, signInViaCodeNameStop, signInViaCodeCode
        }}>
            {children}
        </AuthContext.Provider>
    );
};

// хук для удобного доступа к AuthContext
export const useAuth = () => useContext(AuthContext);
