import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const networkListeners = new Set();
const mutationListeners = new Set();
let memoryToken = null;

export const setApiToken = (t) => {
  memoryToken = t || null;
};

export const onNetworkError = (fn) => {
  networkListeners.add(fn);
  return () => networkListeners.delete(fn);
};

export const onDataMutated = (fn) => {
  mutationListeners.add(fn);
  return () => mutationListeners.delete(fn);
};

const notifyNetworkError = () => {
  networkListeners.forEach((fn) => fn());
};

const notifyDataMutated = () => {
  mutationListeners.forEach((fn) => fn());
};

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://backend-zsfx.vercel.app/api',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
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
  (response) => {
    const method = response.config?.method?.toLowerCase();
    if (method && ['post', 'put', 'patch', 'delete'].includes(method)) {
      notifyDataMutated();
    }
    return response;
  },
  (error) => {
    if (!error.response) {
      notifyNetworkError();
    }
    return Promise.reject(error);
  }
);

export default api;
