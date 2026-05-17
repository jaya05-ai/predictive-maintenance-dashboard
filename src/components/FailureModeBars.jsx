import { motion } from 'framer-motion';
import { FAILURE_MODES } from '../lib/api';

const MODE_COLORS = {
  TWF: '#f97316',
  HDF: '#f59e0b',
  PWF: '#22d3ee',
  OSF: '#ef4444',
};

export function FailureModeBars({ modes = {}, dominant }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Object.entries(FAILURE_MODES).map(([code, label]) => {
        const val = modes[code] || 0;
        const color = MODE_COLORS[code];
        const isDom = dominant === code;
        return (
          <div key={code}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: isDom ? color : 'var(--text-secondary)', fontWeight: isDom ? 600 : 400 }}>
                {code} — {label}
              </span>
              <span className="mono" style={{ fontSize: 11, color }}>
                {(val * 100).toFixed(0)}%
              </span>
            </div>
            <div style={{ height: 4, background: 'var(--bg-subtle)', borderRadius: 2, overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${val * 100}%` }}
                transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                style={{
                  height: '100%',
                  background: color,
                  borderRadius: 2,
                  boxShadow: isDom ? `0 0 8px ${color}88` : 'none',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
