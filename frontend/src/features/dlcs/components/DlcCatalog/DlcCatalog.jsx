import React, { useState, useEffect } from 'react';
// import styles from './Text.module.css';
import {useAuth} from "../../../../shared/session/AuthContext.js";
import DlcCatalogContent from "./DlcCatalogContent.jsx";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

const DlcCatalog = ({
                              dynamicData=null,

                              path,
                              wsUrl,

                              tags,

                              fetchData,

                              contentReloadParentState,
                              setContentReloadParentState,

                              setAlertMessageParentState,
                              setAlertStatusParentState
                          }) => {
    const { logout } = useAuth();
    const { addNotification } = useNotification();

    const [data, setData] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const loadData = async () => {
            try {
                const items = await fetchData(path, { signal });
                if (!signal.aborted) setData(items);
            } catch (error) {
                if (signal.aborted) return;
                if (error.status === 401) logout();
                setErrorMessage(error.message);
                console.error("Error fetching data:", error);
                addNotification(error.message, "error");
            } finally {
                if (!signal.aborted) {
                    setContentReloadParentState(false);
                    setIsLoading(false);
                }
            }
        };

        dynamicData ? setData(dynamicData) : loadData();
        return () => controller.abort();
    }, [fetchData, path, contentReloadParentState]);

    /*
        // WebSocket
        const wsRef = useRef(null);
        useEffect(() => {
            wsRef.current = new WebSocket(wsUrl);
            wsRef.current.onopen = () => console.log("[WS] Connection opened.");
            wsRef.current.onmessage = (event) => {
                console.log("[WS] Event: ", event.data);
                setTableReloadParentState((prev) => !prev);
            };
            wsRef.current.onerror = (error) => console.log("[WS] Error: ", error);
            return () => {
                if (wsRef.current) {
                    wsRef.current.close();
                }
                console.log('[WS] Connection closed.');
            };
        }, [WS_URL]);
    */


    return (
        <>
            {isLoading && <p>Загрузка данных...</p>}
            {!isLoading && data.length === 0 && (
                <>
                    <p>Данные отсутствуют.</p>
                    {errorMessage && <p>{errorMessage}</p>}
                </>
            )}
            {!isLoading && <DlcCatalogContent data={data}/>}
        </>
    );
};

export default DlcCatalog;
