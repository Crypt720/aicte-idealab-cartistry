/**
 * Central API client connected to the MERN Express + MongoDB backend (/api).
 * Vite proxies /api -> http://localhost:5000 in development.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  mockDelayMs: 180,
};

export function simulateLatency(ms = API_CONFIG.mockDelayMs) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_CONFIG.baseUrl}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => 'Request failed');
    throw new Error(message || `HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}
