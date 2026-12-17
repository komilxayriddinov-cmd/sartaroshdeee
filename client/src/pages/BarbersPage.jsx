import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import BarberCard from '../components/BarberCard';

export default function BarbersPage() {
  const { t } = useLanguage();
  const [barbers, setBarbers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBarbers()
      .then(setBarbers)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'available' ? barbers.filter((b) => b.availability === 'available') : barbers;

  return (
    <section className="section page-fade">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Sartaroshdeee</span>
            <h1 className="section-title">{t.barber.allTitle}</h1>
            <p className="section-subtitle">{t.barber.allSubtitle}</p>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('all')}
            >
              {t.barber.filterAll} ({barbers.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'available' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('available')}
            >
              {t.barber.filterAvailable} ({barbers.filter((b) => b.availability === 'available').length})
            </button>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>{t.common.loading}</p>
        ) : (
          <div className="barbers-grid">
            {filtered.map((barber) => (
              <BarberCard key={barber.id} barber={barber} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
