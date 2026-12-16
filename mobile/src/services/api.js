import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const listeners = new Set();
let memoryToken = null;

export const setApiToken = (t) => {
  memoryToken = t || null;
};

export const onNetworkError = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const notifyNetworkError = () => {
  listeners.forEach((fn) => fn());
};

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://backend-zsfx.vercel.app/api',
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = memoryToken ?? (await AsyncStorage.getItem('token'));
  if (token) {
    memoryToken = token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      notifyNetworkError();
    }
    return Promise.reject(error);
  }
);

export default api;
