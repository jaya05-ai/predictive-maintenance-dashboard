import { motion } from 'framer-motion';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, gap: 12, textAlign: 'center' }}
    >
      {Icon && <Icon size={32} style={{ color: 'var(--text-dim)' }} />}
      <div style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{title}</div>
      {description && <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 280 }}>{description}</div>}
      {action}
    </motion.div>
  );
}

export function LoadingState({ label = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10, color: 'var(--text-muted)', fontSize: 12 }}>
      <div style={{
        width: 14, height: 14, borderRadius: '50%',
        border: '2px solid var(--bg-subtle)',
        borderTopColor: 'var(--cyan)',
        animation: 'spin 0.8s linear infinite',
      }} />
      {label}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
