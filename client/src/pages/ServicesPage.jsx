import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { formatPrice } from '../utils/formatters';

export default function ServicesPage() {
  const { t, pick } = useLanguage();
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.getServices().then(setServices).catch(() => {});
  }, []);

  return (
    <section className="section page-fade">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">{t.home.servicesEyebrow}</span>
            <h1 className="section-title">{t.home.servicesTitle}</h1>
          </div>
          <Link to="/booking" className="btn btn-accent">
            <Calendar size={16} />
            {t.hero.bookBtn}
          </Link>
        </div>

        <div className="services-grid">
          {services.map((srv) => (
            <div key={srv.id} className="service-item">
              <div>
                <h2 className="service-title">{pick(srv.name)}</h2>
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
  );
}
