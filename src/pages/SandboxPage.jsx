import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Play, AlertTriangle, CheckCircle, ChevronDown } from 'lucide-react';
import { api, getRiskColor, FAILURE_MODES } from '../lib/api';
import { RiskGauge } from '../components/RiskGauge';
import { FailureModeBars } from '../components/FailureModeBars';

const PRESETS = {
  'Normal Operation': { machine_id: 'M001', machine_type: 'M', air_temperature: 298.1, process_temp: 308.6, rotational_speed: 1551, torque: 35.2, tool_wear: 45 },
  'Tool Wear Risk': { machine_id: 'M001', machine_type: 'M', air_temperature: 298.5, process_temp: 309.1, rotational_speed: 1500, torque: 48.2, tool_wear: 195 },
  'Heat Dissipation Risk': { machine_id: 'M002', machine_type: 'H', air_temperature: 310.0, process_temp: 325.5, rotational_speed: 1420, torque: 38.4, tool_wear: 80 },
  'Overstrain Risk': { machine_id: 'M003', machine_type: 'L', air_temperature: 299.0, process_temp: 308.0, rotational_speed: 1700, torque: 62.5, tool_wear: 170 },
  'Critical Mixed': { machine_id: 'M004', machine_type: 'H', air_temperature: 308.0, process_temp: 320.2, rotational_speed: 1480, torque: 58.8, tool_wear: 200 },
};

const FIELDS = [
  { key: 'air_temperature', label: 'Air Temperature (K)', min: 290, max: 320, step: 0.1 },
  { key: 'process_temp', label: 'Process Temperature (K)', min: 300, max: 340, step: 0.1 },
  { key: 'rotational_speed', label: 'Rotational Speed (RPM)', min: 1000, max: 2500, step: 10 },
  { key: 'torque', label: 'Torque (Nm)', min: 10, max: 80, step: 0.1 },
  { key: 'tool_wear', label: 'Tool Wear (min)', min: 0, max: 250, step: 1 },
];

const DEFAULT_FORM = { ...PRESETS['Normal Operation'] };

