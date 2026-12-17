# Sartaroshdeee — Gentlemen's Barbershop Booking Platform

Full-stack barbershop booking platform built with React (Vite), Node.js + Express, Telegram Bot API, and a secure owner-only Admin Panel.

## Features
- **Customer Website:** Home, 7 Barbers directory, Barber profiles with live slot availability, Online booking with double-booking prevention.
- **Multilingual (i18n):** Uzbek (`uz`), Russian (`ru`), and English (`en`).
- **Themes:** Light Mode and Dark Mode with persistent preference.
- **Telegram Bot Notifications:** Instant server-side booking alerts sent to the owner's Telegram bot.
- **Owner Admin Panel:** JWT-protected dashboard with KPIs, barber CRUD, appointment management, customer history, services & pricing, work schedules, and statistics.

## Setup

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Fill in TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
