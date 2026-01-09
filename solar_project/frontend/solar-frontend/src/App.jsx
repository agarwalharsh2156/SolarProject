import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext'; // Import the provider
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage'; // We will build this next
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';
import DetectPage from './pages/DetectPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <BrowserRouter>
      {/* Wrap everything in AuthProvider */}
      <AuthProvider>
        <Navbar/>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/detect" element={<DetectPage />}/>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;