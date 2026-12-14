// All communication with the backend goes through this file.
// Paths start with /api; the Vite proxy forwards them to Express (see vite.config.js).

const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details || {}; // field-level validation errors from the API
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // No JSON body usually means the Vite proxy could not reach the backend.
    const fallback =
      response.status >= 500
        ? 'The server is not responding. Make sure the backend is running.'
        : `Request failed (${response.status}).`;
    throw new ApiError(data?.error || fallback, response.status, data?.details);
  }
  return data;
}

export function getItems({ type, status, search } = {}) {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  if (search && search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(`/items${query ? `?${query}` : ''}`);
}

export const getItem = (id) => request(`/items/${id}`);

export const createItem = (item) =>
  request('/items', { method: 'POST', body: JSON.stringify(item) });

export const updateItem = (id, changes) =>
  request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(changes) });

export const deleteItem = (id) => request(`/items/${id}`, { method: 'DELETE' });

export const getHealth = () => request('/health');

export const getInfo = () => request('/info');
