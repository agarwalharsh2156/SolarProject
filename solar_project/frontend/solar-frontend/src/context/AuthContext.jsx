import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Helper: Fetch user details from Django using the token
    const loadUserProfile = async () => { // <--- NEW FUNCTION
        try {
            const res = await api.get('users/');
            // The API returns an array: [{ username: "Harsh", maps_api_key: "...", ... }]
            // We merge the existing token with this new data
            const profile = res.data[0];
            setUser(prev => ({ ...prev, ...profile }));
        } catch (err) {
            console.error("Failed to load user profile", err);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            // 1. Restore the token immediately so the app knows we are "technically" logged in
            setUser({ token: token });

            // 2. Go fetch the actual profile data (Name, API Key, etc.)
            // We call this *after* setting the token because api.get needs the token in state/localStorage
            loadUserProfile().finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (username, password) => {
        const res = await api.post('token/', { username, password });

        localStorage.setItem('accessToken', res.data.access);
        localStorage.setItem('refreshToken', res.data.refresh);

        // Set token first
        setUser({ token: res.data.access });

        // Then fetch profile immediately so the next page has the data
        await loadUserProfile(); // <--- WAIT FOR THIS BEFORE FINISHING LOGIN

        return true;
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);