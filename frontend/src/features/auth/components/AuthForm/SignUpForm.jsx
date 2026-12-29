import {signUp} from "../../api/authApi.js";
import {useState} from "react";
import {useAuthForm} from "../../hooks/useAuthForm.js";
import {useNotification} from "../../../../shared/notifications/NotificationProvider.jsx";
import styles from "./AuthForm.module.css";

function SignUpForm({ onSignIn }) {
    const { addNotification } = useNotification();

    // считается хорошей практикой использовать хуки для обработки (иначе нарушается реактивность приложения)
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);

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
            onSignIn();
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
                {isUsernameTouched && isUsernameInvalid && (
                    <p>Введите не менее 4 символов. Допустимы только латинские буквы и цифры.</p>
                )}
                <label>
                    Пароль
                    <input
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onBlur={() => setIsPasswordTouched(true)}
                        type="password"
                    />
                </label>
                <label>
                    Повторите пароль
                    <input
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        onBlur={() => setIsConfirmPasswordTouched(true)}
                        type="password"
                    />
                </label>
                {isPasswordTouched && isConfirmPasswordTouched && hasPasswordMismatch && (
                    <p>Пароли не совпадают.</p>
                )}
                <label className={styles.admin}>
                    <input
                        checked={isAdmin}
                        onChange={e => setIsAdmin(e.target.checked)}
                        type="checkbox"
                    />
                    Запросить права администратора
                </label>
                {responseError && <p>{responseError}</p>}

                <button type="submit" disabled={!canSubmit || isSubmitting}>
                    Зарегистрироваться
                </button>
            </form>
            <div className={styles.switchMode}>
                Уже есть аккаунт?{" "}
                <button type="button" onClick={onSignIn} disabled={isSubmitting}>Войти</button>
            </div>
        </>
    )
}

export default SignUpForm
