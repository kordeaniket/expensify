import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authService from '../services/authService';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [onboardingSeen, setOnboardingSeen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [t, seen] = await Promise.all([
          AsyncStorage.getItem('token'),
          AsyncStorage.getItem('onboardingSeen'),
        ]);
        setOnboardingSeen(seen === 'true');
        if (t) {
          setToken(t);
          try {
            const me = await authService.getMe();
            setUser(me);
          } catch {
            // Token invalid or offline; keep token or let API interceptor handle
          }
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboardingSeen', 'true');
    setOnboardingSeen(true);
  };

  const persist = async ({ token: t, user: u }) => {
    await AsyncStorage.setItem('token', t);
    setToken(t);
    setUser(u);
  };

  const refreshUser = async () => {
    const me = await authService.getMe();
    setUser(me);
    return me;
  };

  const login = async (d) => persist(await authService.login(d));
  const register = async (d) => persist(await authService.register(d));
  const logout = async () => {
    await AsyncStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        ready,
        onboardingSeen,
        completeOnboarding,
        login,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
