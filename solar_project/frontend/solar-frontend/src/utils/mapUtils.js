// src/utils/mapUtils.js

// 1. Get Address from Lat/Lng (Reverse Geocoding)
export const getAddressFromCoords = async (lat, lng, apiKey) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].formatted_address;
    }
    throw new Error("Unable to fetch address");
};

// 2. Get Coords from Address (Forward Geocoding)
export const getCoordsFromAddress = async (address, apiKey) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].geometry.location; // Returns { lat, lng }
    }
    throw new Error("Address not found");
};

// 3. Generate Static Map URL (For the snapshot)
export const getStaticMapUrl = (lat, lng, apiKey) => {
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=17&size=600x600&scale=2&maptype=satellite&key=${apiKey}`;
};

// 4. Convert URL to File (For uploading)
export const urlToFile = async (imageUrl, filename) => {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type });
};