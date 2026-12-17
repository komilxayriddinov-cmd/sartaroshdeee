import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';

import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import BarbersPage from './pages/BarbersPage';
import BarberProfilePage from './pages/BarberProfilePage';
import BookingPage from './pages/BookingPage';
import ServicesPage from './pages/ServicesPage';
import NotFoundPage from './pages/NotFoundPage';

import AdminLoginPage from './admin/AdminLoginPage';
import DashboardPage from './admin/DashboardPage';
import AdminBarbersPage from './admin/AdminBarbersPage';
import AdminAppointmentsPage from './admin/AdminAppointmentsPage';
import AdminCustomersPage from './admin/AdminCustomersPage';
import AdminServicesPage from './admin/AdminServicesPage';
import AdminSchedulePage from './admin/AdminSchedulePage';
import AdminStatisticsPage from './admin/AdminStatisticsPage';
import AdminSettingsPage from './admin/AdminSettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/barbers" element={<BarbersPage />} />
                <Route path="/barbers/:id" element={<BarberProfilePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="barbers" element={<AdminBarbersPage />} />
                <Route path="appointments" element={<AdminAppointmentsPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="services" element={<AdminServicesPage />} />
                <Route path="schedule" element={<AdminSchedulePage />} />
                <Route path="statistics" element={<AdminStatisticsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
