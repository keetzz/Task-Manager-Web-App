import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_BASE = '/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refreshToken'));
  const [loading, setLoading] = useState(false);

  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_BASE });
    instance.interceptors.request.use((config) => {
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    });
    instance.interceptors.response.use(
      (resp) => resp,
      async (error) => {
        if (error.response && error.response.status === 401 && refreshToken) {
          try {
            const { data } = await axios.post(`${API_BASE}/auth/refresh/`, { refresh: refreshToken });
            localStorage.setItem('accessToken', data.access);
            setAccessToken(data.access);
            error.config.headers.Authorization = `Bearer ${data.access}`;
            return axios.request(error.config);
          } catch (e) {
            logout();
          }
        }
        return Promise.reject(error);
      }
    );
    return instance;
  }, [accessToken, refreshToken]);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/auth/login/`, { username, password });
      setAccessToken(data.access);
      setRefreshToken(data.refresh);
      localStorage.setItem('accessToken', data.access);
      localStorage.setItem('refreshToken', data.refresh);
      setUser({ username });
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, password) => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/register/`, { username, password });
      await login(username, password);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  };

  useEffect(() => {
    if (accessToken && !user) {
      setUser({ username: 'me' });
    }
  }, [accessToken, user]);

  const value = { user, accessToken, login, register, logout, api, loading };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
