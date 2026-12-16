import React, {useEffect} from "react";

import Navbar from "../../layouts/Navbar/Navbar.jsx";
import styles from "./CharacterPage.module.css";
import {useLocation} from "react-router-dom";
import CharacterCard from "../../features/characters/components/CharacterCard/CharacterCard.jsx";
import killerImage from "../../assets/images/stub_character_2.png";
import survivorImage from "../../assets/images/stub_character.png";

function CharacterPage({ pageTitle }) {

    useEffect(() => {
        document.title = pageTitle;
    })

    let { state } = useLocation();

    const characterImageStubUrl = state.who === "killer" ? killerImage : survivorImage;

    return (
        <>
            <Navbar/>
            <div className={styles.wrapper}>
                <CharacterCard character={state.character} imageUrl={characterImageStubUrl} />
            </div>
        </>
    )
}

export default CharacterPage;
