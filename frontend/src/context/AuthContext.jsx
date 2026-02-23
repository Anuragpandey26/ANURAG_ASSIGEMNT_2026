import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('pathlab_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('pathlab_token') || null);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { accessToken: token, refreshToken, user: userData } = data.data;

    localStorage.setItem('pathlab_token', token);
    localStorage.setItem('pathlab_refresh', refreshToken);
    localStorage.setItem('pathlab_user', JSON.stringify(userData));

    setAccessToken(token);
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* ignore */ }
    localStorage.removeItem('pathlab_token');
    localStorage.removeItem('pathlab_refresh');
    localStorage.removeItem('pathlab_user');
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = { user, accessToken, login, logout, isAdmin: user?.role === 'ADMIN' };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
