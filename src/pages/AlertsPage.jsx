import { useState } from 'react';
import { Bell, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { AlertList } from '../components/AlertList';

const SEVERITIES = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

export function AlertsPage() {
  const { state, acknowledgeAlert } = useApp();
  const [filter, setFilter] = useState('active');
  const [severity, setSeverity] = useState('ALL');

  let alerts = state.alerts;
  if (filter === 'active') alerts = alerts.filter(a => !a.acknowledged);
  if (filter === 'acknowledged') alerts = alerts.filter(a => a.acknowledged);
  if (severity !== 'ALL') alerts = alerts.filter(a => a.severity === severity);

  const activeCount = state.alerts.filter(a => !a.acknowledged).length;
  const ackCount = state.alerts.filter(a => a.acknowledged).length;

  const pillStyle = (active) => ({
    padding: '5px 12px',
    borderRadius: 4,
    fontSize: 11,
    fontFamily: 'IBM Plex Mono',
    cursor: 'pointer',
    background: active ? 'var(--bg-card)' : 'transparent',
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    border: active ? '1px solid var(--bg-border)' : '1px solid transparent',
    transition: 'all 0.15s',
  });

  const sevStyle = (s) => {
    const isActive = severity === s;
    const colors = { CRITICAL: '#ef4444', HIGH: '#f97316', MEDIUM: '#f59e0b', LOW: '#3b82f6', ALL: 'var(--text-muted)' };
    return {
      padding: '4px 10px',
      borderRadius: 4,
      fontSize: 10,
      fontFamily: 'IBM Plex Mono',
      cursor: 'pointer',
      background: isActive ? `${colors[s]}22` : 'transparent',
      color: isActive ? colors[s] : 'var(--text-muted)',
      border: `1px solid ${isActive ? colors[s] + '55' : 'transparent'}`,
      transition: 'all 0.15s',
      letterSpacing: '0.05em',
    };
  };

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--bg-border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Bell size={16} style={{ color: activeCount > 0 ? '#ef4444' : 'var(--text-muted)' }} />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Alerts</span>
          <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {activeCount} active · {ackCount} acknowledged
          </span>
        </div>

        {/* Filter row */}
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4 }}>
            <button style={pillStyle(filter === 'all')} onClick={() => setFilter('all')}>ALL</button>
            <button style={pillStyle(filter === 'active')} onClick={() => setFilter('active')}>ACTIVE</button>
            <button style={pillStyle(filter === 'acknowledged')} onClick={() => setFilter('acknowledged')}>ACKNOWLEDGED</button>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <Filter size={11} style={{ color: 'var(--text-muted)' }} />
            {SEVERITIES.map(s => (
              <button key={s} style={sevStyle(s)} onClick={() => setSeverity(s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert list */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {state.loading.alerts ? (
          <div style={{ padding: 32, color: 'var(--text-muted)', fontSize: 12, textAlign: 'center' }}>Loading alerts...</div>
        ) : (
          <AlertList alerts={alerts} onAcknowledge={acknowledgeAlert} />
        )}
      </div>
    </div>
  );
}
