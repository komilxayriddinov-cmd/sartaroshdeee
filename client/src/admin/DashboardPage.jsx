import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [includeDemo, setIncludeDemo] = useState(true);

  const load = () => {
    api.getDashboard(includeDemo).then(setData).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [includeDemo]);

  const handleStatus = async (id, status) => {
    await api.updateAppointmentStatus(id, status);
    load();
  };

  if (!data) return <p>{t.common.loading}</p>;

  const { metrics, barberStats, recentBookings } = data;
  const maxRevenue = Math.max(...barberStats.map((b) => b.revenue), 1);
  const maxApps = Math.max(...barberStats.map((b) => b.totalAppointments), 1);

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: '2.1rem' }}>
            {t.admin.nav.dashboard}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
            Real bookings: {metrics.realBookingsCount} • Demo bookings: {metrics.demoBookingsCount}
          </p>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={includeDemo}
            onChange={(e) => setIncludeDemo(e.target.checked)}
          />
          Include demo data
        </label>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.total}</div>
          <div className="kpi-value">{metrics.totalAppointments}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.today}</div>
          <div className="kpi-value">{metrics.todaysAppointments}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.completed}</div>
          <div className="kpi-value">{metrics.completedAppointments}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.cancelled}</div>
          <div className="kpi-value">{metrics.cancelledAppointments}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.revenue}</div>
          <div className="kpi-value" style={{ fontSize: '1.55rem', color: 'var(--accent)' }}>
            {formatPrice(metrics.totalRevenue, t.common.currency)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t.admin.kpi.activeBarbers}</div>
          <div className="kpi-value">
            {metrics.activeBarbers} / {metrics.totalBarbers}
          </div>
        </div>
      </div>

      <div className="admin-charts-grid">
        <div className="panel-card">
          <h3 style={{ marginBottom: 16 }}>Revenue by Barber</h3>
          {barberStats.map((b) => (
            <div key={b.barberId} className="bar-row">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>{b.name}</span>
                <strong>{formatPrice(b.revenue, t.common.currency)}</strong>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(b.revenue / maxRevenue) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="panel-card">
          <h3 style={{ marginBottom: 16 }}>Appointments by Barber</h3>
          {barberStats.map((b) => (
            <div key={b.barberId} className="bar-row">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>{b.name}</span>
                <strong>{b.totalAppointments}</strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(b.totalAppointments / maxApps) * 100}%`, backgroundColor: 'var(--text-primary)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ marginBottom: 12 }}>Recent Bookings</h3>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {recentBookings.map((app) => (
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
          </tbody>
        </table>
      </div>
    </div>
  );
}
