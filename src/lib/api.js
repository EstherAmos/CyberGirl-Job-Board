const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = sessionStorage.getItem('cybergirl-token');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers, body });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

export async function apiFile(path) {
  const headers = new Headers();
  const token = sessionStorage.getItem('cybergirl-token');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path}`, { headers });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `File request failed (${response.status}).`);
  }
  return response.blob();
}

export function saveSession({ token, user }) {
  sessionStorage.setItem('cybergirl-token', token);
  sessionStorage.setItem('cybergirl-user', JSON.stringify(user));
}

export function clearSession() {
  sessionStorage.removeItem('cybergirl-token');
  sessionStorage.removeItem('cybergirl-user');
}
