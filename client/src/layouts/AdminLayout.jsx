import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  UserCheck,
  Scissors,
  Clock,
  BarChart3,
  Settings,
  LogOut,
  Sun,
  Moon,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const LANGS = ['uz', 'ru', 'en'];

export default function AdminLayout() {
  const { logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: t.admin.nav.dashboard },
    { to: '/admin/barbers', icon: Scissors, label: t.admin.nav.barbers },
    { to: '/admin/appointments', icon: CalendarCheck, label: t.admin.nav.appointments },
    { to: '/admin/customers', icon: UserCheck, label: t.admin.nav.customers },
    { to: '/admin/services', icon: Users, label: t.admin.nav.services },
    { to: '/admin/schedule', icon: Clock, label: t.admin.nav.schedule },
    { to: '/admin/statistics', icon: BarChart3, label: t.admin.nav.statistics },
    { to: '/admin/settings', icon: Settings, label: t.admin.nav.settings },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-logo" style={{ fontSize: '1.35rem' }}>
            <span className="brand-mark" style={{ width: 30, height: 30 }}>
              <Scissors size={16} />
            </span>
            <span>Sartaroshdeee</span>
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 6 }}>
            {t.admin.panelTitle}
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button type="button" className="admin-nav-item" onClick={handleLogout} style={{ color: 'var(--status-danger-text)' }}>
          <LogOut size={18} />
          <span>{t.admin.nav.logout}</span>
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <Link to="/" className="btn btn-outline btn-sm">
            <ExternalLink size={14} />
            Website
          </Link>

          <div className="nav-actions">
            <div className="lang-switcher">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`lang-btn ${lang === code ? 'active' : ''}`}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <main className="admin-content page-fade">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
