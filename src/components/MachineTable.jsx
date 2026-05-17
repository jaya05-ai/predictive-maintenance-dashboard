import { motion, AnimatePresence } from 'framer-motion';
import { getRiskColor, getRiskLevel } from '../lib/api';
import { ChevronRight } from 'lucide-react';

function RiskBar({ prob }) {
  const color = getRiskColor(prob);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 60, height: 4, background: 'var(--bg-subtle)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${prob * 100}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
      <span className="mono" style={{ fontSize: 11, color, minWidth: 34 }}>{(prob * 100).toFixed(0)}%</span>
    </div>
  );
}

export function MachineTable({ machines = [], selectedId, onSelect }) {
  if (!machines.length) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        No machines detected. Run a prediction in the Sandbox to add readings.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ background: 'var(--bg-elevated)' }}>
            {['Machine', 'Type', 'Risk', 'Dominant Mode', 'RPM', 'Torque', 'Wear', 'Updated', ''].map(h => (
              <th key={h} style={{
                padding: '8px 12px', textAlign: 'left',
                color: 'var(--text-muted)', fontWeight: 500,
                fontSize: 10, letterSpacing: '0.06em',
                fontFamily: 'IBM Plex Mono',
                borderBottom: '1px solid var(--bg-border)',
                whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {machines.map((m, i) => {
              const prob = m.prediction?.failure_probability ?? 0;
              const level = getRiskLevel(prob);
              const color = getRiskColor(prob);
              const isSelected = m.machine_id === selectedId;
              const ts = m.timestamp ? new Date(m.timestamp) : null;
              const timeStr = ts ? ts.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '—';

              return (
                <motion.tr
                  key={m.machine_id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => onSelect(m)}
                  style={{
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(34,211,238,0.05)' : 'transparent',
                    borderLeft: isSelected ? `2px solid var(--cyan)` : '2px solid transparent',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-elevated)'; }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{m.machine_id}</span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span style={{ padding: '2px 6px', borderRadius: 3, background: 'var(--bg-subtle)', color: 'var(--text-secondary)', fontSize: 11, fontFamily: 'IBM Plex Mono' }}>
                      {m.machine_type}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <RiskBar prob={prob} />
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ color, fontSize: 11 }}>
                      {m.prediction?.dominant_mode || '—'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.rotational_speed?.toFixed(0) || '—'}</span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.torque?.toFixed(1) || '—'}</span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ color: prob > 0.5 ? '#f59e0b' : 'var(--text-secondary)', fontSize: 12 }}>
                      {m.tool_wear?.toFixed(0) || '—'}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{timeStr}</span>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid var(--bg-border)' }}>
                    <ChevronRight size={13} style={{ color: 'var(--text-dim)' }} />
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
