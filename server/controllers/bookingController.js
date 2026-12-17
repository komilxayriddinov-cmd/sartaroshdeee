import { readDB, writeDB, getDayName } from '../services/storageService.js';
import { sendBookingNotification } from '../services/telegramService.js';

export async function createBooking(req, res) {
  const { barberId, serviceId, date, time, customerName, customerPhone, comment = '' } = req.body || {};

  if (!barberId || !serviceId || !date || !time || !customerName?.trim() || !customerPhone?.trim()) {
    return res.status(400).json({ error: 'All required booking fields must be provided' });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Invalid date format (expected YYYY-MM-DD)' });
  }

  const cleanPhone = customerPhone.replace(/[^\d+]/g, '');
  if (cleanPhone.length < 9) {
    return res.status(400).json({ error: 'Please enter a valid phone number' });
  }

  const db = readDB();
  const barber = db.barbers.find((b) => b.id === barberId);
  if (!barber) {
    return res.status(404).json({ error: 'Selected barber not found' });
  }

  if (barber.availability === 'offline') {
    return res.status(400).json({ error: 'Selected barber is currently offline' });
  }

  const dayName = getDayName(date);
  if (!barber.schedule?.days?.includes(dayName)) {
    return res.status(400).json({ error: 'Barber does not work on the selected day' });
  }

  const service = db.services.find((s) => s.id === serviceId);
  if (!service) {
    return res.status(404).json({ error: 'Selected service not found' });
  }

  // Prevent double booking
  const conflict = db.appointments.find(
    (a) =>
      a.barberId === barberId &&
      a.date === date &&
      a.time === time &&
      a.status !== 'cancelled'
  );

  if (conflict) {
    return res.status(409).json({ error: 'This time slot is already booked. Please choose another time.' });
  }

  const nextNum = 1001 + db.appointments.length;
  const newAppointment = {
    id: `SRT-${nextNum}`,
    barberId: barber.id,
    barberName: barber.name,
    serviceId: service.id,
    serviceName: service.name.en,
    serviceNames: service.name,
    price: service.price,
    date,
    time,
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    comment: String(comment || '').trim(),
    status: 'pending',
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  db.appointments.unshift(newAppointment);
  writeDB(db);

  // Send Telegram notification asynchronously without blocking response failure
  const telegramResult = await sendBookingNotification(newAppointment);

  return res.status(201).json({
    appointment: newAppointment,
    telegramNotified: telegramResult.sent,
  });
}
