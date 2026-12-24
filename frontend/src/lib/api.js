import { getCurrentAccessToken } from './supabase';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

export const WS_BASE_URL = (
  import.meta.env.VITE_WS_BASE_URL ||
  API_BASE_URL.replace(/^http/, 'ws')
).replace(/\/$/, '');

async function request(path, options = {}) {
  const accessToken = await getCurrentAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }

  return res.json();
}

export const api = {
  health: () => request('/api/health'),
  bootstrap: () => request('/api/bootstrap'),
  authMe: () => request('/api/auth/me'),
  predict: (payload) =>
    request('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  bookToken: (payload) =>
    request('/api/tokens', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancelToken: (tokenId) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/cancel`, {
      method: 'POST',
    }),
  verifyToken: (tokenNumber) =>
    request(`/api/tokens/verify/${encodeURIComponent(tokenNumber)}`),
  advanceCounter: (centreId, counterId, outcome = 'completed') =>
    request(
      `/api/centres/${encodeURIComponent(centreId)}/counters/${encodeURIComponent(
        counterId
      )}/advance`,
      {
        method: 'POST',
        body: JSON.stringify({ outcome }),
      }
    ),
  toggleCounter: (centreId, counterId) =>
    request(
      `/api/centres/${encodeURIComponent(centreId)}/counters/${encodeURIComponent(
        counterId
      )}/toggle`,
      {
        method: 'POST',
      }
    ),
  analytics: () => request('/api/analytics'),
};

export function connectQueueSocket({ onEvent, onStatus }) {
  let ws = null;
  let closed = false;
  let reconnectTimer = null;
  let pingTimer = null;

  const connect = () => {
    if (closed) return;
    try {
      ws = new WebSocket(`${WS_BASE_URL}/ws/queue`);
    } catch {
      onStatus?.('offline');
      reconnectTimer = setTimeout(connect, 4000);
      return;
    }

    ws.onopen = () => {
      onStatus?.('live');
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send('ping');
        }
      }, 25000);
    };

    ws.onmessage = (evt) => {
      if (evt.data === 'pong') return;
      try {
        const msg = JSON.parse(evt.data);
        onEvent?.(msg);
      } catch {
        // ignore malformed message
      }
    };

    ws.onclose = () => {
      if (pingTimer) clearInterval(pingTimer);
      onStatus?.('offline');
      if (!closed) {
        reconnectTimer = setTimeout(connect, 3500);
      }
    };

    ws.onerror = () => {
      ws?.close();
    };
  };

  connect();

  return () => {
    closed = true;
    if (pingTimer) clearInterval(pingTimer);
    if (reconnectTimer) clearTimeout(reconnectTimer);
    ws?.close();
  };
}
