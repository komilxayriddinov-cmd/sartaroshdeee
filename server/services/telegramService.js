/**
 * Sends a formatted booking notification to the owner's Telegram bot.
 * Token and chat ID are read strictly from server-side environment variables.
 */
export async function sendBookingNotification(appointment) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId || token === 'your_telegram_bot_token_here') {
    console.info('[Telegram] Skipping notification: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured.');
    return { sent: false, reason: 'not_configured' };
  }

  const commentText = appointment.comment?.trim() ? appointment.comment.trim() : '—';
  const statusLabel = appointment.status.toUpperCase();

  const message = [
    '💈 *NEW APPOINTMENT — SARTAROSHDEEE*',
    '',
    `🆔 *Booking ID:* \`${appointment.id}\``,
    `👤 *Customer:* ${escapeMarkdown(appointment.customerName)}`,
    `📞 *Phone:* ${escapeMarkdown(appointment.customerPhone)}`,
    `✂️ *Barber:* ${escapeMarkdown(appointment.barberName)}`,
    `💼 *Service:* ${escapeMarkdown(appointment.serviceName)}`,
    `📅 *Date:* ${appointment.date}`,
    `⏰ *Time:* ${appointment.time}`,
    `💬 *Comment:* ${escapeMarkdown(commentText)}`,
    `📌 *Status:* ${statusLabel}`,
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.ok) {
      console.error('[Telegram] API error:', data);
      return { sent: false, reason: data.description || 'telegram_error' };
    }

    return { sent: true };
  } catch (err) {
    console.error('[Telegram] Network error:', err.message);
    return { sent: false, reason: err.message };
  }
}

export async function sendTestTelegramMessage() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId || token === 'your_telegram_bot_token_here') {
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: '✅ Sartaroshdeee Telegram Bot integration is active and connected!',
      }),
    });
    const data = await response.json();
    return { sent: Boolean(response.ok && data.ok), reason: data.description };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}

function escapeMarkdown(str = '') {
  return String(str).replace(/([_*`\[])/g, '\\$1');
}
