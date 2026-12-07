import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authService from '../services/authService';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('token').then((t) => { setToken(t); setReady(true); });
  }, []);

  const persist = async ({ token: t, user: u }) => {
    await AsyncStorage.setItem('token', t); setToken(t); setUser(u);
  };
  const login = async (d) => persist(await authService.login(d));
  const register = async (d) => persist(await authService.register(d));
  const logout = async () => { await AsyncStorage.removeItem('token'); setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ token, user, ready, login, register, logout }}>{children}</AuthContext.Provider>;
}
