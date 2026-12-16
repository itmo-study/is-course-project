import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import {useEffect, useState} from "react";
import SignInForm from "../../features/auth/components/AuthForm/SignInForm.jsx";
import SignUpForm from "../../features/auth/components/AuthForm/SignUpForm.jsx";
import styles from "./AuthPage.module.css";
import {useLocation} from "react-router-dom";
import Alert from "../../shared/ui/Alert/Alert.jsx";
import SignInWithCodeForm from "../../features/auth/components/AuthForm/SignInWithCodeForm.jsx";

function AuthPage({ pageTitle, isSignedUp }) {
    const [isSignInMode, setIsSignInMode] = useState(isSignedUp);
    const location = useLocation();

    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertStatus, setAlertStatus] = useState(false);

    const [redirectPath, setRedirectPath] = useState(location.state?.from?.pathname || "/");

    const [isCodeSignIn, setIsCodeSignIn] = useState(false);

    const showAlert = () => {
        setIsAlertVisible(true);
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
                isSignInMode && (
                    <>
                        <a onClick={() => {
                            setIsCodeSignIn(prev => !prev);
                        }}>{isCodeSignIn ? "Войти с помощью пароля" : "Войти с помощью кода"}</a>
                        <br/>
                    </>
                )
            }

            {isCodeSignIn && isSignInMode && (
                <SignInWithCodeForm
                    redirectPath={redirectPath}
                    setIsSignedUpParentState={setIsSignInMode}
                />
            )}

            {!isCodeSignIn && isSignInMode && (
                <SignInForm
                    redirectPath={redirectPath}
                    setIsSignedUpParentState={setIsSignInMode}
                />
            )}

            {!isSignInMode && (
                <SignUpForm
                    redirectPath={redirectPath}
                    setIsSignedUpParentState={setIsSignInMode}
                />
            )}

            {/* можно убрать думаю */}
            <Alert
                message={alertMessage}
                isActive={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
        </div>
    )
}

export default AuthPage
