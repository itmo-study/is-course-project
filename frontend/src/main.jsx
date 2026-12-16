import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './app/App.jsx'
import {AuthProvider} from "./features/auth/context/AuthProvider.jsx";
import {DataProvider} from "./features/catalog/context/DataProvider.jsx";
import {NotificationProvider} from "./shared/notifications/NotificationProvider.jsx";

createRoot(document.getElementById('root')).render(
    // вероятно, стрикт мод мешает вебсокетам (не было проверено)
/*  <StrictMode>
      <AuthProvider>
          <App />
      </AuthProvider>
  </StrictMode>,*/

    <NotificationProvider>
        <DataProvider>
            <AuthProvider>
                <App />
            </AuthProvider>
        </DataProvider>
    </NotificationProvider>
)
