import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { config } from '../config/config';

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: config.apiBaseUrl,
  withCredentials: true, // Enable cookies for CORS requests
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        // Trigger refresh endpoint
        await axios.post(`${config.apiBaseUrl}/api/auth/refresh`, {}, { withCredentials: true });

        // Retry original request
        return api(error.config);
      } catch (refreshError) {
        // Refresh failed → log out
        //window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
