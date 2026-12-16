import {useAuth} from "../../../../shared/session/AuthContext.js";
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

function SignInWithCodeForm({ redirectPath, setIsSignedUpParentState }) {
    const { requestSignInCode, cancelSignInCodeRequest, signInWithCode } = useAuth();

    const navigate = useNavigate();

    const [isCodeRequested, setIsCodeRequested] = useState(false);

    const [username, setUsername] = useState("");
    const [signInCode, setSignInCode] = useState("");

    const [canSubmit, setCanSubmit] = useState(false);

    // ошибки клиентской валидации
    const [isUsernameInvalid, setIsUsernameInvalid] = useState(false);

    // ошибки, пришедшие в ответе с сервера
    const [responseError, setResponseError] = useState("");

    // для улучшения пользовательского опыта (надо продумать как связать с FormTextInput)
    const [isUsernameTouched, setIsUsernameTouched] = useState(false);

    useEffect(() => {
        const isUsernameValid = checkIsValidUsername(username);

        if (username !== "" && !isUsernameValid) setIsUsernameInvalid(true);
        else setIsUsernameInvalid(false);

        if (isUsernameValid) {
            setCanSubmit(true);
        } else {
            setCanSubmit(false);
        }
    },[username])

    const checkIsValidUsername = (username) => {
        return username && username.match(/^[a-zA-Z0-9]{4,}$/g);
    }

    const handleUsernameChange = (e) => {
        setUsername(e.target.value);
    }

    const handleSignInCodeChange = (e) => {
        setSignInCode(e.target.value);
    };

    return (
        <div>
            <form>
                <label>
                    Введите имя пользователя:<br/>
                    <input
                        value={username}
                        onChange={(e) => {
                            handleUsernameChange(e);
                        }}
                        onBlur={() => {
                            setIsUsernameTouched(true);
                        }}
                        className="login-input"
                        type="text"
                        disabled={isCodeRequested}
                    />
                </label><br/>
                <label>
                    Введите код:<br/>
                    <input
                        value={signInCode}
                        onChange={handleSignInCodeChange}
                        className="password-input"
                        type="text"
                        disabled={!isCodeRequested}
                    />
                </label><br/>

                {
                    (isUsernameTouched && isUsernameInvalid) &&
                    <p style={{color: "red"}}>Неверное имя пользователя.</p>
                }

                {
                    responseError !== "" && <p style={{color: "red"}}>{responseError}</p>
                }

                <button disabled={(!canSubmit)} onClick={() => {
                    event.preventDefault();

                    // TODO: можно слушать когда пользователь закрывает страницу и закрывать сессию
                    if (!isCodeRequested) {
                        requestSignInCode(
                            username
                        )
                            .then(responseData => {
                                if (responseData.status === "SUCCESS") {
                                    setIsCodeRequested(true);
                                } else {
                                    setResponseError(responseData.details);
                                }
                            })
                            .catch((error) => {
                                console.error(error);
                            })
                    } else {
                        signInWithCode(
                            username,
                            signInCode
                        )
                            .then(responseData => {
                                if (responseData.status === "SUCCESS") {
                                    navigate(redirectPath, {replace: true})
                                } else {
                                    setResponseError(responseData.details);
                                }
                            })
                            .catch((error) => {
                                console.error(error);
                            })
                    }

                }}>Sign In
                </button>
            </form>
            <br/>
            {isCodeRequested && (
                <>
                    <button onClick={() => {
                        cancelSignInCodeRequest(
                            username
                        )
                            .then(responseData => {
                                if (responseData.status === "SUCCESS") {
                                    setIsCodeRequested(false);
                                } else {
                                    setResponseError(responseData.details);
                                }
                            })
                            .catch((error) => {
                                console.error(error);
                            })
                    }}>
                        Отмена
                    </button>
                    <br/>
                </>
            )}
            <a onClick={() => {
                setIsSignedUpParentState((prev) => (!prev));
            }}>Sign Up</a>
        </div>
    )
}

export default SignInWithCodeForm;