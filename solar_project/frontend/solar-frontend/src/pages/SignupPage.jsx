import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

export default function SignupPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        phone: '',
        maps_api_key: ''
    });
    const [error, setError] = useState('');

    // Handle typing in any input field
    const handleChange = (e) => {
        setFormData({
            ...formData, // Keep existing data
            [e.target.name]: e.target.value // Update only the specific field changed
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // POST to /api/users/ as per documentation
            await api.post('users/', formData);
            alert('Account created! Please login.');
            navigate('/login');
        } catch (err) {
            console.error(err);
            // If the backend sends a specific error message (like "username taken"), show it
            if (err.response && err.response.data) {
                setError(JSON.stringify(err.response.data));
            } else {
                setError('Registration failed.');
            }
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto' }}>
            <h2>Sign Up</h2>
            {error && <p style={{ color: 'red', fontSize: '0.8em' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <input name="username" placeholder="Username" onChange={handleChange} required style={inputStyle} />
                <input name="email" type="email" placeholder="Email" onChange={handleChange} required style={inputStyle} />
                <input name="password" type="password" placeholder="Password" onChange={handleChange} required style={inputStyle} />
                <input name="phone" placeholder="Phone (Optional)" onChange={handleChange} style={inputStyle} />
                <input name="maps_api_key" placeholder="Google Maps API Key" onChange={handleChange} style={inputStyle} />

                <button type="submit" style={{ marginTop: '10px' }}>Register</button>
            </form>

            <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
    );
}

const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '8px',
    marginBottom: '10px'
};