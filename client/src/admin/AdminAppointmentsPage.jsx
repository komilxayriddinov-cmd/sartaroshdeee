import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function AdminAppointmentsPage() {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [filters, setFilters] = useState({ date: '', barberId: 'all', status: 'all', search: '' });

  const loadAppointments = () => {
    const params = {};
    if (filters.date) params.date = filters.date;
    if (filters.barberId !== 'all') params.barberId = filters.barberId;
    if (filters.status !== 'all') params.status = filters.status;
    if (filters.search.trim()) params.search = filters.search.trim();

    api.getAdminAppointments(params).then(setAppointments).catch(() => {});
  };

  useEffect(() => {
    api.getBarbers().then(setBarbers).catch(() => {});
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [filters]);

  const handleStatus = async (id, status) => {
    await api.updateAppointmentStatus(id, status);
    loadAppointments();
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h1 className="section-title" style={{ fontSize: '2.1rem' }}>
          {t.admin.nav.appointments}
        </h1>
      </div>

      <div className="panel-card" style={{ marginBottom: 20 }}>
        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search customer or phone..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <input
            type="date"
            className="form-control"
            value={filters.date}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
          <select
            className="form-control"
            value={filters.barberId}
            onChange={(e) => setFilters({ ...filters, barberId: e.target.value })}
          >
            <option value="all">All Barbers</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            className="form-control"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">All Statuses</option>
            <option value="pending">{t.admin.status.pending}</option>
            <option value="confirmed">{t.admin.status.confirmed}</option>
            <option value="completed">{t.admin.status.completed}</option>
            <option value="cancelled">{t.admin.status.cancelled}</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Date & Time</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((app) => (
              <tr key={app.id}>
                <td>
                  <strong>{app.id}</strong>
                  {app.isDemo && (
                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Demo</span>
                  )}
                </td>
                <td>
                  <div>{app.customerName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.customerPhone}</div>
                </td>
                <td>{app.barberName}</td>
                <td>{app.serviceName}</td>
                <td>
                  {app.date} • {app.time}
                </td>
                <td>{formatPrice(app.price, t.common.currency)}</td>
                <td>
                  <StatusBadge status={app.status} type="appointment" />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {app.status === 'pending' && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleStatus(app.id, 'confirmed')}>
                        {t.admin.actions.confirm}
                      </button>
                    )}
                    {(app.status === 'pending' || app.status === 'confirmed') && (
                      <>
                        <button type="button" className="btn btn-accent btn-sm" onClick={() => handleStatus(app.id, 'completed')}>
                          {t.admin.actions.complete}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleStatus(app.id, 'cancelled')}>
                          {t.admin.actions.cancel}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
