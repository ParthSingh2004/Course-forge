import Cookies from 'js-cookie';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://course-forge-tpxk.onrender.com').replace(/\/+$/, '');

export const buildApiUrl = (path) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const buildBackendAssetUrl = (path) => {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

/**
 * Authenticated fetch wrapper.
 * Automatically injects Authorization header and handles 401 by clearing the token cookie.
 */
export async function authFetch(path, options = {}) {
  const token = Cookies.get('courseforge_token');
  const url = path.startsWith('http') ? path : buildApiUrl(path);

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    Cookies.remove('courseforge_token');
    window.location.href = '/login';
    throw new Error('Session expired. Please log in again.');
  }

  return res;
}
