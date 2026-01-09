import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
    const { user, logout } = useAuth(); // Get user info and logout function
    const navigate = useNavigate();

    // State to hold the detailed profile data from the backend
    const [profileData, setProfileData] = useState(null);

    useEffect(() => {
        // 1. Define the fetch function
        const fetchProfile = async () => {
            try {
                // We don't need to manually add the token here.
                // Our axios.js "Interceptor" does it automatically!
                const res = await api.get('users/');

                // The API returns a list [{}], so we take the first item
                setProfileData(res.data[0]);
            } catch (err) {
                console.error("Failed to fetch profile", err);
                // If error (e.g., token expired), kick them out
                if (err.response && err.response.status === 401) {
                    logout();
                    navigate('/login');
                }
            }
        };

        // 2. Call it if we have a user
        if (user) {
            fetchProfile();
        }
    }, [user, logout, navigate]);

    // If simply not logged in yet
    if (!user) return <p>Please log in.</p>;

    return (
        <div style={{ padding: '20px' }}>
            <h1>My Profile</h1>

            {/* Show Loading state until data arrives */}
            {!profileData ? (
                <p>Loading profile details...</p>
            ) : (
                <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
                    {/* Display Profile Image if it exists */}
                    {profileData.profile_image && (
                        <img
                            src={profileData.profile_image}
                            alt="Profile"
                            style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                    )}

                    <h3>{profileData.username}</h3>
                    <p><strong>Email:</strong> {profileData.email}</p>
                    <p><strong>Phone:</strong> {profileData.phone}</p>
                    <p><strong>Maps API Key:</strong> {profileData.maps_api_key || "Not Set"}</p>

                    <button
                        onClick={() => { logout(); navigate('/login'); }}
                        style={{ marginTop: '20px', backgroundColor: '#ff4444', color: 'white', border: 'none', padding: '10px' }}
                    >
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}