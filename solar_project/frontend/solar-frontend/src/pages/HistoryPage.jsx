import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function HistoryPage() {
    const { user } = useAuth();
    const [detections, setDetections] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchHistory = async () => {
            try {
                const res = await api.get('detections/');

                // --- FIX 1: Handle Pagination vs List ---
                // If Django sends { results: [...] }, we take .results
                // If Django sends [...], we take the data directly
                const dataList = Array.isArray(res.data) ? res.data : res.data.results;

                setDetections(dataList || []);
            } catch (err) {
                console.error("Could not fetch history", err);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [user]);

    if (loading) return <div style={{ padding: '20px' }}>Loading history...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <h2>Detection History</h2>

            {detections.length === 0 ? (
                <p>No detections found.</p>
            ) : (
                <div style={gridStyle}>
                    {detections.map((item) => (
                        <div key={item.id} style={cardStyle}>

                            {/* --- FIX 2: Input Image Display --- */}
                            <div style={imageContainerStyle}>
                                <img
                                    src={item.input_image}
                                    alt={`Detection at ${item.address}`}
                                    style={imageStyle}
                                />
                                <span style={badgeStyle}>
                                    {/* --- FIX 3: Correctly accessing the nested JSON --- */}
                                    {item.detection_data?.detections?.length || 0} Panels
                                </span>
                            </div>

                            <div style={{ padding: '15px' }}>
                                <h4 style={{ margin: '0 0 10px 0', fontSize: '1.1em' }}>
                                    {item.address.substring(0, 40)}...
                                </h4>

                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85em', color: '#666' }}>
                                    <span>📅 {new Date(item.created_at).toLocaleDateString()}</span>
                                    <br>
                                    
                                    </br>
                                    <span>Detection at {item.address}</span>
                                    <span>
                                        {/* Check if 'detections' array exists and has items */}
                                        {item.detection_data?.detections?.length > 0
                                            ? <span style={{ color: 'green' }}>Complete ✅</span>
                                            : <span style={{ color: 'orange' }}>Processing ⏳</span>
                                        }
                                    </span>
                                </div>

                                {/* Optional: Show coordinates */}
                                <p style={{ fontSize: '0.8em', color: '#999', marginTop: '10px' }}>
                                    {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// --- Styles ---
const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', // Wider cards
    gap: '25px',
    marginTop: '20px'
};

const cardStyle = {
    border: '1px solid #e0e0e0',
    borderRadius: '12px', // Softer corners
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
    backgroundColor: 'white',
    transition: 'transform 0.2s',
    cursor: 'pointer'
};

const imageContainerStyle = {
    position: 'relative',
    height: '200px',
    backgroundColor: '#f0f0f0'
};

const imageStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
};

const badgeStyle = {
    position: 'absolute',
    bottom: '10px',
    right: '10px',
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8em',
    fontWeight: 'bold'
};