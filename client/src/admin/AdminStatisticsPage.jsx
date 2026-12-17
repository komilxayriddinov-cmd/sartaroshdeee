import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';

export default function AdminStatisticsPage() {
  const { t } = useLanguage();
  const [period, setPeriod] = useState('monthly');
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);

  useEffect(() => {
    Promise.all([api.getAdminAppointments(), api.getBarbers()]).then(([apps, bList]) => {
      setAppointments(apps);
      setBarbers(bList);
    });
  }, []);

  const now = new Date();
  const filteredApps = appointments.filter((a) => {
    const appDate = new Date(a.date);
    const diffDays = (now - appDate) / (1000 * 60 * 60 * 24);
    if (period === 'daily') return diffDays >= -1 && diffDays <= 1;
    if (period === 'weekly') return diffDays <= 7;
    return diffDays <= 30;
  });

  const rows = barbers.map((b) => {
    const list = filteredApps.filter((a) => a.barberId === b.id);
    const completed = list.filter((a) => a.status === 'completed');
    const customers = new Set(list.map((a) => a.customerPhone)).size;
    const revenue = completed.reduce((sum, a) => sum + Number(a.price || 0), 0);
    return { ...b, customers, completedCount: completed.length, totalCount: list.length, revenue };
  });

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 22 }}>
        <h1 className="section-title" style={{ fontSize: '2.1rem' }}>
          {t.admin.nav.statistics}
        </h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              type="button"
              className={`btn btn-sm ${period === p ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setPeriod(p)}
              style={{ textTransform: 'capitalize' }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Barber</th>
              <th>Customers</th>
              <th>Total Bookings</th>
              <th>Completed</th>
              <th>Revenue Generated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong>{r.name}</strong>
                </td>
                <td>{r.customers}</td>
                <td>{r.totalCount}</td>
                <td>{r.completedCount}</td>
                <td>
                  <strong style={{ color: 'var(--accent)' }}>{formatPrice(r.revenue, t.common.currency)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
