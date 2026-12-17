import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';

export default function AdminCustomersPage() {
  const { t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getCustomers().then(setCustomers).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 22 }}>
        {t.admin.nav.customers} ({customers.length})
      </h1>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Visits</th>
              <th>Completed</th>
              <th>Total Spent</th>
              <th>Last Visit</th>
              <th>History</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.phone}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.phone}</td>
                <td>{c.visits}</td>
                <td>{c.completedVisits}</td>
                <td>{formatPrice(c.totalSpent, t.common.currency)}</td>
                <td>{c.lastVisit}</td>
                <td>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(c)}>
                    View ({c.bookings.length})
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="admin-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: 14 }}>
              {selected.name} — Booking History
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{selected.phone}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selected.bookings.map((b) => (
                <div key={b.id} className="summary-row">
                  <div>
                    <strong>{b.serviceName}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {b.barberName} • {b.date} {b.time}
                    </div>
                  </div>
                  <strong>{t.admin.status[b.status]}</strong>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, textAlign: 'right' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
