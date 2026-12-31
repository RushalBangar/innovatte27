import { getCurrentAccessToken } from './supabase';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = (
  rawApiBase || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')
).replace(/\/$/, '');

const rawWsBase = (import.meta.env.VITE_WS_BASE_URL || '').trim();
export const WS_BASE_URL = (
  rawWsBase || (API_BASE_URL ? API_BASE_URL.replace(/^http/, 'ws') : '')
).replace(/\/$/, '');

export const isApiConfigured = Boolean(API_BASE_URL);

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('Backend API URL is not configured.');
  }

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
  createCentre: (payload) =>
    request('/api/centres', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCentre: (centreId, payload) =>
    request(`/api/centres/${encodeURIComponent(centreId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteCentre: (centreId) =>
    request(`/api/centres/${encodeURIComponent(centreId)}`, {
      method: 'DELETE',
    }),
  addDepartment: (centreId, payload) =>
    request(`/api/centres/${encodeURIComponent(centreId)}/departments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDepartment: (centreId, deptId, payload) =>
    request(
      `/api/centres/${encodeURIComponent(centreId)}/departments/${encodeURIComponent(deptId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),
  deleteDepartment: (centreId, deptId) =>
    request(
      `/api/centres/${encodeURIComponent(centreId)}/departments/${encodeURIComponent(deptId)}`,
      {
        method: 'DELETE',
      }
    ),
  addCounter: (centreId, name) =>
    request(`/api/centres/${encodeURIComponent(centreId)}/counters`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  deleteCounter: (centreId, counterId) =>
    request(
      `/api/centres/${encodeURIComponent(centreId)}/counters/${encodeURIComponent(counterId)}`,
      {
        method: 'DELETE',
      }
    ),
  bookToken: (payload) =>
    request('/api/tokens', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancelToken: (tokenId) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/cancel`, {
      method: 'POST',
    }),
  rateToken: (tokenId, rating) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/rate`, {
      method: 'POST',
      body: JSON.stringify({ rating }),
    }),
  checkInToken: (tokenId) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/check-in`, {
      method: 'POST',
    }),
  setTokenPriority: (tokenId, approved) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/priority`, {
      method: 'POST',
      body: JSON.stringify({ approved }),
    }),
  requeueToken: (tokenId) =>
    request(`/api/tokens/${encodeURIComponent(tokenId)}/requeue`, {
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
  if (!WS_BASE_URL) {
    onStatus?.('offline');
    return () => {};
  }

  let ws = null;
  let closed = false;
  let reconnectTimer = null;
  let statusFallbackTimer = null;
  let hardTimeoutTimer = null;
  let pingTimer = null;
  let attempts = 0;

  const clearTimers = () => {
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
    if (statusFallbackTimer) {
      clearTimeout(statusFallbackTimer);
      statusFallbackTimer = null;
    }
    if (hardTimeoutTimer) {
      clearTimeout(hardTimeoutTimer);
      hardTimeoutTimer = null;
    }
  };

  const scheduleReconnect = () => {
    if (closed || reconnectTimer) return;
    const delay = Math.min(8000, 2000 * Math.pow(1.4, attempts));
    attempts += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect(false);
    }, delay);
  };

  const connect = (isInitial = false) => {
    if (closed) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    if (isInitial) {
      onStatus?.('connecting');
    }
    try {
      ws = new WebSocket(`${WS_BASE_URL}/ws/queue`);
    } catch {
      onStatus?.('offline');
      scheduleReconnect();
      return;
    }

    // Flip badge out of stuck CONNECTING after 5s, but do NOT kill a warming Render socket until 20s
    statusFallbackTimer = setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) {
        onStatus?.('offline');
      }
    }, 5000);

    hardTimeoutTimer = setTimeout(() => {
      if (ws && ws.readyState !== WebSocket.OPEN) {
        try {
          ws.close();
        } catch {
          // ignore close error
        }
      }
    }, 20000);

    ws.onopen = () => {
      clearTimers();
      attempts = 0;
      onStatus?.('live');
      pingTimer = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send('ping');
        }
      }, 20000);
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
      clearTimers();
      ws = null;
      onStatus?.('offline');
      scheduleReconnect();
    };

    ws.onerror = () => {
      // onclose will handle cleanup and reconnect
    };
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible' && !closed) {
      if (!ws || ws.readyState === WebSocket.CLOSED) {
        attempts = 0;
        connect(false);
      }
    }
  };

  const onOnline = () => {
    if (!closed && (!ws || ws.readyState === WebSocket.CLOSED)) {
      attempts = 0;
      connect(false);
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('online', onOnline);
  connect(true);

  return () => {
    closed = true;
    clearTimers();
    if (reconnectTimer) clearTimeout(reconnectTimer);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('online', onOnline);
    try {
      ws?.close();
    } catch {
      // ignore close error
    }
  };
}
