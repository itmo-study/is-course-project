// NavigationBar.jsx
import {NavLink, useMatch} from "react-router-dom";
import {useAuth} from "../../shared/session/AuthContext.js";
import styles from "./NavigationBar.module.css";

function MenuLink({to, icon, children, active = false}) {
    return (
        <NavLink to={to} className={({isActive}) => isActive || active ? styles.active : undefined}>
            <i className={`fas fa-fw fa-${icon}`} aria-hidden="true" />
            <span>{children}</span>
        </NavLink>
    );
}

function NavigationBar() {
    const {isAuthenticated, username, logout, hasRole} = useAuth();
    const characterPage = useMatch("/character/:side/:id");
    const authPage = useMatch("/auth");

    return (
        <aside className={styles.sidebar}>
            <strong className={styles.brand}>DBD Builds</strong>
            <nav className={styles.links}>
                <MenuLink to="/" icon="book" active={Boolean(characterPage)}>Каталог</MenuLink>
                {hasRole("ROLE_USER") && (
                    <>
                        <MenuLink to="/main" icon="layer-group">Билды</MenuLink>
                        <MenuLink to="/add-match" icon="plus-circle">Добавить матч</MenuLink>
                        <MenuLink to="/generate-build" icon="random">Генератор</MenuLink>
                        <MenuLink to="/roll-dice" icon="dice">Кубик</MenuLink>
                    </>
                )}
                {hasRole("ROLE_ADMIN") && (
                    <MenuLink to="/admin" icon="user-shield">Управление</MenuLink>
                )}
            </nav>

            {isAuthenticated ? (
                <div className={styles.account}>
                    <MenuLink to="/id" icon="user-circle">{username}</MenuLink>
                    <button type="button" onClick={logout}>
                        <i className="fas fa-fw fa-sign-out-alt" aria-hidden="true" />
                        Выйти
                    </button>
                </div>
            ) : !authPage && (
                <div className={styles.account}>
                    <MenuLink to="/auth" icon="sign-in-alt">Войти</MenuLink>
                </div>
            )}
        </aside>
    );
}

export default NavigationBar;
