import '../styles/App.css'

import {useEffect} from "react";
import {HashRouter, Route, Routes} from "react-router-dom";

import DlcCatalogPage from "../pages/DlcCatalogPage/DlcCatalogPage.jsx";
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
    {path: "/", element: <DlcCatalogPage />},
    {path: "/forbidden", title: "Доступ запрещён", element: <ForbiddenPage />},
    {path: "/auth", title: "Вход и регистрация", element: <AuthPage />},
    {path: "/admin", title: "Панель управления", element: <AdminPage />, requiredRoles: ["ROLE_ADMIN"]},
    {path: "/main", title: "Каталог билдов и перков", element: <CatalogPage />, requiredRoles: ["ROLE_USER"]},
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
          <Routes>
              {routes.map(({path, title, element, requiredRoles}) => {
                  const page = <Page title={title}>{element}</Page>;
                  const content = requiredRoles
                      ? <ProtectedRoute requiredRoles={requiredRoles}>{page}</ProtectedRoute>
                      : page;
                  return <Route key={path} path={path} element={content} />;
              })}


{/*                      <Route path="/main" element={<CatalogPage pageTitle="Главная" />} />
              <Route path="/character/:text" element={<CharacterPage pageTitle="Персонаж" />} />
              <Route path="/add-match" element={<CreateMatchPage />} />
              <Route path="/generate-build" element={<BuildGeneratorPage />} />
              <Route path="/roll-dice" element={<DiceRollerPage />} />
              <Route path="/id" element={<ProfilePage />} />*/}
          </Routes>
      </HashRouter>
  )
}

export default App
