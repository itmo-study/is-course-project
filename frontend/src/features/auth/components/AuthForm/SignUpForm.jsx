import {signUp} from "../../api/authApi.js";
import {useState} from "react";
import {useAuthForm} from "../../hooks/useAuthForm.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";

function SignUpForm({ setIsSignedUpParentState }) {
    const { addNotification } = useNotification();

    // считается хорошей практикой использовать хуки для обработки (иначе нарушается реактивность приложения)
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);

    // для улучшения пользовательского опыта (надо продумать как связать с FormTextInput)
    // TODO: кстати, валидацию можно осуществлять так же в onBlur (относится и к SignInForm)
    const [isUsernameTouched, setIsUsernameTouched] = useState(false);
    const [isPasswordTouched, setIsPasswordTouched] = useState(false);
    const [isConfirmPasswordTouched, setIsConfirmPasswordTouched] = useState(false);

    const { isUsernameValid, responseError, isSubmitting, submit } = useAuthForm(username);

    // ошибки клиентской валидации
    const isUsernameInvalid = username !== "" && !isUsernameValid;
    const hasPasswordMismatch = password !== "" && confirmPassword !== "" && password !== confirmPassword;
    const canSubmit = isUsernameValid && password !== "" && password === confirmPassword;

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canSubmit) return;

        submit(async () => {
            await signUp(username, password, isAdmin);
            addNotification(isAdmin ? "Запрос на регистрацию принят!" : "Успешная регистрация!", "success");
            setIsSignedUpParentState(true);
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
                    <input
                        checked={isAdmin}
                        onChange={e => setIsAdmin(e.target.checked)}
                        type="checkbox"
                    />
                    Администратор?<br/>
                </label><br/>
                <label>
                    Введите пароль:<br/>
                    <input
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onBlur={() => setIsPasswordTouched(true)}
                        className="password-input"
                        type="password"
                    />
                </label><br/>
                <label>
                    Повторите пароль:<br/>
                    <input
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        onBlur={() => setIsConfirmPasswordTouched(true)}
                        className="password-input"
                        type="password"
                    />
                </label><br/>

                {
                    responseError !== "" && <p style={{color: "red"}}>{responseError}</p>
                }

                {
                    (isUsernameTouched && isUsernameInvalid) &&
                    <p style={{color: "red"}}>
                        Имя пользователя должно содержать минимум 4 символа!<br/>
                        Имя пользователя может содержать строчные и заглавные символы латинского алфавита и цифры.
                    </p>
                }

                {
                    (isPasswordTouched && isConfirmPasswordTouched && hasPasswordMismatch)
                        && <p style={{color: "red"}}>Пароли не совпадают!</p>
                }

                <button type="submit" disabled={!canSubmit || isSubmitting}>
                    Sign Up
                </button>
            </form>
            <br/>
            <a onClick={() => {
                setIsSignedUpParentState((prev) => (!prev));
            }}>Sign In</a>
        </div>
    )
}

export default SignUpForm
