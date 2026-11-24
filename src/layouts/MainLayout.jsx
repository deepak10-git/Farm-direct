import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DemoBanner from '../components/common/DemoBanner';
import OfflineNotice from '../components/common/OfflineNotice';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-farm-bg text-farm-dark">
      <OfflineNotice />
      <DemoBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
