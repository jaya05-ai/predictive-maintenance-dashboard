import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { SeverityBadge } from './StatusPill';
import { FAILURE_MODES } from '../lib/api';

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function AlertList({ alerts = [], onAcknowledge, compact = false }) {
  if (!alerts.length) {
    return (
      <div style={{ padding: compact ? '16px' : '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
        <CheckCircle size={24} style={{ margin: '0 auto 8px', color: '#4ade80', display: 'block' }} />
        No alerts to display
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <AnimatePresence>
        {alerts.map((alert, i) => (
          <motion.div
            key={alert._id || i}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: i * 0.03 }}
            style={{
              padding: compact ? '10px 12px' : '14px 16px',
              borderBottom: '1px solid var(--bg-border)',
              opacity: alert.acknowledged ? 0.5 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <AlertTriangle size={13} style={{
                color: alert.severity === 'CRITICAL' ? '#ef4444' : alert.severity === 'HIGH' ? '#f97316' : alert.severity === 'MEDIUM' ? '#f59e0b' : '#3b82f6',
                flexShrink: 0, marginTop: 2,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span className="mono" style={{ fontWeight: 600, fontSize: 12 }}>{alert.machine_id}</span>
                  <SeverityBadge severity={alert.severity} />
                  {alert.dominant_failure_mode && (
                    <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {alert.dominant_failure_mode}
                    </span>
                  )}
                  <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    {timeAgo(alert.timestamp)}
                  </span>
                </div>
                {!compact && alert.explanation && (
                  <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                    {alert.explanation}
                  </p>
                )}
                {!alert.acknowledged && onAcknowledge && (
                  <button
                    onClick={() => onAcknowledge(alert._id)}
                    style={{
                      padding: '3px 10px',
                      background: 'transparent',
                      border: '1px solid var(--bg-subtle)',
                      borderRadius: 4,
                      color: 'var(--text-muted)',
                      fontSize: 10,
                      fontFamily: 'IBM Plex Mono',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.target.style.borderColor = 'var(--text-muted)'; e.target.style.color = 'var(--text-primary)'; }}
                    onMouseLeave={e => { e.target.style.borderColor = 'var(--bg-subtle)'; e.target.style.color = 'var(--text-muted)'; }}
                  >
                    ACKNOWLEDGE
                  </button>
                )}
                {alert.acknowledged && (
                  <span style={{ fontSize: 10, color: '#4ade80', fontFamily: 'IBM Plex Mono' }}>✓ ACKNOWLEDGED</span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
