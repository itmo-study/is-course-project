// NavigationBar.jsx
import styles from './NavigationBar.module.css'
import {NavLink, useLocation, useNavigate} from "react-router-dom";
import {useAuth} from "../../shared/session/AuthContext.js";

function NavigationBar() {
    const { isAuthenticated, username, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.pathname || "/"

    return (
        <nav className={styles.navigationBar}>
            <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/">Каталог</NavLink>
            {
                hasRole("ROLE_USER") && (
                    <>
                        <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/main">Билды и перки</NavLink>
                        <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/add-match">Добавить матч</NavLink>
                        <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/generate-build">Генератор</NavLink>
                        <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/roll-dice">Кубик</NavLink>
                    </>
                )
            }

            {
                hasRole("ROLE_ADMIN") &&  <NavLink className={({isActive}) => isActive ? styles.active : ""} to="/admin">Управление</NavLink>
            }

            <div className={styles.actions}>
                {
                    !isAuthenticated &&
                    <button
                        className={styles.loginButton}
                        onClick={() => navigate("/auth")}
                    >
                        <i className="fas fa-sign-in-alt"></i>
                        Войти
                    </button>
                }

                {
                    isAuthenticated &&
                    <>
                        <NavLink
                            to="/id"
                            className={({isActive}) => `${styles.profileContainer} ${isActive ? styles.active : ''}`}
                        >
                            <div className={styles.avatarCircleContainer}>
                                <div className={styles.avatarCircle}></div>
                            </div>
                            <h3>{username}</h3>
                        </NavLink>
                        <button
                            className={styles.logoutButton}
                            onClick={() => {
                                logout();
                                navigate(from);
                            }}
                        >
                            <i className="fas fa-sign-out-alt"></i>
                            Выйти
                        </button>
                    </>
                }
            </div>
        </nav>
    )
}

export default NavigationBar
