export function StatusPill({ label, active, color = 'cyan' }) {
  const colors = {
    cyan: { dot: '#22d3ee', text: '#22d3ee', bg: 'rgba(34,211,238,0.08)' },
    green: { dot: '#4ade80', text: '#4ade80', bg: 'rgba(74,222,128,0.08)' },
    red: { dot: '#ef4444', text: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
    amber: { dot: '#fbbf24', text: '#fbbf24', bg: 'rgba(251,191,36,0.08)' },
    gray: { dot: '#5a6473', text: '#5a6473', bg: 'rgba(90,100,115,0.08)' },
  };
  const c = colors[active ? color : 'gray'];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 8px', borderRadius: 4,
      background: c.bg, border: `1px solid ${c.dot}44`,
      fontSize: 11, fontFamily: 'IBM Plex Mono, monospace',
      color: c.text, letterSpacing: '0.03em',
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: '50%',
        background: c.dot,
        boxShadow: active ? `0 0 6px ${c.dot}` : 'none',
        animation: active ? 'pulse-dot 2s infinite' : 'none',
      }} />
      {label}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const map = {
    LOW: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
    MEDIUM: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
    HIGH: { color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
    CRITICAL: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  };
  const s = map[severity] || map.LOW;
  return (
    <span style={{
      padding: '2px 6px', borderRadius: 3,
      background: s.bg, border: `1px solid ${s.color}44`,
      color: s.color, fontSize: 10, fontFamily: 'IBM Plex Mono, monospace',
      fontWeight: 600, letterSpacing: '0.06em',
    }}>
      {severity}
    </span>
  );
}
