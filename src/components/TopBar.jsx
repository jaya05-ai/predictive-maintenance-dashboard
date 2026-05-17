import { useState, useEffect } from 'react';
import { Activity, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusPill } from './StatusPill';

export function TopBar() {
  const { state, kpis } = useApp();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header style={{
      height: 48,
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--bg-border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      gap: 16,
      flexShrink: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6,
          background: 'linear-gradient(135deg, #0891b2 0%, #22d3ee 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Activity size={14} color="#090b0d" strokeWidth={2.5} />
        </div>
        <span style={{
          fontFamily: 'DM Sans, sans-serif',
          fontWeight: 700,
          fontSize: 15,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
        }}>
          Aero<span style={{ color: 'var(--cyan)' }}>Nexis</span>
        </span>
      </div>

      <div style={{ width: 1, height: 20, background: 'var(--bg-border)' }} />

      {/* Status indicators */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <StatusPill
          label={state.health ? 'BACKEND ONLINE' : 'BACKEND OFFLINE'}
          active={!!state.health}
          color={state.health ? 'green' : 'red'}
        />
        <StatusPill
          label={state.wsConnected ? 'LIVE' : 'RECONNECTING'}
          active={state.wsConnected}
          color="cyan"
        />
        {state.useMock && (
          <StatusPill label="DEMO MODE" active color="amber" />
        )}
      </div>

      <div style={{ flex: 1 }} />

      {/* Active alerts badge */}
      {kpis.activeAlerts > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '3px 10px', borderRadius: 4,
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.3)',
          color: '#ef4444', fontSize: 11,
          fontFamily: 'IBM Plex Mono, monospace',
        }}>
          <AlertTriangle size={11} />
          {kpis.activeAlerts} ACTIVE ALERT{kpis.activeAlerts !== 1 ? 'S' : ''}
        </div>
      )}

      {/* Clock */}
      <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
        {time.toLocaleTimeString('en-US', { hour12: false })}
      </span>
    </header>
  );
}
