import {useAuth} from "../../../../shared/session/AuthContext.js";
import {useNavigate} from "react-router-dom";
import {useState} from "react";
import {useAuthForm} from "../../hooks/useAuthForm.js";
import {requestSignInCode, cancelSignInCodeRequest} from "../../api/authApi.js";

function SignInWithCodeForm({ redirectPath, setIsSignedUpParentState }) {
    const { signInWithCode } = useAuth();

    const navigate = useNavigate();

    const [isCodeRequested, setIsCodeRequested] = useState(false);

    const [username, setUsername] = useState("");
    const [signInCode, setSignInCode] = useState("");

    const { isUsernameValid, responseError, isSubmitting, submit } = useAuthForm(username);

    // ошибки клиентской валидации
    const isUsernameInvalid = username !== "" && !isUsernameValid;
    const canSubmit = isUsernameValid && (!isCodeRequested || signInCode !== "");

    // для улучшения пользовательского опыта (надо продумать как связать с FormTextInput)
    const [isUsernameTouched, setIsUsernameTouched] = useState(false);

    const cancelRequest = () => submit(async () => {
        await cancelSignInCodeRequest(username);
        setIsCodeRequested(false);
        setSignInCode("");
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canSubmit) return;

        submit(async () => {
            // TODO: можно слушать когда пользователь закрывает страницу и закрывать сессию
            if (isCodeRequested) {
                await signInWithCode(username, signInCode);
                navigate(redirectPath, {replace: true});
            } else {
                await requestSignInCode(username);
                setIsCodeRequested(true);
            }
        });
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <label>
                    Введите имя пользователя:<br/>
                    <input
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onBlur={() => setIsUsernameTouched(true)}
                        className="login-input"
                        type="text"
                        disabled={isCodeRequested}
                    />
                </label><br/>
                <label>
                    Введите код:<br/>
                    <input
                        value={signInCode}
                        onChange={e => setSignInCode(e.target.value)}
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

                <button type="submit" disabled={!canSubmit || isSubmitting}>
                    Sign In
                </button>
            </form>
            <br/>
            {isCodeRequested && (
                <>
                    <button disabled={isSubmitting} onClick={cancelRequest}>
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
