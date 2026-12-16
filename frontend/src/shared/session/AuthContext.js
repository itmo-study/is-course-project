import { createContext, useContext } from 'react';

export const AuthContext = createContext();

// хук для удобного доступа к AuthContext
export const useAuth = () => useContext(AuthContext);
