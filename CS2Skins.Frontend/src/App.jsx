import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: '20px', background: '#333', color: 'white', marginBottom: '20px' }}>
        <Link to="/" style={{ color: 'white', marginRight: '15px', textDecoration: 'none' }}>Inicio</Link>
        <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Iniciar Sesión</Link>
      </nav>

      <Routes>
        <Route path="/" element={<h1 style={{textAlign: 'center'}}>Bienvenido al Gestor de Skins CS2</h1>} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;