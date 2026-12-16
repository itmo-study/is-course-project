import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import {useEffect, useState} from "react";
import SignInForm from "../../features/auth/components/AuthForm/SignInForm.jsx";
import SignUpForm from "../../features/auth/components/AuthForm/SignUpForm.jsx";
import styles from "./AuthPage.module.css";
import {useLocation} from "react-router-dom";
import Alert from "../../shared/ui/Alert/Alert.jsx";
import SignInWithCodeForm from "../../features/auth/components/AuthForm/SignInWithCodeForm.jsx";

function AuthPage({ pageTitle, isSignedUp }) {
    const [isSignedUpHook, setIsSignedUpHook] = useState(isSignedUp);
    const location = useLocation();

    const [alertActive, setAlertActive] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertStatus, setAlertStatus] = useState(false);

    const [from, setFrom] = useState(location.state?.from?.pathname || "/");

    const [isViaCode, setIsViaCode] = useState(false);

    const showAlert = () => {
        setAlertActive(true);
    };

    useEffect(() => {
        document.title = pageTitle;
    })

    useEffect(() => {
        if (alertMessage !== "") {
            showAlert();
        }
    }, [alertMessage, alertStatus])

    return (
        <div className={styles.wrapper}>
            <NavigationBar/>
            {
                isSignedUpHook && (
                    <>
                        <a onClick={() => {
                            setIsViaCode(prev => !prev);
                        }}>{isViaCode ? "Войти с помощью пароля" : "Войти с помощью кода"}</a>
                        <br/>
                    </>
                )
            }

            {isViaCode && isSignedUpHook && (
                <SignInWithCodeForm
                    from={from}
                    setIsSignedUpParentState={setIsSignedUpHook}
                />
            )}

            {!isViaCode && isSignedUpHook && (
                <SignInForm
                    from={from}
                    setIsSignedUpParentState={setIsSignedUpHook}
                />
            )}

            {!isSignedUpHook && (
                <SignUpForm
                    from={from}
                    setIsSignedUpParentState={setIsSignedUpHook}
                />
            )}

            {/* можно убрать думаю */}
            <Alert
                message={alertMessage}
                isActive={alertActive}
                onClose={() => setAlertActive(false)}
            />
        </div>
    )
}

export default AuthPage
