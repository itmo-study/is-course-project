// import styles from './Text.module.css';?
import DlcList from "../DlcList/DlcList.jsx";
import {useData} from "../../../catalog/context/DataProvider.jsx";

const DlcCatalog = () => {
    const {dlcs, isLoading, error, loadCatalog} = useData();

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
