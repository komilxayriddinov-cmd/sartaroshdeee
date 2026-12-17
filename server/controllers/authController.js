import jwt from 'jsonwebtoken';

export function loginAdmin(req, res) {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'sartarosh2026';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { username: expectedUser, role: 'owner' },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '24h' }
  );

  return res.json({
    token,
    user: { username: expectedUser, role: 'owner' },
  });
}

export function verifySession(req, res) {
  return res.json({ valid: true, user: req.admin });
}
