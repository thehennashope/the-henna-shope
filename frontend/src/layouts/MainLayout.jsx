import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FloatingWhatsApp, Toast } from '../components/FeedbackWidgets';
import { useStore } from '../context/StoreContext';

export default function MainLayout() {
  const { notice } = useStore();
  const location = useLocation();
  const isCartPage = location.pathname === '/cart';

  return (
    <div className="app">
      <Navbar />
      <Outlet />
      {!isCartPage && <Footer />}
      <Toast message={notice} />
      {!isCartPage && <FloatingWhatsApp />}
    </div>
  );
}
