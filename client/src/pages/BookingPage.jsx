import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Calendar, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { formatPrice, getTodayISO } from '../utils/formatters';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const { t, pick } = useLanguage();

  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [slotsData, setSlotsData] = useState({ worksOnDay: true, slots: [] });

  const [form, setForm] = useState({
    barberId: searchParams.get('barber') || '',
    serviceId: '',
    date: searchParams.get('date') || getTodayISO(),
    time: searchParams.get('time') || '',
    customerName: '',
    customerPhone: '',
    comment: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    Promise.all([api.getBarbers(), api.getServices()]).then(([bList, sList]) => {
      setBarbers(bList);
      setServices(sList);
      setForm((prev) => ({
        ...prev,
        barberId: prev.barberId || bList.find((b) => b.availability !== 'offline')?.id || '',
        serviceId: prev.serviceId || sList[0]?.id || '',
      }));
    });
  }, []);

  useEffect(() => {
    if (!form.barberId || !form.date) return;
    api
      .getBarberSlots(form.barberId, form.date)
      .then((res) => {
        setSlotsData(res);
        setForm((prev) => {
          const stillAvailable = res.slots.some((s) => s.time === prev.time && s.available);
          return stillAvailable ? prev : { ...prev, time: '' };
        });
      })
      .catch(() => {});
  }, [form.barberId, form.date]);

  const selectedBarber = barbers.find((b) => b.id === form.barberId);
  const selectedService = services.find((s) => s.id === form.serviceId);

  const validate = () => {
    const next = {};
    if (!form.barberId) next.barberId = t.booking.errors.requiredBarber;
    if (!form.serviceId) next.serviceId = t.booking.errors.requiredService;
    if (!form.date) next.date = t.booking.errors.requiredDate;
    if (!form.time) next.time = t.booking.errors.requiredTime;
    if (!form.customerName.trim()) next.customerName = t.booking.errors.requiredName;
    if (form.customerPhone.replace(/[^\d]/g, '').length < 9) {
      next.customerPhone = t.booking.errors.invalidPhone;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.createBooking(form);
      setConfirmedBooking(res.appointment);
    } catch (err) {
      setServerError(err.message);
      // Refresh slots in case of concurrent booking
      if (form.barberId && form.date) {
        api.getBarberSlots(form.barberId, form.date).then(setSlotsData).catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <section className="section page-fade">
        <div className="container">
          <div className="confirmation-box">
            <CheckCircle2 size={54} style={{ color: 'var(--status-available-text)', margin: '0 auto 16px' }} />
            <h1 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 10 }}>
              {t.booking.successTitle}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>{t.booking.successSub}</p>

            <div style={{ textAlign: 'left', marginBottom: 28 }}>
              <div className="summary-row">
                <span>{t.booking.bookingId}</span>
                <strong>{confirmedBooking.id}</strong>
              </div>
              <div className="summary-row">
                <span>{t.booking.barberLabel}</span>
                <strong>{confirmedBooking.barberName}</strong>
              </div>
              <div className="summary-row">
                <span>{t.booking.serviceLabel}</span>
                <strong>{pick(confirmedBooking.serviceNames) || confirmedBooking.serviceName}</strong>
              </div>
              <div className="summary-row">
                <span>{t.booking.dateLabel}</span>
                <strong>
                  {confirmedBooking.date} • {confirmedBooking.time}
                </strong>
              </div>
              <div className="summary-row">
                <span>{t.booking.statusLabel}</span>
                <strong>{t.admin.status[confirmedBooking.status]}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => {
                  setConfirmedBooking(null);
                  setForm((p) => ({ ...p, time: '', comment: '' }));
                }}
              >
                <Calendar size={16} />
                {t.booking.bookAnother}
              </button>
              <Link to="/" className="btn btn-outline">
                <ArrowLeft size={16} />
                {t.booking.backHome}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-fade">
      <div className="container">
        <div style={{ marginBottom: 34 }}>
          <span className="section-eyebrow">Sartaroshdeee</span>
          <h1 className="section-title">{t.booking.title}</h1>
          <p className="section-subtitle">{t.booking.subtitle}</p>
        </div>

        <div className="booking-layout">
          <form onSubmit={handleSubmit} className="panel-card">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">{t.booking.selectBarber}</label>
                <select
                  className="form-control"
                  value={form.barberId}
                  onChange={(e) => setForm({ ...form, barberId: e.target.value, time: '' })}
                >
                  {barbers.map((b) => (
                    <option key={b.id} value={b.id} disabled={b.availability === 'offline'}>
                      {b.name} ({t.barber.status[b.availability]})
                    </option>
                  ))}
                </select>
                {errors.barberId && <span className="form-error">{errors.barberId}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t.booking.selectService}</label>
                <select
                  className="form-control"
                  value={form.serviceId}
                  onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {pick(s.name)} — {formatPrice(s.price, t.common.currency)}
                    </option>
                  ))}
                </select>
                {errors.serviceId && <span className="form-error">{errors.serviceId}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label">{t.booking.selectDate}</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.date}
                  min={getTodayISO()}
                  onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label">{t.booking.selectTime}</label>
                {!form.barberId || !form.date ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.booking.chooseBarberFirst}</p>
                ) : !slotsData.worksOnDay ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.barber.dayOff}</p>
                ) : slotsData.slots.every((s) => !s.available) ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.booking.noSlots}</p>
                ) : (
                  <div className="slots-grid">
                    {slotsData.slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        className={`slot-btn ${form.time === slot.time ? 'selected' : ''}`}
                        onClick={() => setForm({ ...form, time: slot.time })}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                )}
                {errors.time && <span className="form-error">{errors.time}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t.booking.customerName}</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Azizbek"
                />
                {errors.customerName && <span className="form-error">{errors.customerName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">{t.booking.customerPhone}</label>
                <input
                  type="tel"
                  className="form-control"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="+998 90 123 45 67"
                />
                {errors.customerPhone && <span className="form-error">{errors.customerPhone}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label">{t.booking.comment}</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder={t.booking.commentPlaceholder}
                />
              </div>
            </div>

            {serverError && (
              <p className="form-error" style={{ marginTop: 14, fontSize: '0.9rem' }}>
                {serverError}
              </p>
            )}

            <button type="submit" className="btn btn-accent" disabled={submitting} style={{ width: '100%', marginTop: 22 }}>
              {submitting ? t.booking.submitting : t.booking.confirmBtn}
            </button>
          </form>

          <aside className="panel-card summary-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', marginBottom: 14 }}>
              {t.booking.summaryTitle}
            </h2>
            <div className="summary-row">
              <span>{t.booking.barberLabel}</span>
              <strong>{selectedBarber?.name || '—'}</strong>
            </div>
            <div className="summary-row">
              <span>{t.booking.serviceLabel}</span>
              <strong>{selectedService ? pick(selectedService.name) : '—'}</strong>
            </div>
            <div className="summary-row">
              <span>{t.booking.dateLabel}</span>
              <strong>{form.date || '—'}</strong>
            </div>
            <div className="summary-row">
              <span>{t.booking.timeLabel}</span>
              <strong>{form.time || '—'}</strong>
            </div>
            <div className="summary-row" style={{ borderBottom: 'none', paddingTop: 16 }}>
              <span>{t.booking.totalLabel}</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--accent)' }}>
                {selectedService ? formatPrice(selectedService.price, t.common.currency) : '—'}
              </strong>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
