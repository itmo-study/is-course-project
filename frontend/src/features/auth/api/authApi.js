import {httpClient} from "../../../shared/api/httpClient.js";
import {AuthRequest} from "./authRequest.js";

function postAuth(path, body) {
    return httpClient.post(`/auth/${path}`, { body, auth: false });
}

// метод для входа в систему
export function signIn(name, password) {
    return postAuth("sign-in", new AuthRequest(name, password));
}

// метод для регистрации в системе
export function signUp(name, password, isAdmin) {
    return postAuth("sign-up", new AuthRequest(name, password, String(isAdmin)));
}

// метод для входа в систему
export function requestSignInCode(name) {
    return postAuth("sign-in-via-code", new AuthRequest(name));
}

export function cancelSignInCodeRequest(name) {
    return postAuth("sign-in-via-code/stop", new AuthRequest(name));
}

// метод для входа в систему
export function signInWithCode(name, signInCode) {
    return postAuth("sign-in-via-code", new AuthRequest(name, signInCode));
}
