import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5294', 
});

// Interceptor: "Truco de magia"
// Antes de enviar cualquier petición, miramos si hay un Token guardado
// y se lo pegamos automáticamente a la cabecera.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;