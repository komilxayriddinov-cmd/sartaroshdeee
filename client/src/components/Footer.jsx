import { Link } from 'react-router-dom';
import { Scissors, MapPin, Phone, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ shopSettings }) {
  const { t, pick } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: 14 }}>
              <span className="brand-mark">
                <Scissors size={18} />
              </span>
              <span>Sartaroshdeee</span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 340 }}>
              {pick(shopSettings?.tagline) || t.hero.subtitle}
            </p>
          </div>

          <div>
            <h4 style={{ marginBottom: 14, fontSize: '0.95rem' }}>{t.home.visitTitle}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={16} />
                <span>
                  {shopSettings?.workingHours?.open || '09:00'} – {shopSettings?.workingHours?.close || '21:00'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={16} />
                <span>{pick(shopSettings?.address) || '45 Amir Temur Avenue, Tashkent'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} />
                <span>{shopSettings?.phone || '+998 90 123 45 67'}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: 14, fontSize: '0.95rem' }}>Sartaroshdeee</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <Link to="/barbers">{t.nav.barbers}</Link>
              <Link to="/services">{t.nav.services}</Link>
              <Link to="/booking">{t.nav.booking}</Link>
              <Link to="/admin">{t.nav.admin}</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Sartaroshdeee. All rights reserved.</span>
          <span>{shopSettings?.instagram || '@sartaroshdeee.uz'}</span>
        </div>
      </div>
    </footer>
  );
}
