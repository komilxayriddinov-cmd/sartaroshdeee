import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RELATIVE_SEED = path.join(__dirname, '..', 'data', 'db.json');
const CWD_SEED = path.resolve(process.cwd(), 'server', 'data', 'db.json');
const SEED_DB_PATH = fs.existsSync(RELATIVE_SEED) ? RELATIVE_SEED : CWD_SEED;
const DB_PATH = process.env.VERCEL ? path.join('/tmp', 'sartaroshdeee-db.json') : SEED_DB_PATH;

function ensureDBFile() {
  if (process.env.VERCEL && !fs.existsSync(DB_PATH)) {
    fs.copyFileSync(SEED_DB_PATH, DB_PATH);
  }
}

export function readDB() {
  ensureDBFile();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function writeDB(data) {
  ensureDBFile();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

/**
 * Generates hourly (or configured interval) time slots for a barber on a given YYYY-MM-DD date.
 */
export function getDayName(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[dt.getDay()];
}

export function generateTimeSlots(startStr = '09:00', endStr = '21:00', intervalMinutes = 60) {
  const [startH, startM] = startStr.split(':').map(Number);
  const [endH, endM] = endStr.split(':').map(Number);
  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;

  const slots = [];
  for (let mins = startTotal; mins < endTotal; mins += intervalMinutes) {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    slots.push(`${h}:${m}`);
  }
  return slots;
}
