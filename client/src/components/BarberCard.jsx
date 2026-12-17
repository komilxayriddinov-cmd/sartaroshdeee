import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from './StatusBadge';

export default function BarberCard({ barber }) {
  const { t, pick } = useLanguage();

  return (
    <article className="barber-card">
      <div className="barber-card-media">
        <img src={barber.photo} alt={barber.name} loading="lazy" />
        <div className="barber-status-float">
          <StatusBadge status={barber.availability} type="barber" />
        </div>
      </div>

      <div className="barber-card-body">
        <div className="barber-card-top">
          <h3 className="barber-name">{barber.name}</h3>
          <span className="barber-rating">
            <Star size={15} fill="currentColor" />
            {Number(barber.rating).toFixed(1)}
          </span>
        </div>

        <p className="barber-spec">{pick(barber.specialization)}</p>

        <div className="barber-meta-row">
          <div>
            <span className="barber-meta-label">{t.barber.expLabel}</span>
            <span className="barber-meta-val">
              {barber.experience} {t.barber.yearsExp}
            </span>
          </div>
          <div>
            <span className="barber-meta-label">{t.barber.priceLabel}</span>
            <span className="barber-meta-val">{formatPrice(barber.price, t.common.currency)}</span>
          </div>
          <div>
            <span className="barber-meta-label">{t.barber.completedLabel}</span>
            <span className="barber-meta-val">{barber.completedAppointments}+</span>
          </div>
        </div>

        <Link to={`/barbers/${barber.id}`} className="btn btn-outline" style={{ width: '100%', marginTop: 6 }}>
          {t.barber.viewProfile}
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
