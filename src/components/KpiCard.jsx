import { motion } from 'framer-motion';

export function KpiCard({ label, value, sub, accent = false, icon: Icon, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${color ? color + '33' : 'var(--bg-border)'}`,
        borderRadius: 6,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono' }}>
          {label}
        </span>
        {Icon && <Icon size={13} style={{ color: color || 'var(--text-muted)' }} />}
      </div>
      <div style={{
        fontSize: 22,
        fontWeight: 700,
        color: color || 'var(--text-primary)',
        fontFamily: 'IBM Plex Mono',
        letterSpacing: '-0.02em',
        lineHeight: 1.2,
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
      )}
    </motion.div>
  );
}
