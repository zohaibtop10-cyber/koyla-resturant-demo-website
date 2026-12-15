import React, { useState } from 'react';
import AdminManagementPage from './pages/AdminManagementPage';
import ToastStack from './components/flavoro/ToastStack';

export default function RMSApp() {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const handleOpenPublicWebsite = () => {
    // Open public website in separate tab or window
    const publicUrl = window.location.hostname === 'localhost'
      ? 'http://localhost:3000'
      : 'https://publicwebsite.com';
    window.open(publicUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#070504] text-white font-sans antialiased selection:bg-[#FF5500] selection:text-black">
      <AdminManagementPage onNavigateHome={handleOpenPublicWebsite} />
      <ToastStack toasts={toasts} />
    </div>
  );
}
