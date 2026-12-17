import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AdminSchedulePage() {
  const { t } = useLanguage();
  const [barbers, setBarbers] = useState([]);
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    api.getBarbers().then(setBarbers).catch(() => {});
  }, []);

  const toggleDay = (barberId, day) => {
    setBarbers((prev) =>
      prev.map((b) => {
        if (b.id !== barberId) return b;
        const days = b.schedule?.days || [];
        const nextDays = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
        return { ...b, schedule: { ...b.schedule, days: nextDays } };
      })
    );
  };

  const updateTime = (barberId, field, value) => {
    setBarbers((prev) =>
      prev.map((b) =>
        b.id === barberId ? { ...b, schedule: { ...b.schedule, [field]: value } } : b
      )
    );
  };

  const saveBarberSchedule = async (barber) => {
    await api.updateBarber(barber.id, { schedule: barber.schedule });
    setSavedId(barber.id);
    setTimeout(() => setSavedId(''), 2000);
  };

  return (
    <div>
      <h1 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 22 }}>
        {t.admin.nav.schedule}
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {barbers.map((b) => (
          <div key={b.id} className="panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
              <strong>{b.name}</strong>
              <button type="button" className="btn btn-accent btn-sm" onClick={() => saveBarberSchedule(b)}>
                {savedId === b.id ? 'Saved ✓' : t.admin.actions.save}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {ALL_DAYS.map((day) => {
                const active = b.schedule?.days?.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => toggleDay(b.id, day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div className="form-group">
                <label className="form-label">Start</label>
                <input
                  type="time"
                  className="form-control"
                  value={b.schedule?.start || '09:00'}
                  onChange={(e) => updateTime(b.id, 'start', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">End</label>
                <input
                  type="time"
                  className="form-control"
                  value={b.schedule?.end || '20:00'}
                  onChange={(e) => updateTime(b.id, 'end', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
