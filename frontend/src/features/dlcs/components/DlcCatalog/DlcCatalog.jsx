// import styles from './Text.module.css';
import DlcList from "../DlcList/DlcList.jsx";
import {useData} from "../../../catalog/context/DataProvider.jsx";

const DlcCatalog = () => {
    const {dlcs, isLoading, error, loadCatalog} = useData();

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

    if (isLoading) return <p>Загрузка данных...</p>;
    if (error) {
        return (
            <p>
                Не удалось загрузить каталог. {error}{" "}
                <button onClick={loadCatalog}>Повторить</button>
            </p>
        );
    }
    if (dlcs.length === 0) return <p>Данные отсутствуют.</p>;

    return <DlcList dlcs={dlcs} />;
};

export default DlcCatalog;
