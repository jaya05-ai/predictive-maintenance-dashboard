import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Bot, Thermometer, Zap, Settings, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RiskGauge } from './RiskGauge';
import { FailureModeBars } from './FailureModeBars';
import { SensorChart } from './SensorChart';
import { useApp } from '../context/AppContext';
import { FAILURE_MODES } from '../lib/api';

const ACTIONS = {
  TWF: 'Inspect and replace tool. Check tool holder and spindle runout. Measure tool geometry against spec.',
  HDF: 'Check coolant flow and concentration. Inspect heat exchanger. Verify spindle RPM vs temperature delta.',
  PWF: 'Audit power supply stability and fuses. Check motor insulation resistance. Log voltage fluctuations.',
  OSF: 'Reduce feed rate and depth of cut immediately. Inspect fixture clamping and workpiece rigidity.',
};

export function MachineDetailPanel({ machine, onClose }) {
  const { getMachineHistory } = useApp();
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();
  const prob = machine.prediction?.failure_probability ?? 0;
  const dom = machine.prediction?.dominant_mode;

  useEffect(() => {
    getMachineHistory(machine.machine_id).then(setHistory);
  }, [machine.machine_id]);

  const sensors = [
    { label: 'Air Temp', value: `${machine.air_temperature?.toFixed(1)} K`, icon: Thermometer },
    { label: 'Process Temp', value: `${machine.process_temp?.toFixed(1)} K`, icon: Thermometer },
    { label: 'Rotational Speed', value: `${machine.rotational_speed?.toFixed(0)} RPM`, icon: Settings },
    { label: 'Torque', value: `${machine.torque?.toFixed(1)} Nm`, icon: Zap },
    { label: 'Tool Wear', value: `${machine.tool_wear?.toFixed(0)} min`, icon: Clock },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{
        width: 380,
        flexShrink: 0,
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--bg-border)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--bg-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div>
          <span className="mono" style={{ fontSize: 15, fontWeight: 700 }}>{machine.machine_id}</span>
          <span style={{ marginLeft: 8, padding: '2px 6px', background: 'var(--bg-subtle)', borderRadius: 3, fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--text-muted)' }}>
            TYPE {machine.machine_type}
          </span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
          <X size={16} />
        </button>
      </div>

      {/* Gauge */}
      <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--bg-border)', display: 'flex', justifyContent: 'center' }}>
        <RiskGauge probability={prob} size={140} />
      </div>

      {/* Sensors */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 8, fontFamily: 'IBM Plex Mono' }}>
          SENSOR READINGS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {sensors.map(({ label, value, icon: Icon }) => (
            <div key={label} style={{ background: 'var(--bg-card)', borderRadius: 5, padding: '8px 10px', border: '1px solid var(--bg-border)' }}>
              <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
              <div className="mono" style={{ fontSize: 12, fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Failure mode bars */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 10, fontFamily: 'IBM Plex Mono' }}>
          FAILURE MODE PROBABILITIES
        </div>
        <FailureModeBars modes={machine.prediction?.failure_modes || {}} dominant={dom} />
      </div>

      {/* Explanation */}
      {machine.prediction?.explanation && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
            MODEL EXPLANATION
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {machine.prediction.explanation}
          </p>
        </div>
      )}

      {/* Recommended action */}
      {dom && ACTIONS[dom] && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
            RECOMMENDED ACTION — {dom}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-primary)', lineHeight: 1.6, padding: '8px 10px', background: 'rgba(34,211,238,0.04)', borderLeft: '2px solid var(--cyan)', borderRadius: '0 4px 4px 0' }}>
            {ACTIONS[dom]}
          </p>
        </div>
      )}

      {/* Chart */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 8, fontFamily: 'IBM Plex Mono' }}>
          TREND HISTORY
        </div>
        <SensorChart data={history} height={180} />
      </div>

      {/* Copilot CTA */}
      <div style={{ padding: '12px 16px' }}>
        <button
          onClick={() => navigate(`/copilot?mode=${dom}&machine=${machine.machine_id}`)}
          style={{
            width: '100%',
            padding: '10px 16px',
            background: 'rgba(34,211,238,0.08)',
            border: '1px solid rgba(34,211,238,0.25)',
            borderRadius: 5,
            color: 'var(--cyan)',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(34,211,238,0.14)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(34,211,238,0.08)'}
        >
          <Bot size={14} />
          Ask Copilot about {dom ? FAILURE_MODES[dom] : 'this issue'}
        </button>
      </div>
    </motion.div>
  );
}
