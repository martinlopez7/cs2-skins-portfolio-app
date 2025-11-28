import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5294', 
});

// Antes de enviar cualquier petición, se mira si hay un Token guardado y se lo pegamos automáticamente a la cabecera para no escribir el token manualmente en cada request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;