import { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/api/Auth/register', {
        email,
        password
      });

      localStorage.setItem('token', response.data.token);

      Swal.fire({
        title: '¡Bienvenido!',
        text: 'Cuenta creada correctamente',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });

      navigate('/');

    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        const serverErrors = err.response.data;
        setError(JSON.stringify(serverErrors) || 'Error al registrarse.');
      } else {
        Swal.fire({
                title: 'Error',
                text: 'Credenciales incorrectas o fallo en el servidor',
                icon: 'error',
                confirmButtonText: 'Intentar de nuevo'
        });
      }
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Crear Cuenta Nueva</h2>
      <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

        <input
          type="email"
          placeholder="Introduce tu email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: '10px', fontSize: '16px' }}
        />

        <input
          type="password"
          placeholder="Contraseña (Ej: Password123!)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '10px', fontSize: '16px' }}
        />
        <p style={{ fontSize: '12px', color: '#666', textAlign: 'left' }}>
          * La contraseña requiere: Mayúscula, minúscula, número y símbolo.
        </p>

        <button type="submit" style={{ padding: '10px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
          Registrarse
        </button>
      </form>

      {error && <div style={{ color: 'red', marginTop: '10px', fontSize: '14px', wordBreak: 'break-all' }}>{error}</div>}

      <p style={{ marginTop: '20px' }}>
        ¿Ya tienes cuenta? <Link to="/login">Inicia Sesión aquí</Link>
      </p>
    </div>
  );
}

export default RegisterPage;