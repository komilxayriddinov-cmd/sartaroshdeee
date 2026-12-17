import { useEffect, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function AdminSettingsPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    api.getShopData().then((d) => setSettings(d.shopSettings)).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.updateSettings(settings);
    setStatusMsg('Settings saved.');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleTelegramTest = async () => {
    const res = await api.testTelegram();
    setStatusMsg(res.sent ? 'Telegram test message sent!' : `Telegram not sent: ${res.reason}`);
  };

  const handleClearDemo = async () => {
    if (!window.confirm('Remove all initial demo bookings?')) return;
    const res = await api.clearDemoBookings();
    setStatusMsg(`Removed ${res.removed} demo bookings.`);
  };

  if (!settings) return <p>{t.common.loading}</p>;

  return (
    <div>
      <h1 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 22 }}>
        {t.admin.nav.settings}
      </h1>

      <div className="booking-layout">
        <form onSubmit={handleSave} className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-control"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Instagram</label>
            <input
              className="form-control"
              value={settings.instagram}
              onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
            />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Open</label>
              <input
                type="time"
                className="form-control"
                value={settings.workingHours?.open || '09:00'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    workingHours: { ...settings.workingHours, open: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Close</label>
              <input
                type="time"
                className="form-control"
                value={settings.workingHours?.close || '21:00'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    workingHours: { ...settings.workingHours, close: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <button type="submit" className="btn btn-accent">
            {t.admin.actions.save}
          </button>
          {statusMsg && <p style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>{statusMsg}</p>}
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="panel-card">
            <h3 style={{ marginBottom: 8 }}>Telegram Bot Integration</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              Token and Chat ID are stored securely in <code>server/.env</code>.
            </p>
            <button type="button" className="btn btn-outline" onClick={handleTelegramTest}>
              <Send size={15} />
              Test Telegram Connection
            </button>
          </div>

          <div className="panel-card">
            <h3 style={{ marginBottom: 8 }}>Demo Data Management</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              Clear initial demo bookings when you are ready to track only live customer appointments.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              style={{ color: 'var(--status-danger-text)' }}
              onClick={handleClearDemo}
            >
              <Trash2 size={15} />
              Clear Demo Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
