import { readDB, getDayName, generateTimeSlots } from '../services/storageService.js';

export function getAllBarbers(req, res) {
  const db = readDB();
  res.json(db.barbers);
}

export function getBarberById(req, res) {
  const db = readDB();
  const barber = db.barbers.find((b) => b.id === req.params.id);
  if (!barber) {
    return res.status(404).json({ error: 'Barber not found' });
  }
  res.json(barber);
}

export function getBarberSlots(req, res) {
  const { id } = req.params;
  const { date } = req.query;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Valid date query (YYYY-MM-DD) is required' });
  }

  const db = readDB();
  const barber = db.barbers.find((b) => b.id === id);
  if (!barber) {
    return res.status(404).json({ error: 'Barber not found' });
  }

  const dayName = getDayName(date);
  const worksOnDay = barber.schedule?.days?.includes(dayName);

  if (!worksOnDay || barber.availability === 'offline') {
    return res.json({
      barberId: id,
      date,
      worksOnDay: false,
      slots: [],
    });
  }

  const interval = db.shopSettings?.workingHours?.slotDurationMinutes || 60;
  const allSlots = generateTimeSlots(barber.schedule.start, barber.schedule.end, interval);

  // Active bookings (pending or confirmed) block the slot
  const bookedTimes = new Set(
    db.appointments
      .filter(
        (a) =>
          a.barberId === id &&
          a.date === date &&
          a.status !== 'cancelled'
      )
      .map((a) => a.time)
  );

  // If date is today, disable past hours
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const slots = allSlots.map((time) => {
    const [h, m] = time.split(':').map(Number);
    const isPast = date === todayStr && h * 60 + m <= currentMins;
    const isBooked = bookedTimes.has(time);
    return {
      time,
      available: !isBooked && !isPast,
      reason: isBooked ? 'booked' : isPast ? 'past' : null,
    };
  });

  res.json({
    barberId: id,
    date,
    worksOnDay: true,
    slots,
  });
}
