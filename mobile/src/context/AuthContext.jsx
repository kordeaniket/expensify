import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authService from '../services/authService';
import { setApiToken } from '../services/api';
import { clearFetchCache } from '../hooks/useFetch';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUserState] = useState(null);
  const [onboardingSeen, setOnboardingSeen] = useState(false);
  const [ready, setReady] = useState(false);

  const setUser = (u) => {
    setUserState(u);
    if (u) {
      AsyncStorage.setItem('user', JSON.stringify(u)).catch(() => {});
    } else {
      AsyncStorage.removeItem('user').catch(() => {});
    }
  };

  useEffect(() => {
    (async () => {
      let storedToken = null;
      try {
        const [t, u, seen] = await Promise.all([
          AsyncStorage.getItem('token'),
          AsyncStorage.getItem('user'),
          AsyncStorage.getItem('onboardingSeen'),
        ]);
        setOnboardingSeen(seen === 'true');
        if (t) {
          storedToken = t;
          setApiToken(t);
          setToken(t);
          if (u) {
            try {
              setUserState(JSON.parse(u));
            } catch {}
          }
        }
      } finally {
        setReady(true);
      }

      // Refresh user profile silently in background without blocking startup
      if (storedToken) {
        authService
          .getMe()
          .then((me) => setUser(me))
          .catch(() => {});
      }
    })();
  }, []);

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboardingSeen', 'true');
    setOnboardingSeen(true);
  };

  const persist = async ({ token: t, user: u }) => {
    setApiToken(t);
    await Promise.all([
      AsyncStorage.setItem('token', t),
      u ? AsyncStorage.setItem('user', JSON.stringify(u)) : Promise.resolve(),
    ]);
    setToken(t);
    setUserState(u);
  };

  const refreshUser = async () => {
    const me = await authService.getMe();
    setUser(me);
    return me;
  };

  const login = async (d) => persist(await authService.login(d));
  const register = async (d) => persist(await authService.register(d));
  const logout = async () => {
    setApiToken(null);
    clearFetchCache();
    await AsyncStorage.multiRemove(['token', 'user']);
    setToken(null);
    setUserState(null);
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
