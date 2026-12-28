import {Link} from "react-router-dom";
import {getCharacterLabel} from "../getCharacterLabel.js";

function CharacterLink({side, character}) {
    return (
        <Link to={`/character/${side}/${character.id}`}>
            {getCharacterLabel(character)}
        </Link>
    );
}

export default CharacterLink;
