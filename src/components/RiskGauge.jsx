import { motion } from 'framer-motion';
import { getRiskColor, getRiskLevel } from '../lib/api';

export function RiskGauge({ probability = 0, size = 120 }) {
  const pct = Math.max(0, Math.min(1, probability));
  const color = getRiskColor(pct);
  const level = getRiskLevel(pct);
  const r = (size / 2) - 10;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * 0.75; // 270 degrees
  const filled = arcLen * pct;

  const labels = { low: 'LOW RISK', medium: 'WARNING', high: 'HIGH RISK', critical: 'CRITICAL' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(135deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke="var(--bg-subtle)"
            strokeWidth={8}
            strokeDasharray={`${arcLen} ${circ - arcLen}`}
            strokeLinecap="round"
          />
          {/* Progress */}
          <motion.circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeDasharray={`${filled} ${circ - filled}`}
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circ}` }}
            animate={{ strokeDasharray: `${filled} ${circ - filled}` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
          />
        </svg>
        {/* Center text */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <motion.span
            key={pct}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              fontSize: size * 0.2,
              fontWeight: 700,
              fontFamily: 'IBM Plex Mono',
              color,
              lineHeight: 1,
            }}
          >
            {Math.round(pct * 100)}%
          </motion.span>
        </div>
      </div>
      <span style={{
        fontSize: 10,
        letterSpacing: '0.1em',
        fontFamily: 'IBM Plex Mono',
        color,
        fontWeight: 600,
      }}>
        {labels[level]}
      </span>
    </div>
  );
}
