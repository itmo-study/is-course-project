import '../styles/App.css'

import {HashRouter, Route, Routes} from "react-router-dom";

import DlcCatalogPage from "../pages/DlcCatalogPage/DlcCatalogPage.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import AuthPage from "../pages/AuthPage/AuthPage.jsx";
import {AuthProvider} from "../features/auth/context/AuthProvider.jsx";
import {useAuth} from "../shared/session/AuthContext.js";
import AdminPage from "../pages/AdminPage/AdminPage.jsx";
import ForbiddenPage from "../pages/ForbiddenPage/ForbiddenPage.jsx";
import CatalogPage from "../pages/CatalogPage/CatalogPage.jsx";
import CharacterPage from "../pages/CharacterPage/CharacterPage.jsx";
import CreateMatchPage from "../pages/CreateMatchPage/CreateMatchPage.jsx";
import BuildGeneratorPage from "../pages/BuildGeneratorPage/BuildGeneratorPage.jsx";
import ProfilePage from "../pages/ProfilePage/ProfilePage.jsx";
import DiceRollerPage from "../pages/DiceRollerPage/DiceRollerPage.jsx";

function App() {
  const { isAuthenticated } = useAuth();

  // зачем повторно обернул непонятно. уже не помню
  return (
      <>
          <AuthProvider>
              <HashRouter>
                  <Routes>
                      <Route path="/" element={<DlcCatalogPage pageTitle="Домашняя" />} />
                      <Route path="/forbidden" element={<ForbiddenPage pageTitle="Доступ запрещен" />} />
                      <Route path="/auth" element={<AuthPage pageTitle="Войти" isSignedUp={true} />} />
                      <Route path="/admin" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_ADMIN"]}>
                              <AdminPage pageTitle="Панель управления" />
                          </ProtectedRoute>
                      } />

                      <Route path="/main" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_USER"]}>
                              <CatalogPage pageTitle="Главная" />
                          </ProtectedRoute>
                      } />
                      <Route path="/character/:text" element={<CharacterPage pageTitle="Персонаж" />} />
                      <Route path="/add-match" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_USER"]}>
                              <CreateMatchPage />
                          </ProtectedRoute>
                      } />
                      <Route path="/generate-build" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_USER"]}>
                              <BuildGeneratorPage />
                          </ProtectedRoute>
                      } />
                      <Route path="/roll-dice" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_USER"]}>
                              <DiceRollerPage />
                          </ProtectedRoute>
                      } />
                      <Route path="/id" element={
                          <ProtectedRoute isAuthenticated={isAuthenticated} requiredRoles={["ROLE_USER"]}>
                              <ProfilePage />
                          </ProtectedRoute>
                      } />


{/*                      <Route path="/main" element={<CatalogPage pageTitle="Главная" />} />
                      <Route path="/character/:text" element={<CharacterPage pageTitle="Персонаж" />} />
                      <Route path="/add-match" element={<CreateMatchPage />} />
                      <Route path="/generate-build" element={<BuildGeneratorPage />} />
                      <Route path="/roll-dice" element={<DiceRollerPage />} />
                      <Route path="/id" element={<ProfilePage />} />*/}
                  </Routes>
              </HashRouter>
          </AuthProvider>
      </>
  )
}

export default App
