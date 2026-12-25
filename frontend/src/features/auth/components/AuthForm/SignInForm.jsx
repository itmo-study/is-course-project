import {useAuth} from "../../../../shared/session/AuthContext.js";
import {useNavigate} from "react-router-dom";
import {useState} from "react";
import {useAuthForm} from "../../hooks/useAuthForm.js";

function SignInForm({ redirectPath, setIsSignedUpParentState }) {
    const { signIn } = useAuth();

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const { isUsernameValid, responseError, isSubmitting, submit } = useAuthForm(username);

    // ошибки клиентской валидации
    const isUsernameInvalid = username !== "" && !isUsernameValid;
    const canSubmit = isUsernameValid && password !== "";

    // для улучшения пользовательского опыта (надо продумать как связать с FormTextInput)
    const [isUsernameTouched, setIsUsernameTouched] = useState(false);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canSubmit) return;

        submit(async () => {
            await signIn(username, password);
            navigate(redirectPath, {replace: true});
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
                    />
                </label><br/>
                <label>
                    Введите пароль:<br/>
                    <input
                        value={password}
                        onChange={e => setPassword(e.target.value)}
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

                <button type="submit" disabled={!canSubmit || isSubmitting}>
                    Sign In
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
