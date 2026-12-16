import {useAuth} from "../../../../shared/session/AuthContext.js";
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

function SignInForm({ redirectPath, setIsSignedUpParentState }) {
    const { signIn } = useAuth();

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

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

    const handlePasswordChange = (e) => {
        setPassword(e.target.value);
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
                    />
                </label><br/>
                <label>
                    Введите пароль:<br/>
                    <input
                        value={password}
                        onChange={handlePasswordChange}
                        className="password-input"
                        type="password"
                    />
                </label><br/>

                {
                    (isUsernameTouched && isUsernameInvalid) && <p style={{color: "red"}}>Неверное имя пользователя.</p>
                }

                {
                    responseError !== "" && <p style={{color: "red"}}>{responseError}</p>
                }

                <button disabled={(!canSubmit)} onClick={() => {
                    event.preventDefault();

                    signIn(
                        username,
                        password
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
                }}>Sign In
                </button>
            </form>
            <br/>
            <a onClick={() => {
                setIsSignedUpParentState((prev) => (!prev));
            }}>Sign Up</a>
        </div>
    )
    }

export default SignInForm