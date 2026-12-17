import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';

const EMPTY_SRV = { name: { uz: '', ru: '', en: '' }, description: { uz: '', ru: '', en: '' }, price: 100000, duration: 45 };

export default function AdminServicesPage() {
  const { t, pick } = useLanguage();
  const [services, setServices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SRV);

  const load = () => api.getServices().then(setServices).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing === 'new') {
      await api.createService(form);
    } else {
      await api.updateService(editing, form);
    }
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    await api.deleteService(id);
    load();
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 22 }}>
        <h1 className="section-title" style={{ fontSize: '2.1rem' }}>
          {t.admin.nav.services}
        </h1>
        <button
          type="button"
          className="btn btn-accent"
          onClick={() => {
            setEditing('new');
            setForm(EMPTY_SRV);
          }}
        >
          <Plus size={16} />
          {t.admin.actions.add}
        </button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>
                  <strong>{pick(s.name)}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{pick(s.description)}</div>
                </td>
                <td>
                  {s.duration} {t.common.min}
                </td>
                <td>{formatPrice(s.price, t.common.currency)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditing(s.id);
                        setForm(s);
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ color: 'var(--status-danger-text)' }}
                      onClick={() => handleDelete(s.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 16 }}>
              {editing === 'new' ? 'Add Service' : 'Edit Service'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="form-control"
                placeholder="Name (EN)"
                value={form.name.en}
                onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value } })}
                required
              />
              <input
                className="form-control"
                placeholder="Name (UZ)"
                value={form.name.uz}
                onChange={(e) => setForm({ ...form, name: { ...form.name, uz: e.target.value } })}
              />
              <input
                className="form-control"
                placeholder="Name (RU)"
                value={form.name.ru}
                onChange={(e) => setForm({ ...form, name: { ...form.name, ru: e.target.value } })}
              />
              <div className="form-grid">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Price"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  required
                />
                <input
                  type="number"
                  className="form-control"
                  placeholder="Duration (min)"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent">
                  {t.admin.actions.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
