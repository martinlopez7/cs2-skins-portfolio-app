import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage'; // <--- IMPORTAR
import DashboardPage from './pages/DashboardPage';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      {/* Barra de navegación simple (opcional, pero útil para depurar) */}
      {/* <nav>...</nav> Puedes quitarla si el Dashboard ya tiene su propio menú */}

      <Routes>
        {/* Ruta protegida */}
        <Route path="/" element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } />
        
        {/* Rutas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} /> {/* <--- NUEVA RUTA */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;