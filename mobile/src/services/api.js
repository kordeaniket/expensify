import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const listeners = new Set();

export const onNetworkError = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const notifyNetworkError = () => {
  listeners.forEach((fn) => fn());
};

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://backend-zsfx.vercel.app/api',
  timeout: 20000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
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
