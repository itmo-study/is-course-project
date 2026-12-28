import '../styles/App.css'

import {useEffect} from "react";
import {HashRouter, Route, Routes} from "react-router-dom";

import BuildsPage from "../pages/BuildsPage/BuildsPage.jsx";
import NavigationBar from "../layouts/NavigationBar/NavigationBar.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import AuthPage from "../pages/AuthPage/AuthPage.jsx";
import AdminPage from "../pages/AdminPage/AdminPage.jsx";
import ForbiddenPage from "../pages/ForbiddenPage/ForbiddenPage.jsx";
import NotFoundPage from "../pages/NotFoundPage/NotFoundPage.jsx";
import CatalogPage from "../pages/CatalogPage/CatalogPage.jsx";
import CharacterPage from "../pages/CharacterPage/CharacterPage.jsx";
import CreateMatchPage from "../pages/CreateMatchPage/CreateMatchPage.jsx";
import BuildGeneratorPage from "../pages/BuildGeneratorPage/BuildGeneratorPage.jsx";
import ProfilePage from "../pages/ProfilePage/ProfilePage.jsx";
import DiceRollerPage from "../pages/DiceRollerPage/DiceRollerPage.jsx";

function Page({title, children}) {
    useEffect(() => {
        document.title = title ? `${title} — DBD Builds` : "DBD Builds";
    }, [title]);

    return children;
}

const routes = [
    {path: "/", title: "Каталог", element: <CatalogPage />},
    {path: "/forbidden", title: "Доступ запрещён", element: <ForbiddenPage />},
    {path: "/auth", title: "Вход и регистрация", element: <AuthPage />},
    {path: "/admin", title: "Панель управления", element: <AdminPage />, requiredRoles: ["ROLE_ADMIN"]},
    {path: "/main", title: "Билды", element: <BuildsPage />, requiredRoles: ["ROLE_USER"]},
    {path: "/character/:side/:id", title: "Персонаж", element: <CharacterPage />},
    {path: "/character/:text", title: "Персонаж", element: <CharacterPage />},
    {path: "/add-match", title: "Добавление матча", element: <CreateMatchPage />, requiredRoles: ["ROLE_USER"]},
    {path: "/generate-build", title: "Генератор билдов", element: <BuildGeneratorPage />, requiredRoles: ["ROLE_USER"]},
    {path: "/roll-dice", title: "Бросок кубика", element: <DiceRollerPage />, requiredRoles: ["ROLE_USER"]},
    {path: "/id", title: "Профиль", element: <ProfilePage />, requiredRoles: ["ROLE_USER"]},
    {path: "*", title: "Страница не найдена", element: <NotFoundPage />}
];

function App() {
  return (
      <HashRouter>
          <div className="appLayout">
              <NavigationBar />
              <main className="pageContent">
                  <Routes>
                      {routes.map(({path, title, element, requiredRoles}) => {
                          const page = <Page title={title}>{element}</Page>;
                          const content = requiredRoles
                              ? <ProtectedRoute requiredRoles={requiredRoles}>{page}</ProtectedRoute>
                              : page;
                          return <Route key={path} path={path} element={content} />;
                      })}
                  </Routes>
              </main>
          </div>
      </HashRouter>
  )
}

export default App
