import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import {useEffect, useState} from "react";
import SignInForm from "../../features/auth/components/AuthForm/SignInForm.jsx";
import SignUpForm from "../../features/auth/components/AuthForm/SignUpForm.jsx";
import styles from "./AuthPage.module.css";
import {useLocation} from "react-router-dom";

function AuthPage({ pageTitle, isSignedUp }) {
    const [isSignInMode, setIsSignInMode] = useState(isSignedUp);
    const location = useLocation();

    const redirectPath = location.state?.from?.pathname || "/";

    useEffect(() => {
        document.title = pageTitle;
    }, [pageTitle]);

    return (
        <div className={styles.wrapper}>
            <NavigationBar/>
            {isSignInMode ? (
                <SignInForm
                    redirectPath={redirectPath}
                    setIsSignedUpParentState={setIsSignInMode}
                />
            ) : (
                <SignUpForm setIsSignedUpParentState={setIsSignInMode}/>
            )}
        </div>
    )
}

export default AuthPage
