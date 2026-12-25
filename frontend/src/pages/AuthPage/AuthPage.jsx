import NavigationBar from "../../layouts/NavigationBar/NavigationBar.jsx";
import {useEffect, useState} from "react";
import SignInForm from "../../features/auth/components/AuthForm/SignInForm.jsx";
import SignUpForm from "../../features/auth/components/AuthForm/SignUpForm.jsx";
import styles from "./AuthPage.module.css";
import {useLocation} from "react-router-dom";

function AuthPage({ pageTitle }) {
    const [isSignInMode, setIsSignInMode] = useState(true);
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
                    onSignUp={() => setIsSignInMode(false)}
                />
            ) : (
                <SignUpForm onSignIn={() => setIsSignInMode(true)}/>
            )}
        </div>
    )
}

export default AuthPage
