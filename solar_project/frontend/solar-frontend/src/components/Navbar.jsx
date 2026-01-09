import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();

    if (!user) return null; // Don't show nav if not logged in

    return (
        <nav style={{ padding: '10px', background: '#eee', display: 'flex', gap: '15px' }}>
            <Link to="/profile">Profile</Link>
            <Link to="/history">History</Link>
            <Link to="/detect">Detect</Link>
            <button onClick={logout} style={{ marginLeft: 'auto' }}>Logout</button>
        </nav>
    );
}