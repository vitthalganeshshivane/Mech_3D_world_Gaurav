import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const url = config.url || '';
  const method = (config.method || 'get').toLowerCase();
  const isTaxonomyAdminCall =
    (url.startsWith('/categories') ||
      url.startsWith('/subcategories') ||
      url.startsWith('/materials') ||
      url.startsWith('/colours')) &&
    (method !== 'get' || url.includes('includeAll=true'));

  const isAdminRoute =
    url.startsWith('/admin') ||
    (url.startsWith('/quotations') && !url.includes('/respond')) ||
    url.startsWith('/production') ||
    url.startsWith('/deliveries') ||
    isTaxonomyAdminCall ||
    config.useAdminToken;

  const adminToken = localStorage.getItem('mech3d_admin_token');
  const customerToken = localStorage.getItem('mech3d_customer_token');

  if (isAdminRoute && adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (customerToken) {
    config.headers.Authorization = `Bearer ${customerToken}`;
  } else if (adminToken && !isAdminRoute) {
    // Allow admin to access shared endpoints like /notifications or /push
    if (config.url?.startsWith('/notifications') || config.url?.startsWith('/push')) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }
  }
  return config;
});

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export default api;
