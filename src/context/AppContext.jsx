import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { api, getRiskLevel } from '../lib/api';
import { useRealtimeEvents } from '../lib/useRealtimeEvents';
import { MOCK_MACHINES, MOCK_ALERTS, MOCK_HISTORY } from '../lib/mockData';

const AppContext = createContext(null);

const initialState = {
  machines: [],
  alerts: [],
  health: null,
  wsConnected: false,
  loading: { machines: true, alerts: true },
  useMock: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_MACHINES': return { ...state, machines: action.payload, loading: { ...state.loading, machines: false } };
    case 'SET_ALERTS': return { ...state, alerts: action.payload, loading: { ...state.loading, alerts: false } };
    case 'SET_HEALTH': return { ...state, health: action.payload };
    case 'SET_WS': return { ...state, wsConnected: action.payload };
    case 'SET_MOCK': return { ...state, useMock: action.payload, loading: { machines: false, alerts: false } };
    case 'UPDATE_MACHINE': {
      const existing = state.machines.find(m => m.machine_id === action.payload.machine_id);
      const updated = existing
        ? state.machines.map(m => m.machine_id === action.payload.machine_id ? { ...m, ...action.payload } : m)
        : [...state.machines, action.payload];
      return { ...state, machines: updated };
    }
    case 'ADD_ALERT': return { ...state, alerts: [action.payload, ...state.alerts].slice(0, 200) };
    case 'ACK_ALERT': return {
      ...state,
      alerts: state.alerts.map(a => a._id === action.payload ? { ...a, acknowledged: true } : a),
    };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchData = useCallback(async () => {
    try {
      const health = await api.getHealth();
      dispatch({ type: 'SET_HEALTH', payload: health });
    } catch {
      dispatch({ type: 'SET_HEALTH', payload: null });
    }

    try {
      const sensors = await api.getLatestSensors();
      const machines = Array.isArray(sensors) ? sensors : sensors?.readings || [];
      if (machines.length === 0) throw new Error('empty');
      dispatch({ type: 'SET_MACHINES', payload: machines });
    } catch {
      dispatch({ type: 'SET_MACHINES', payload: MOCK_MACHINES });
      dispatch({ type: 'SET_MOCK', payload: true });
    }

    try {
      const alerts = await api.getAlerts({ limit: 100 });
      const list = Array.isArray(alerts) ? alerts : alerts?.alerts || [];
      dispatch({ type: 'SET_ALERTS', payload: list });
    } catch {
      dispatch({ type: 'SET_ALERTS', payload: MOCK_ALERTS });
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const { connected } = useRealtimeEvents({
    onSensorUpdate: (reading) => dispatch({ type: 'UPDATE_MACHINE', payload: reading }),
    onAlert: (alert) => dispatch({ type: 'ADD_ALERT', payload: alert }),
  });

  useEffect(() => {
    dispatch({ type: 'SET_WS', payload: connected });
  }, [connected]);

  const acknowledgeAlert = useCallback(async (id) => {
    try {
      await api.acknowledgeAlert(id);
    } catch {}
    dispatch({ type: 'ACK_ALERT', payload: id });
  }, []);

  const getMachineHistory = useCallback(async (machineId) => {
    if (state.useMock) return MOCK_HISTORY[machineId] || [];
    try {
      const data = await api.getMachineHistory(machineId);
      return Array.isArray(data) ? data : data?.readings || [];
    } catch {
      return MOCK_HISTORY[machineId] || [];
    }
  }, [state.useMock]);

  const kpis = {
    total: state.machines.length,
    activeAlerts: state.alerts.filter(a => !a.acknowledged).length,
    avgRisk: state.machines.length
      ? (state.machines.reduce((s, m) => s + (m.prediction?.failure_probability || 0), 0) / state.machines.length)
      : 0,
    highestRisk: state.machines.reduce((prev, cur) =>
      (cur.prediction?.failure_probability || 0) > (prev.prediction?.failure_probability || 0) ? cur : prev,
      state.machines[0] || null),
  };

  return (
    <AppContext.Provider value={{ state, dispatch, kpis, acknowledgeAlert, getMachineHistory, refetch: fetchData }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
