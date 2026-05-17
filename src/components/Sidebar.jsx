import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Bell, Bot, FlaskConical, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/copilot', icon: Bot, label: 'Copilot' },
  { to: '/sandbox', icon: FlaskConical, label: 'Sandbox' },
];

export function Sidebar() {
  const { kpis } = useApp();

  return (
    <nav style={{
      width: 200,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--bg-border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '12px 8px',
      flexShrink: 0,
    }}>
      <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', padding: '4px 8px 8px', fontFamily: 'IBM Plex Mono' }}>
        NAVIGATION
      </div>

      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 10px',
            borderRadius: 5,
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            background: isActive ? 'var(--bg-card)' : 'transparent',
            textDecoration: 'none',
            fontSize: 13,
            fontWeight: isActive ? 600 : 400,
            transition: 'all 0.15s',
            position: 'relative',
            marginBottom: 2,
          })}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span style={{
                  position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                  width: 2, height: 16, borderRadius: 1,
                  background: 'var(--cyan)',
                }} />
              )}
              <Icon size={15} style={{ color: isActive ? 'var(--cyan)' : 'var(--text-muted)' }} />
              {label}
              {label === 'Alerts' && kpis.activeAlerts > 0 && (
                <span style={{
                  marginLeft: 'auto',
                  background: '#ef4444',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '1px 6px',
                  fontSize: 10,
                  fontFamily: 'IBM Plex Mono',
                  fontWeight: 700,
                }}>
                  {kpis.activeAlerts}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}

      <div style={{ flex: 1 }} />

      <div style={{
        padding: '10px 10px',
        borderTop: '1px solid var(--bg-border)',
        marginTop: 8,
      }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono', marginBottom: 6 }}>
          SYSTEM
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <div>XGBoost Model</div>
          <div style={{ color: '#4ade80' }}>F1: 0.977 · AUC: 0.958</div>
          <div style={{ marginTop: 4 }}>RAG: Siemens · Fanuc</div>
        </div>
      </div>
    </nav>
  );
}
