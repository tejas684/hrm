import axios from 'axios';

const getToken = () => localStorage.getItem('access_token');
const getRefreshToken = () => localStorage.getItem('refresh_token');

export const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise = null;

const refreshSession = async () => {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('No refresh token');
  const { data } = await axios.post('/api/auth/refresh', { refresh_token: refresh }, {
    baseURL: '',
    headers: { 'Content-Type': 'application/json' },
  });
  if (data?.success && data?.data?.token) {
    localStorage.setItem('access_token', data.data.token);
    if (data.data.refresh_token) localStorage.setItem('refresh_token', data.data.refresh_token);
    return data.data.token;
  }
  throw new Error('Refresh failed');
};

request.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

request.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise || refreshSession();
        const token = await refreshPromise;
        refreshPromise = null;
        original.headers.Authorization = `Bearer ${token}`;
        return request(original);
      } catch (e) {
        refreshPromise = null;
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(e);
      }
    }
    return Promise.reject(err);
  }
);

export default request;
