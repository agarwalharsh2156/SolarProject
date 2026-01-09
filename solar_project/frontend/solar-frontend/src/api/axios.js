import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

// INTERCEPTOR (The "Doorman")
// This code runs *before* every single request leaves your app.
api.interceptors.request.use((config) => {
    // 1. Check if we have a token saved in the browser's local storage
    const token = localStorage.getItem('accessToken');

    // 2. If it exists, attach it to the header like a VIP pass
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;