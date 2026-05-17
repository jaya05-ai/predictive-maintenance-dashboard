const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`API error [${path}]:`, err);
    throw err;
  }
}

export const api = {
  getHealth: () => request('/health'),
  getLatestSensors: () => request('/api/sensors/latest'),
  getMachineHistory: (machineId, limit = 100) =>
    request(`/api/sensors/${machineId}?limit=${limit}`),
  getPredictions: (machineId, limit = 50) =>
    request(`/api/predictions?machine_id=${machineId}&limit=${limit}`),
  getAlerts: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.machine_id) params.set('machine_id', filters.machine_id);
    if (filters.acknowledged !== undefined) params.set('acknowledged', filters.acknowledged);
    if (filters.limit) params.set('limit', filters.limit);
    const q = params.toString();
    return request(`/api/alerts${q ? '?' + q : ''}`);
  },
  getAlertsSummary: () => request('/api/alerts/summary'),
  acknowledgeAlert: (id) =>
    request(`/api/alerts/${id}/acknowledge`, { method: 'PATCH' }),
  getRagStatus: () => request('/api/rag/status'),
  askCopilot: (payload) =>
    request('/api/rag/ask', { method: 'POST', body: JSON.stringify(payload) }),
  createPrediction: (payload) =>
    request('/api/predictions', { method: 'POST', body: JSON.stringify(payload) }),
};

export const WS_URL = BASE_URL.replace(/^http/, 'ws');

export function getRiskLevel(prob) {
  if (prob >= 0.75) return 'critical';
  if (prob >= 0.5) return 'high';
  if (prob >= 0.25) return 'medium';
  return 'low';
}

export function getRiskColor(prob) {
  const level = getRiskLevel(prob);
  return { low: '#3b82f6', medium: '#f59e0b', high: '#f97316', critical: '#ef4444' }[level];
}

export const FAILURE_MODES = {
  TWF: 'Tool Wear Failure',
  HDF: 'Heat Dissipation Failure',
  PWF: 'Power Failure',
  OSF: 'Overstrain Failure',
};
