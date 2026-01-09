import React, { useState } from 'react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import { useAuth } from '../context/AuthContext';
import { getAddressFromCoords, getCoordsFromAddress, getStaticMapUrl, urlToFile } from '../utils/mapUtils';
import api from '../api/axios'; // Your Django API

export default function DetectPage() {
    const { user } = useAuth();
    const apiKey = user?.maps_api_key; // Assuming user has this key

    // --- STATE ---
    const [center, setCenter] = useState({ lat: 20.5937, lng: 78.9629 }); // Default
    const [addressInput, setAddressInput] = useState(""); // The text box
    const [displayAddress, setDisplayAddress] = useState("Drag map to select..."); // The label below map
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [status, setStatus] = useState(""); // "Searching...", "Found!", etc.

    // --- 1. SEARCH LOGIC (Manual Entry) ---
    const handleSearch = async (e) => {
        e.preventDefault();
        setStatus("Searching...");
        try {
            const coords = await getCoordsFromAddress(addressInput, apiKey);
            setCenter(coords); // Moves the map
            setStatus("Location found!");
        } catch (err) {
            setStatus("Address not found. Try again.", err);
        }
    };

    // --- 2. DRAG LOGIC (Debounced Reverse Geocode) ---
    // We use a "ref" to hold the timer ID so we can cancel it if the user drags again quickly
    const [dragTimer, setDragTimer] = useState(null);

    const handleCameraChange = (ev) => {
        const newCenter = ev.detail.center;
        setCenter(newCenter);

        // Clear previous timer (if user is still dragging)
        if (dragTimer) clearTimeout(dragTimer);

        // Set new timer for 2.5 seconds (Your requested "Very Sure" delay)
        const timerId = setTimeout(async () => {
            setStatus("Updating address...");
            try {
                const addr = await getAddressFromCoords(newCenter.lat, newCenter.lng, apiKey);
                setDisplayAddress(addr);
                setStatus("");
            } catch (err) {
                setDisplayAddress("Unknown location", err);
            }
        }, 2500);

        setDragTimer(timerId);
    };

    // --- 3. ANALYZE LOGIC (The Expensive Part) ---
    const handleAnalyze = async () => {
        if (!user) return alert("Please log in");
        setIsAnalyzing(true);
        setStatus("Capturing satellite image...");

        try {
            // Step A: Generate Image URL
            const staticUrl = getStaticMapUrl(center.lat, center.lng, apiKey);

            // Step B: Convert to File
            const file = await urlToFile(staticUrl, "satellite_capture.jpg");

            // Step C: Upload to Django
            const formData = new FormData();
            formData.append('address', displayAddress);
            formData.append('latitude', center.lat);
            formData.append('longitude', center.lng);
            formData.append('input_image', file);

            setStatus("Uploading to server...");
            const res = await api.post('detections/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setStatus("Analysis Complete! Redirecting...");
            // For now, just log it. Later we redirect to results.
            console.log("Success:", res.data);
            alert("Detection queued! ID: " + res.data.id);

        } catch (err) {
            console.error(err);
            setStatus("Error during analysis.");
        } finally {
            setIsAnalyzing(false);
        }
    };
    if (!user) return <div>Please log in.</div>;

    if (!apiKey) return <div>Can't find your Maps API Key...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)' }}>

            {/* Search Bar Area */}
            <div style={{ padding: '15px', background: '#f8f9fa', display: 'flex', gap: '10px' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', flex: 1, gap: '10px' }}>
                    <input
                        type="text"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        placeholder="Type address (e.g. 123 MG Road, Bangalore)"
                        style={{ flex: 1, padding: '10px' }}
                    />
                    <button type="submit" style={{ padding: '10px 20px' }}>Search</button>
                </form>
                <span style={{ alignSelf: 'center', fontSize: '0.9em', color: '#666' }}>{status}</span>
            </div>

            {/* Map Area */}
            <div style={{ flex: 1, position: 'relative' }}>
                <APIProvider apiKey={apiKey}>
                    <Map
                        center={center}
                        zoom={19}
                        mapTypeId="satellite"
                        disableDefaultUI={true}
                        onCameraChanged={handleCameraChange}
                        gestureHandling={'greedy'} // Allows one-finger drag on mobile
                        style={{ width: '100%', height: '100%' }}
                    >
                        {/* The Static Crosshair */}
                        <div style={crosshairStyle}>📍</div>
                    </Map>
                </APIProvider>
            </div>

            {/* Bottom Action Bar */}
            <div style={footerStyle}>
                <div>
                    <strong>Selected Location:</strong>
                    <div style={{ fontSize: '0.9em', color: '#555' }}>{displayAddress}</div>
                    <div style={{ fontSize: '0.8em', color: '#888' }}>
                        {center.lat.toFixed(5)}, {center.lng.toFixed(5)}
                    </div>
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    style={analyzeButtonStyle}
                >
                    {isAnalyzing ? "Processing..." : "ANALYZE ROOF"}
                </button>
            </div>
        </div>
    );
}

// --- Styles ---
const crosshairStyle = {
    position: 'absolute', top: '50%', left: '50%',
    transform: 'translate(-50%, -100%)',
    fontSize: '40px', zIndex: 10, pointerEvents: 'none', color: '#ff4444'
};

const footerStyle = {
    padding: '20px', background: 'white', borderTop: '1px solid #ddd',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
};

const analyzeButtonStyle = {
    backgroundColor: '#28a745', color: 'white', border: 'none',
    padding: '15px 30px', fontSize: '16px', fontWeight: 'bold', borderRadius: '5px',
    cursor: 'pointer', opacity: 1
};