import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api';

export default function MainLayout() {
  const [shopSettings, setShopSettings] = useState(null);

  useEffect(() => {
    api.getShopData().then((data) => setShopSettings(data.shopSettings)).catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer shopSettings={shopSettings} />
    </div>
  );
}
