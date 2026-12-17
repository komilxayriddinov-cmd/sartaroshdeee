import { readDB, writeDB } from '../services/storageService.js';
import { sendTestTelegramMessage } from '../services/telegramService.js';

function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getDashboardOverview(req, res) {
  const db = readDB();
  const includeDemo = req.query.includeDemo !== 'false';
  const appointments = includeDemo
    ? db.appointments
    : db.appointments.filter((a) => !a.isDemo);

  const today = getTodayStr();

  const totalAppointments = appointments.length;
  const todaysAppointments = appointments.filter((a) => a.date === today && a.status !== 'cancelled').length;
  const completedAppointments = appointments.filter((a) => a.status === 'completed').length;
  const cancelledAppointments = appointments.filter((a) => a.status === 'cancelled').length;
  const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;
  const totalRevenue = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, a) => sum + Number(a.price || 0), 0);

  const activeBarbers = db.barbers.filter((b) => b.availability !== 'offline').length;

  const barberStats = db.barbers.map((barber) => {
    const barberApps = appointments.filter((a) => a.barberId === barber.id);
    const completed = barberApps.filter((a) => a.status === 'completed');
    const uniqueCustomers = new Set(barberApps.map((a) => a.customerPhone)).size;
    const revenue = completed.reduce((sum, a) => sum + Number(a.price || 0), 0);
    return {
      barberId: barber.id,
      name: barber.name,
      totalAppointments: barberApps.length,
      completedAppointments: completed.length,
      uniqueCustomers,
      revenue,
    };
  });

  res.json({
    metrics: {
      totalAppointments,
      todaysAppointments,
      completedAppointments,
      cancelledAppointments,
      pendingAppointments,
      totalRevenue,
      activeBarbers,
      totalBarbers: db.barbers.length,
      realBookingsCount: db.appointments.filter((a) => !a.isDemo).length,
      demoBookingsCount: db.appointments.filter((a) => a.isDemo).length,
    },
    barberStats,
    recentBookings: appointments.slice(0, 8),
  });
}

export function getAdminAppointments(req, res) {
  const db = readDB();
  const { date, barberId, status, search, includeDemo } = req.query;

  let list = [...db.appointments];
  if (includeDemo === 'false') {
    list = list.filter((a) => !a.isDemo);
  }
  if (date) {
    list = list.filter((a) => a.date === date);
  }
  if (barberId && barberId !== 'all') {
    list = list.filter((a) => a.barberId === barberId);
  }
  if (status && status !== 'all') {
    list = list.filter((a) => a.status === status);
  }
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (a) =>
        a.customerName.toLowerCase().includes(q) ||
        a.customerPhone.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
    );
  }

  res.json(list);
}

export function updateAppointmentStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const db = readDB();
  const idx = db.appointments.findIndex((a) => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  const prevStatus = db.appointments[idx].status;
  db.appointments[idx].status = status;

  // Sync barber's completedAppointments count when transitioning to/from completed
  const barber = db.barbers.find((b) => b.id === db.appointments[idx].barberId);
  if (barber) {
    if (prevStatus !== 'completed' && status === 'completed') {
      barber.completedAppointments = (barber.completedAppointments || 0) + 1;
    } else if (prevStatus === 'completed' && status !== 'completed' && barber.completedAppointments > 0) {
      barber.completedAppointments -= 1;
    }
  }

  writeDB(db);
  res.json(db.appointments[idx]);
}

export function getCustomers(req, res) {
  const db = readDB();
  const map = new Map();

  for (const app of db.appointments) {
    const key = app.customerPhone.replace(/\s+/g, '');
    if (!map.has(key)) {
      map.set(key, {
        name: app.customerName,
        phone: app.customerPhone,
        visits: 0,
        completedVisits: 0,
        totalSpent: 0,
        lastVisit: app.date,
        bookings: [],
      });
    }
    const entry = map.get(key);
    entry.visits += 1;
    if (app.status === 'completed') {
      entry.completedVisits += 1;
      entry.totalSpent += Number(app.price || 0);
    }
    if (app.date > entry.lastVisit) {
      entry.lastVisit = app.date;
    }
    entry.bookings.push(app);
  }

  res.json(Array.from(map.values()));
}

export function createBarber(req, res) {
  const db = readDB();
  const body = req.body || {};
  if (!body.name?.trim()) {
    return res.status(400).json({ error: 'Barber name is required' });
  }

  const newBarber = {
    id: `barber-${Date.now()}`,
    name: body.name.trim(),
    photo: body.photo || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    experience: Number(body.experience) || 1,
    price: Number(body.price) || 100000,
    rating: Number(body.rating) || 4.8,
    completedAppointments: Number(body.completedAppointments) || 0,
    availability: body.availability || 'available',
    specialization: body.specialization || {
      uz: 'Professional sartarosh',
      ru: 'Профессиональный барбер',
      en: 'Professional Barber',
    },
    bio: body.bio || {
      uz: 'Tajribali erkaklar sartaroshi.',
      ru: 'Опытный мужской мастер.',
      en: 'Experienced gentlemen’s barber.',
    },
    schedule: body.schedule || {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      start: '09:00',
      end: '20:00',
    },
    services: Array.isArray(body.services) && body.services.length > 0 ? body.services : db.services.map((s) => s.id),
  };

  db.barbers.push(newBarber);
  writeDB(db);
  res.status(201).json(newBarber);
}

export function updateBarber(req, res) {
  const db = readDB();
  const idx = db.barbers.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Barber not found' });
  }

  db.barbers[idx] = {
    ...db.barbers[idx],
    ...req.body,
    id: db.barbers[idx].id,
  };

  writeDB(db);
  res.json(db.barbers[idx]);
}

export function deleteBarber(req, res) {
  const db = readDB();
  const idx = db.barbers.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Barber not found' });
  }

  const [removed] = db.barbers.splice(idx, 1);
  writeDB(db);
  res.json({ deleted: removed.id });
}

export function createService(req, res) {
  const db = readDB();
  const { name, description, price, duration } = req.body || {};
  if (!name?.en && !name?.uz && !name?.ru) {
    return res.status(400).json({ error: 'Service name is required' });
  }

  const newService = {
    id: `srv-${Date.now()}`,
    name: {
      uz: name.uz || name.en || name.ru,
      ru: name.ru || name.en || name.uz,
      en: name.en || name.uz || name.ru,
    },
    description: description || { uz: '', ru: '', en: '' },
    price: Number(price) || 100000,
    duration: Number(duration) || 45,
  };

  db.services.push(newService);
  writeDB(db);
  res.status(201).json(newService);
}

export function updateService(req, res) {
  const db = readDB();
  const idx = db.services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Service not found' });
  }

  db.services[idx] = {
    ...db.services[idx],
    ...req.body,
    id: db.services[idx].id,
  };
  writeDB(db);
  res.json(db.services[idx]);
}

export function deleteService(req, res) {
  const db = readDB();
  const idx = db.services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Service not found' });
  }

  const [removed] = db.services.splice(idx, 1);
  writeDB(db);
  res.json({ deleted: removed.id });
}

export function updateSettings(req, res) {
  const db = readDB();
  db.shopSettings = {
    ...db.shopSettings,
    ...req.body,
  };
  writeDB(db);
  res.json(db.shopSettings);
}

export async function testTelegram(req, res) {
  const result = await sendTestTelegramMessage();
  res.json(result);
}

export function clearDemoBookings(req, res) {
  const db = readDB();
  const before = db.appointments.length;
  db.appointments = db.appointments.filter((a) => !a.isDemo);
  writeDB(db);
  res.json({ removed: before - db.appointments.length });
}
