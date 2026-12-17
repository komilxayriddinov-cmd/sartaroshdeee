import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const EMPTY_BARBER = {
  name: '',
  photo: '',
  experience: 3,
  price: 120000,
  availability: 'available',
  specialization: { uz: '', ru: '', en: '' },
  bio: { uz: '', ru: '', en: '' },
};

export default function AdminBarbersPage() {
  const { t, pick } = useLanguage();
  const [barbers, setBarbers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_BARBER);

  const load = () => api.getBarbers().then(setBarbers).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing('new');
    setForm(EMPTY_BARBER);
  };

  const openEdit = (b) => {
    setEditing(b.id);
    setForm({
      ...b,
      specialization: b.specialization || { uz: '', ru: '', en: '' },
      bio: b.bio || { uz: '', ru: '', en: '' },
    });
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing === 'new') {
      await api.createBarber(form);
    } else {
      await api.updateBarber(editing, form);
    }
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this barber?')) return;
    await api.deleteBarber(id);
    load();
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h1 className="section-title" style={{ fontSize: '2.1rem' }}>
          {t.admin.nav.barbers} ({barbers.length})
        </h1>
        <button type="button" className="btn btn-accent" onClick={openAdd}>
          <Plus size={16} />
          {t.admin.actions.add}
        </button>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Barber</th>
              <th>Experience</th>
              <th>Price</th>
              <th>Completed</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {barbers.map((b) => (
              <tr key={b.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={b.photo}
                      alt={b.name}
                      style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }}
                    />
                    <div>
                      <strong>{b.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {pick(b.specialization)}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{b.experience} yrs</td>
                <td>{formatPrice(b.price, t.common.currency)}</td>
                <td>{b.completedAppointments}</td>
                <td>
                  <StatusBadge status={b.availability} type="barber" />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(b)}>
                      <Pencil size={14} />
                      {t.admin.actions.edit}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ color: 'var(--status-danger-text)' }}
                      onClick={() => handleDelete(b.id)}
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
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 18 }}>
              {editing === 'new' ? 'Add Barber' : 'Edit Barber'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Experience (Years)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Haircut Price</label>
                  <input
                    type="number"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Availability</label>
                <select
                  className="form-control"
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}
                >
                  <option value="available">Available</option>
                  <option value="busy">Busy</option>
                  <option value="offline">Offline</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Photo URL or Upload</label>
                <input
                  className="form-control"
                  placeholder="https://..."
                  value={form.photo}
                  onChange={(e) => setForm({ ...form, photo: e.target.value })}
                />
                <input type="file" accept="image/*" onChange={handlePhotoFile} style={{ marginTop: 6, fontSize: '0.82rem' }} />
              </div>

              <div className="form-group">
                <label className="form-label">Specialization (EN / UZ / RU)</label>
                <input
                  className="form-control"
                  placeholder="English"
                  value={form.specialization.en}
                  onChange={(e) =>
                    setForm({ ...form, specialization: { ...form.specialization, en: e.target.value } })
                  }
                />
                <input
                  className="form-control"
                  placeholder="O'zbekcha"
                  value={form.specialization.uz}
                  onChange={(e) =>
                    setForm({ ...form, specialization: { ...form.specialization, uz: e.target.value } })
                  }
                />
                <input
                  className="form-control"
                  placeholder="Русский"
                  value={form.specialization.ru}
                  onChange={(e) =>
                    setForm({ ...form, specialization: { ...form.specialization, ru: e.target.value } })
                  }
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
