import {Navigate, useLocation} from 'react-router-dom';
import {useAuth} from "../shared/session/AuthContext.js";

const ProtectedRoute = ({ children, requiredRoles }) => {
    const { isAuthenticated, hasRole } = useAuth();
    const location = useLocation();

    // проверка статуса
    if (!isAuthenticated) {
        // если пользователь не авторизован, перенаправляем его на страницу входа
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    if (requiredRoles && !requiredRoles.some(hasRole)) {
        return <Navigate to="/forbidden" state={{ from: location }} replace />;
    }
    // если авторизован, рендерим защищённый компонент
    return children;
};

export default ProtectedRoute;
