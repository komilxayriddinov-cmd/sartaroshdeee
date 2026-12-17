import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sartaroshdeee_admin_token'));
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('sartaroshdeee_admin_token')));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setChecking(false);
      return;
    }

    api
      .verifyAdmin()
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        localStorage.removeItem('sartaroshdeee_admin_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, [token]);

  const login = async (username, password) => {
    const res = await api.loginAdmin(username, password);
    localStorage.setItem('sartaroshdeee_admin_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('sartaroshdeee_admin_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: Boolean(user), checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
