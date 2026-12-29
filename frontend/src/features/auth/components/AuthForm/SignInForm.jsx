import {useAuth} from "../../../../shared/session/AuthContext.js";
import {useNavigate} from "react-router-dom";
import {useState} from "react";
import {useAuthForm} from "../../hooks/useAuthForm.js";
import styles from "./AuthForm.module.css";

function SignInForm({ redirectPath, onSignUp }) {
    const { signIn } = useAuth();

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const { isUsernameValid, responseError, isSubmitting, submit } = useAuthForm(username);

    // ошибки клиентской валидации
    const isUsernameInvalid = username !== "" && !isUsernameValid;
    const canSubmit = isUsernameValid && password !== "";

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
        <>
            <form className={styles.form} onSubmit={handleSubmit}>
                <label>
                    Имя пользователя
                    <input
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        onBlur={() => setIsUsernameTouched(true)}
                        type="text"
                    />
                </label>
                {isUsernameTouched && isUsernameInvalid && <p>Неверное имя пользователя.</p>}
                <label>
                    Пароль
                    <input
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        type="password"
                    />
                </label>
                {responseError && <p>{responseError}</p>}

                <button type="submit" disabled={!canSubmit || isSubmitting}>
                    Войти
                </button>
            </form>
            <div className={styles.switchMode}>
                Нет аккаунта?{" "}
                <button type="button" onClick={onSignUp} disabled={isSubmitting}>Зарегистрироваться</button>
            </div>
        </>
    )
}

export default SignInForm
