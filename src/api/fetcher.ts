import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isExpired } from '../auth/jwt';
import { SessionExpiredError } from './error';

const fetcher = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
});

fetcher.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) {
    if (await isExpired(token)) throw new SessionExpiredError();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

fetcher.interceptors.response.use(
  r => r,
  async error => {
    console.log(error);
    if (error.response?.status === 401) {
      throw new SessionExpiredError();
    }
    return Promise.reject(error);
  },
);

export default fetcher;