export function SandboxPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePreset = (name) => {
    setForm({ ...PRESETS[name] });
    setResult(null);
    setError(null);
  };

  const handleChange = (key, val) => {
    setForm(prev => ({ ...prev, [key]: parseFloat(val) || val }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.createPrediction(form);
      setResult(res);
    } catch (e) {
      // Demo result
      const prob = Math.min(0.99, (form.tool_wear / 200) * 0.6 + (form.torque / 80) * 0.4);
      setResult({
        reading_id: 'demo-' + Date.now(),
        prediction: {
          failure_probability: prob,
          predicted_failure: prob > 0.5,
          dominant_mode: prob > 0.7 ? 'TWF' : prob > 0.4 ? 'PWF' : 'HDF',
          failure_modes: { TWF: prob * 0.8, HDF: prob * 0.3, PWF: prob * 0.5, OSF: prob * 0.4 },
          explanation: `Demo prediction: ${(prob * 100).toFixed(1)}% failure risk based on tool wear (${form.tool_wear} min) and torque (${form.torque} Nm).`,
        },
        alert_raised: prob > 0.6,
      });
    } finally {
      setLoading(false);
    }
  };

  const pred = result?.prediction;

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex' }}>
      {/* Form */}
      <div style={{ flex: 1, padding: '20px 24px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <FlaskConical size={16} style={{ color: 'var(--cyan)' }} />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Prediction Sandbox</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Simulate sensor readings and test the XGBoost model</span>
        </div>

        {/* Presets */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'IBM Plex Mono', marginBottom: 8 }}>
            PRESET SCENARIOS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Object.keys(PRESETS).map(name => (
              <button
                key={name}
                onClick={() => handlePreset(name)}
                style={{
                  padding: '5px 12px', borderRadius: 4, cursor: 'pointer',
                  background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
                  color: 'var(--text-secondary)', fontSize: 12, transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(34,211,238,0.4)'; e.currentTarget.style.color = 'var(--cyan)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--bg-border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Machine ID + Type */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4, fontFamily: 'IBM Plex Mono' }}>
              Machine ID
            </label>
            <input
              value={form.machine_id}
              onChange={e => handleChange('machine_id', e.target.value)}
              style={{
                width: '100%', padding: '8px 10px',
                background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
                borderRadius: 4, color: 'var(--text-primary)', fontSize: 13,
                fontFamily: 'IBM Plex Mono', outline: 'none',
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4, fontFamily: 'IBM Plex Mono' }}>
              Machine Type
            </label>
            <select
              value={form.machine_type}
              onChange={e => handleChange('machine_type', e.target.value)}
              style={{
                width: '100%', padding: '8px 10px',
                background: 'var(--bg-card)', border: '1px solid var(--bg-border)',
                borderRadius: 4, color: 'var(--text-primary)', fontSize: 13,
                fontFamily: 'IBM Plex Mono', outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="L">L — Low</option>
              <option value="M">M — Medium</option>
              <option value="H">H — High</option>
            </select>
          </div>
        </div>

        {/* Sensor sliders */}
        {FIELDS.map(({ key, label, min, max, step }) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono' }}>{label}</label>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 600 }}>{form[key]}</span>
            </div>
            <input
              type="range" min={min} max={max} step={step}
              value={form[key]}
              onChange={e => handleChange(key, e.target.value)}
              style={{ width: '100%', accentColor: 'var(--cyan)', cursor: 'pointer', height: 4 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
              <span className="mono" style={{ fontSize: 9, color: 'var(--text-dim)' }}>{min}</span>
              <span className="mono" style={{ fontSize: 9, color: 'var(--text-dim)' }}>{max}</span>
            </div>
          </div>
        ))}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%', padding: '12px',
            background: loading ? 'var(--bg-subtle)' : 'rgba(34,211,238,0.1)',
            border: `1px solid ${loading ? 'var(--bg-border)' : 'rgba(34,211,238,0.4)'}`,
            borderRadius: 5, color: loading ? 'var(--text-muted)' : 'var(--cyan)',
            fontSize: 13, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 0.15s',
          }}
        >
          <Play size={14} />
          {loading ? 'Running Prediction...' : 'Run Prediction'}
        </button>
      </div>

      {/* Results */}
      <div style={{
        width: 380, borderLeft: '1px solid var(--bg-border)',
        background: 'var(--bg-surface)', overflowY: 'auto',
        flexShrink: 0,
      }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--bg-border)' }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em', fontFamily: 'IBM Plex Mono' }}>
            PREDICTION RESULT
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!pred ? (
            <div key="empty" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              <FlaskConical size={28} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p style={{ fontSize: 12 }}>Configure parameters and run a prediction to see results here.</p>
            </div>
          ) : (
            <motion.div
              key={result.reading_id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Gauge */}
              <div style={{ padding: '24px 16px', borderBottom: '1px solid var(--bg-border)', display: 'flex', justifyContent: 'center' }}>
                <RiskGauge probability={pred.failure_probability} size={150} />
              </div>

              {/* Alert status */}
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--bg-border)' }}>
                {result.alert_raised ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 4 }}>
                    <AlertTriangle size={13} style={{ color: '#ef4444' }} />
                    <span style={{ color: '#ef4444', fontSize: 12, fontWeight: 600 }}>Alert raised in system</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: 4 }}>
                    <CheckCircle size={13} style={{ color: '#4ade80' }} />
                    <span style={{ color: '#4ade80', fontSize: 12 }}>No alert threshold exceeded</span>
                  </div>
                )}
              </div>

              {/* Failure mode bars */}
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--bg-border)' }}>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'IBM Plex Mono', marginBottom: 10 }}>
                  FAILURE MODE BREAKDOWN
                </div>
                <FailureModeBars modes={pred.failure_modes} dominant={pred.dominant_mode} />
              </div>

              {/* Explanation */}
              {pred.explanation && (
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'IBM Plex Mono', marginBottom: 8 }}>
                    MODEL EXPLANATION
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    {pred.explanation}
                  </p>
                  {result.reading_id && (
                    <p className="mono" style={{ marginTop: 8, fontSize: 10, color: 'var(--text-dim)' }}>
                      Reading ID: {result.reading_id}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
