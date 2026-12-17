import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, MapPin, Phone, Star, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { formatPrice } from '../utils/formatters';
import BarberCard from '../components/BarberCard';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1600&q=85';

export default function HomePage() {
  const { t, pick } = useLanguage();
  const [barbers, setBarbers] = useState([]);
  const [shopData, setShopData] = useState({ services: [], reviews: [], shopSettings: null });

  useEffect(() => {
    api.getBarbers().then(setBarbers).catch(() => {});
    api.getShopData().then(setShopData).catch(() => {});
  }, []);

  const featuredBarbers = barbers.slice(0, 3);
  const totalCompleted = barbers.reduce((acc, b) => acc + (b.completedAppointments || 0), 0);

  return (
    <div className="page-fade">
      {/* Hero */}
      <section className="hero">
        <img src={HERO_IMAGE} alt="Sartaroshdeee Barbershop Interior" className="hero-bg" />
        <div className="hero-overlay" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <Sparkles size={14} />
              <span>{t.hero.badge}</span>
            </div>
            <h1 className="hero-title">{t.hero.title}</h1>
            <p className="hero-subtitle">{t.hero.subtitle}</p>
            <div className="hero-cta-group">
              <Link to="/booking" className="btn btn-accent">
                <Calendar size={18} />
                {t.hero.bookBtn}
              </Link>
              <Link to="/barbers" className="btn btn-outline" style={{ color: '#f8f6f2', borderColor: 'rgba(255,255,255,0.35)' }}>
                {t.hero.barbersBtn}
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">{barbers.length || 7}</div>
                <div className="hero-stat-label">{t.hero.statBarbers}</div>
              </div>
              <div>
                <div className="hero-stat-value">{totalCompleted ? `${totalCompleted}+` : '3,700+'}</div>
                <div className="hero-stat-label">{t.hero.statClients}</div>
              </div>
              <div>
                <div className="hero-stat-value">4.9 ★</div>
                <div className="hero-stat-label">{t.hero.statRating}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section">
        <div className="container" style={{ maxWidth: 840, textAlign: 'center' }}>
          <span className="section-eyebrow">{t.home.aboutEyebrow}</span>
          <h2 className="section-title">{t.home.aboutTitle}</h2>
          <p className="section-subtitle" style={{ margin: '16px auto 0', maxWidth: 660 }}>
            {t.home.aboutDesc}
          </p>
        </div>
      </section>

      {/* Featured Barbers */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t.home.featuredEyebrow}</span>
              <h2 className="section-title">{t.home.featuredTitle}</h2>
            </div>
            <Link to="/barbers" className="btn btn-outline">
              {t.home.viewAllBarbers}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="barbers-grid">
            {featuredBarbers.map((barber) => (
              <BarberCard key={barber.id} barber={barber} />
            ))}
          </div>
        </div>
      </section>

      {/* Services & Prices */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t.home.servicesEyebrow}</span>
              <h2 className="section-title">{t.home.servicesTitle}</h2>
            </div>
            <Link to="/services" className="btn btn-outline">
              {t.home.viewAllServices}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="services-grid">
            {shopData.services.slice(0, 6).map((srv) => (
              <div key={srv.id} className="service-item">
                <div>
                  <h3 className="service-title">{pick(srv.name)}</h3>
                  <p className="service-desc">{pick(srv.description)}</p>
                </div>
                <div className="service-price-box">
                  <div className="service-price">{formatPrice(srv.price, t.common.currency)}</div>
                  <div className="service-duration">
                    {srv.duration} {t.common.min}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t.home.reviewsEyebrow}</span>
              <h2 className="section-title">{t.home.reviewsTitle}</h2>
            </div>
          </div>

          <div className="reviews-grid">
            {shopData.reviews.map((rev) => (
              <article key={rev.id} className="review-card">
                <div style={{ display: 'flex', gap: 4, color: 'var(--accent)' }}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="review-text">“{pick(rev.text)}”</p>
                <div>
                  <div className="review-author">{rev.author}</div>
                  <div className="review-barber">{rev.barberName}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Working Hours & Location */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">{t.home.visitEyebrow}</span>
              <h2 className="section-title">{t.home.visitTitle}</h2>
            </div>
            <Link to="/booking" className="btn btn-primary">
              {t.hero.bookBtn}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="reviews-grid">
            <div className="panel-card">
              <Clock size={22} style={{ color: 'var(--accent)', marginBottom: 12 }} />
              <h3 style={{ marginBottom: 6 }}>{t.home.hoursLabel}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Mon – Sun: {shopData.shopSettings?.workingHours?.open || '09:00'} –{' '}
                {shopData.shopSettings?.workingHours?.close || '21:00'}
              </p>
            </div>
            <div className="panel-card">
              <MapPin size={22} style={{ color: 'var(--accent)', marginBottom: 12 }} />
              <h3 style={{ marginBottom: 6 }}>{t.home.addressLabel}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {pick(shopData.shopSettings?.address) || '45 Amir Temur Avenue, Tashkent'}
              </p>
            </div>
            <div className="panel-card">
              <Phone size={22} style={{ color: 'var(--accent)', marginBottom: 12 }} />
              <h3 style={{ marginBottom: 6 }}>{t.home.phoneLabel}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {shopData.shopSettings?.phone || '+998 90 123 45 67'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
