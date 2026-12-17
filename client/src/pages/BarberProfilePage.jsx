import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Star, Award } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { formatPrice, getTodayISO } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function BarberProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, pick } = useLanguage();

  const [barber, setBarber] = useState(null);
  const [services, setServices] = useState([]);
  const [date, setDate] = useState(getTodayISO());
  const [slotInfo, setSlotInfo] = useState({ worksOnDay: true, slots: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getBarberById(id), api.getServices()])
      .then(([b, allServices]) => {
        setBarber(b);
        const barberServiceIds = b.services || [];
        setServices(allServices.filter((s) => barberServiceIds.includes(s.id)));
      })
      .catch(() => setBarber(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !date) return;
    api.getBarberSlots(id, date).then(setSlotInfo).catch(() => {});
  }, [id, date]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">{t.common.loading}</div>
      </section>
    );
  }

  if (!barber) {
    return (
      <section className="section">
        <div className="container">
          <h2>{t.common.notFound}</h2>
          <Link to="/barbers" className="btn btn-outline" style={{ marginTop: 16 }}>
            {t.barber.backToBarbers}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-fade">
      <div className="container">
        <Link to="/barbers" className="btn btn-outline btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} />
          {t.barber.backToBarbers}
        </Link>

        <div className="profile-hero">
          <img src={barber.photo} alt={barber.name} className="profile-photo" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <StatusBadge status={barber.availability} type="barber" />
              <span className="barber-rating">
                <Star size={16} fill="currentColor" />
                {Number(barber.rating).toFixed(1)}
              </span>
            </div>

            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {barber.name}
            </h1>
            <p style={{ color: 'var(--accent)', fontWeight: 600 }}>{pick(barber.specialization)}</p>

            <div>
              <h3 style={{ fontSize: '0.95rem', marginBottom: 6 }}>{t.barber.biography}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>{pick(barber.bio)}</p>
            </div>

            <div className="barber-meta-row" style={{ maxWidth: 460 }}>
              <div>
                <span className="barber-meta-label">{t.barber.expLabel}</span>
                <span className="barber-meta-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Award size={14} /> {barber.experience} {t.barber.yearsExp}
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

            <div>
              <button
                type="button"
                className="btn btn-accent"
                disabled={barber.availability === 'offline'}
                onClick={() => navigate(`/booking?barber=${barber.id}`)}
              >
                <Calendar size={18} />
                {t.barber.bookNow}
              </button>
            </div>
          </div>
        </div>

        <div className="profile-details-grid">
          <div className="panel-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 18 }}>
              {t.barber.servicesOffered}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {services.map((srv) => (
                <div
                  key={srv.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{pick(srv.name)}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {srv.duration} {t.common.min}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--accent)' }}>
                    {formatPrice(srv.price, t.common.currency)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 14 }}>
              {t.barber.scheduleTitle}
            </h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              <div>
                <strong>{t.barber.workingDays}:</strong> {(barber.schedule?.days || []).join(', ')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <Clock size={15} />
                <strong>{t.barber.workingHours}:</strong> {barber.schedule?.start} – {barber.schedule?.end}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">{t.barber.availableSlotsFor}</label>
              <input
                type="date"
                className="form-control"
                value={date}
                min={getTodayISO()}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {!slotInfo.worksOnDay ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.barber.dayOff}</p>
            ) : (
              <div className="slots-grid">
                {slotInfo.slots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slot.available}
                    className="slot-btn"
                    onClick={() => navigate(`/booking?barber=${barber.id}&date=${date}&time=${slot.time}`)}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
