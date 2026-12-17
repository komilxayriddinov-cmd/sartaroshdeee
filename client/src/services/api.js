const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('sartaroshdeee_admin_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  // Public
  getShopData: () => request('/services/shop'),
  getServices: () => request('/services'),
  getBarbers: () => request('/barbers'),
  getBarberById: (id) => request(`/barbers/${id}`),
  getBarberSlots: (id, date) => request(`/barbers/${id}/slots?date=${encodeURIComponent(date)}`),
  createBooking: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth
  loginAdmin: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  verifyAdmin: () => request('/auth/verify'),

  // Admin
  getDashboard: (includeDemo = true) => request(`/admin/dashboard?includeDemo=${includeDemo}`),
  getAdminAppointments: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/appointments${qs ? `?${qs}` : ''}`);
  },
  updateAppointmentStatus: (id, status) =>
    request(`/admin/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getCustomers: () => request('/admin/customers'),

  createBarber: (data) => request('/admin/barbers', { method: 'POST', body: JSON.stringify(data) }),
  updateBarber: (id, data) => request(`/admin/barbers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBarber: (id) => request(`/admin/barbers/${id}`, { method: 'DELETE' }),

  createService: (data) => request('/admin/services', { method: 'POST', body: JSON.stringify(data) }),
  updateService: (id, data) => request(`/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteService: (id) => request(`/admin/services/${id}`, { method: 'DELETE' }),

  updateSettings: (data) => request('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
  testTelegram: () => request('/admin/telegram/test', { method: 'POST' }),
  clearDemoBookings: () => request('/admin/demo-bookings', { method: 'DELETE' }),
};
