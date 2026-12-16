import React from 'react';
import DlcList from "../DlcList/DlcList.jsx";


const DlcCatalogContent = ({ data }) => {
    return (
        <>
            <div>
                <DlcList dlcs={data} />
            </div>
        </>
    )
};

export default DlcCatalogContent;