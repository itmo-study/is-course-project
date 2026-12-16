import React, {useEffect} from "react";

import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import styles from "./CharacterPage.module.css";
import {useLocation} from "react-router-dom";
import CharacterCard from "../../features/characters/components/CharacterCard/CharacterCard.jsx";
import killerImage from "../../assets/images/killer-placeholder.png";
import survivorImage from "../../assets/images/survivor-placeholder.png";

function CharacterPage({ pageTitle }) {

    useEffect(() => {
        document.title = pageTitle;
    })

    let { state } = useLocation();

    const characterImageStubUrl = state.who === "killer" ? killerImage : survivorImage;

    return (
        <>
            <NavigationBar/>
            <div className={styles.wrapper}>
                <CharacterCard character={state.character} imageUrl={characterImageStubUrl} />
            </div>
        </>
    )
}

export default CharacterPage;
