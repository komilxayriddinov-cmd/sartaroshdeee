import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Scissors, Sun, Moon, Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const LANGS = ['uz', 'ru', 'en'];

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMobile}>
          <span className="brand-mark">
            <Scissors size={18} />
          </span>
          <span>Sartaroshdeee</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/barbers" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.barbers}
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.services}
          </NavLink>
          <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.booking}
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {t.nav.admin}
          </NavLink>
        </nav>

        <div className="nav-actions">
          <div className="lang-switcher" role="group" aria-label="Language switcher">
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

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/booking" className="btn btn-primary btn-sm" style={{ display: 'none' }}>
            {t.nav.booking}
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <NavLink to="/" end className="nav-link" onClick={closeMobile}>
          {t.nav.home}
        </NavLink>
        <NavLink to="/barbers" className="nav-link" onClick={closeMobile}>
          {t.nav.barbers}
        </NavLink>
        <NavLink to="/services" className="nav-link" onClick={closeMobile}>
          {t.nav.services}
        </NavLink>
        <NavLink to="/booking" className="nav-link" onClick={closeMobile}>
          {t.nav.booking}
        </NavLink>
        <NavLink to="/admin" className="nav-link" onClick={closeMobile}>
          {t.nav.admin}
        </NavLink>
      </div>
    </header>
  );
}
