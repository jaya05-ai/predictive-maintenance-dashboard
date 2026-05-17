import { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Bot,
  BookOpen,
  ChevronRight,
  FlaskConical,
  Gauge,
  Play,
  RefreshCw,
  Send,
  Thermometer,
  Wifi,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const modeLabels = {
  HDF: 'Heat Dissipation Failure',
  OSF: 'Overstrain Failure',
  TWF: 'Tool Wear Failure',
  PWF: 'Power Failure',
};

const liveMachine = {
  machine_id: 'M-1042',
  machine_type: 'M',
  air_temperature: 299.3,
  process_temp: 298.3,
  rotational_speed: 1530,
  torque: 53.4,
  tool_wear: 191,
  prediction: {
    failure_probability: 0.921,
    predicted_failure: true,
    dominant_mode: 'HDF',
    failure_modes: { HDF: 0.921, OSF: 0.515, TWF: 0.216, PWF: 0.083 },
  },
};

const manualDefaults = {
  air_temperature: '298.1',
  process_temp: '308.6',
  rotational_speed: '1551',
  torque: '42.8',
  tool_wear: '108',
  machine_type: 'M',
};

function formatTime(date) {
  return date.toLocaleTimeString('en-GB', { hour12: false });
}

function StatusDot({ tone = 'green' }) {
  return <span className={`pm-status-dot pm-status-dot--${tone}`} />;
}

function MetricCard({ icon: Icon, title, value, unit, tone = 'green' }) {
  return (
    <section className={`pm-card pm-metric pm-metric--${tone}`}>
      <div className="pm-metric__top">
        <span className="pm-metric__label">
          <Icon size={20} />
          {title}
        </span>
        <StatusDot tone={tone === 'amber' ? 'amber' : 'green'} />
      </div>
      <div className="pm-metric__value">{value}</div>
      <div className="pm-metric__unit">{unit}</div>
    </section>
  );
}

function RiskGauge({ value }) {
  const pct = Math.round(value * 1000) / 10;
  const angle = Math.min(180, Math.max(0, value * 180));

  return (
    <div className="pm-gauge" aria-label={`Failure risk ${pct}%`}>
      <div
        className="pm-gauge__arc"
        style={{ '--risk-angle': `${angle}deg` }}
      />
      <div className="pm-gauge__center">
        <strong>{pct.toFixed(1)}%</strong>
        <span>HIGH RISK</span>
      </div>
    </div>
  );
}

function ModeBar({ name, value, dominant, danger }) {
  const pct = Math.round(value * 1000) / 10;
  return (
    <div className="pm-mode">
      <div className="pm-mode__row">
        <div>
          <strong>{name}</strong>
          {dominant && <span className="pm-chip pm-chip--red">DOMINANT</span>}
        </div>
        <strong>{pct.toFixed(1)}%</strong>
      </div>
      <div className="pm-progress">
        <span
          className={danger ? 'pm-progress__bar pm-progress__bar--red' : 'pm-progress__bar'}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p>{modeLabels[name]}</p>
    </div>
  );
}

function AssistantPanel() {
  return (
    <section className="pm-card pm-assistant">
      <div className="pm-section-title">
        <span className="pm-icon-badge">
          <Bot size={20} />
        </span>
        <h2>AI Maintenance Assistant</h2>
        <span className="pm-alert-tag">Alert Active</span>
      </div>

      <div className="pm-assistant__body">
        <p><strong>Alert Detected - Heat Dissipation Failure (HDF)</strong></p>
        <p>Based on current sensor readings, I recommend the following immediate actions:</p>

        <div>
          <strong>Maintenance Checklist</strong>
          <ol>
            <li><strong>Inspect coolant system</strong> - Check coolant level, flow rate, and filter condition</li>
            <li><strong>Verify thermal paste</strong> - Inspect heat sink contact surface for degradation</li>
            <li><strong>Check ventilation</strong> - Ensure air intake and exhaust are unobstructed</li>
            <li><strong>Review process parameters</strong> - Current thermal delta exceeds threshold</li>
            <li><strong>Measure ambient conditions</strong> - Verify HVAC system is operational in work area</li>
          </ol>
        </div>

        <p><strong>Recommended Action:</strong> Reduce feed rate by 20% and schedule coolant flush within the next maintenance window.</p>

        <div className="pm-sources">
          <span><BookOpen size={15} /> ISO 13379-1:2012 - Machine Condition Monitoring</span>
          <span><BookOpen size={15} /> OEM Manual section 4.3 - Thermal Management</span>
          <span><BookOpen size={15} /> Maintenance SOP #M-1042-HDF-01</span>
        </div>

        <div className="pm-prompts">
          <button><ChevronRight size={14} /> What is the expected remaining useful life of the current tool?</button>
          <button><ChevronRight size={14} /> Show me the temperature trend for the last 24 hours</button>
        </div>

        <form className="pm-chat">
          <input placeholder="Ask about maintenance, diagnostics, or next steps..." />
          <button type="button" aria-label="Send message">
            <Send size={19} />
          </button>
        </form>
      </div>
    </section>
  );
}

function AlertsPanel() {
  return (
    <section className="pm-card pm-alerts">
      <div className="pm-section-title">
        <h2>Active Alerts</h2>
        <span className="pm-count">1</span>
      </div>

      <article className="pm-alert-item pm-alert-item--critical">
        <AlertCircle size={24} />
        <div>
          <div className="pm-alert-item__head">
            <span className="pm-severity pm-severity--critical">Critical</span>
            <strong>Heat Dissipation Failure</strong>
            <b>87%</b>
          </div>
          <p>Critical Heat Dissipation Failure - Process temperature exceeding safe threshold. Immediate coolant system inspection required.</p>
          <footer>
            <span>20:43:52</span>
            <button>Acknowledge</button>
          </footer>
        </div>
      </article>

      <article className="pm-alert-item pm-alert-item--warning">
        <AlertCircle size={24} />
        <div>
          <div className="pm-alert-item__head">
            <span className="pm-severity pm-severity--warning">Warning</span>
            <strong>Tool Wear</strong>
            <b>62%</b>
          </div>
          <p>Tool wear approaching replacement threshold. Schedule maintenance within next 2 operating hours.</p>
          <footer>
            <span>20:41:37</span>
            <span>✓ Acknowledged</span>
          </footer>
        </div>
      </article>
    </section>
  );
}

function ManualOverride() {
  const [values, setValues] = useState(manualDefaults);
  const [ran, setRan] = useState(false);

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <section className="pm-card pm-manual">
      <div className="pm-section-title">
        <span className="pm-icon-badge">
          <FlaskConical size={20} />
        </span>
        <h2>Manual Override / Testing</h2>
      </div>

      <div className="pm-form-grid">
        <label>
          Air Temp (K)
          <input value={values.air_temperature} onChange={(event) => update('air_temperature', event.target.value)} />
        </label>
        <label>
          Process Temp (K)
          <input value={values.process_temp} onChange={(event) => update('process_temp', event.target.value)} />
        </label>
        <label>
          RPM
          <input value={values.rotational_speed} onChange={(event) => update('rotational_speed', event.target.value)} />
        </label>
        <label>
          Torque (Nm)
          <input value={values.torque} onChange={(event) => update('torque', event.target.value)} />
        </label>
        <label>
          Tool Wear (min)
          <input value={values.tool_wear} onChange={(event) => update('tool_wear', event.target.value)} />
        </label>
        <label>
          Machine Type
          <select value={values.machine_type} onChange={(event) => update('machine_type', event.target.value)}>
            <option value="L">Type L</option>
            <option value="M">Type M</option>
            <option value="H">Type H</option>
          </select>
        </label>
      </div>

      <button className="pm-run" onClick={() => setRan(true)}>
        <Play size={16} /> Run Prediction
      </button>

      <div className="pm-manual-result">
        <div className="pm-result-summary">
          <span>Failure Probability</span>
          <strong>32.8%</strong>
          <span>Predicted Failure</span>
          <strong>No</strong>
          <span>Dominant Mode</span>
          <strong>PWF</strong>
        </div>
        <div className="pm-mini-bars">
          {[
            ['TWF', 6.4],
            ['HDF', 20],
            ['PWF', 32.8],
            ['OSF', 0],
          ].map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <div className="pm-progress"><span style={{ width: `${value}%` }} /></div>
              <b>{value.toFixed(1)}%</b>
            </div>
          ))}
        </div>
        <p>{ran ? 'Machine parameters within acceptable range. No immediate action required.' : 'Run a prediction to test new machine parameters.'}</p>
      </div>
    </section>
  );
}

export function DashboardPage() {
  const { state } = useApp();
  const [dismissed, setDismissed] = useState(false);
  const [now] = useState(() => new Date());

  const machine = useMemo(() => {
    const fromApi = state.machines?.find((item) => item.prediction?.failure_probability >= 0.8);
    return fromApi ? { ...liveMachine, ...fromApi, machine_id: fromApi.machine_id || liveMachine.machine_id } : liveMachine;
  }, [state.machines]);

  const modes = machine.prediction.failure_modes;
  const risk = machine.prediction.failure_probability;

  return (
    <div className="pm-page">
      <header className="pm-card pm-hero">
        <div className="pm-brand">
          <span className="pm-logo">
            <Activity size={30} />
          </span>
          <div>
            <h1>AI Predictive Maintenance</h1>
            <p>{machine.machine_id} · CNC Milling Machine</p>
          </div>
        </div>

        <div className="pm-live">
          <span><StatusDot tone="red" /> Critical</span>
          <span><Wifi size={18} /> AI Online</span>
          <span>{formatTime(now)}</span>
        </div>
      </header>

      {!dismissed && (
        <div className="pm-banner">
          <AlertCircle size={24} />
          <strong>Critical Heat Dissipation Failure detected on {machine.machine_id}. Immediate inspection required - process temperature exceeding safe threshold.</strong>
          <button onClick={() => setDismissed(true)} aria-label="Dismiss alert">
            <X size={20} />
          </button>
        </div>
      )}

      <section className="pm-metrics-grid">
        <MetricCard icon={Wind} title="Air Temperature" value={machine.air_temperature.toFixed(1)} unit="K" />
        <MetricCard icon={Thermometer} title="Process Temperature" value={machine.process_temp.toFixed(1)} unit="K" tone="amber" />
        <MetricCard icon={RefreshCw} title="Rotational Speed" value={machine.rotational_speed.toLocaleString()} unit="RPM" />
        <MetricCard icon={Gauge} title="Torque" value={machine.torque.toFixed(1)} unit="Nm" tone="amber" />
        <MetricCard icon={Wrench} title="Tool Wear" value={machine.tool_wear} unit="min" />
      </section>

      <section className="pm-analysis-grid">
        <article className="pm-card pm-risk-card">
          <h2>Failure Risk Assessment</h2>
          <RiskGauge value={risk} />
          <dl className="pm-risk-facts">
            <div><dt>Predicted Failure</dt><dd>Yes</dd></div>
            <div><dt>Dominant Mode</dt><dd>{machine.prediction.dominant_mode}</dd></div>
            <div><dt>Type</dt><dd>{modeLabels[machine.prediction.dominant_mode]}</dd></div>
          </dl>
          <p>The process temperature is significantly elevated relative to air temperature, indicating insufficient heat dissipation. The thermal delta exceeds safe operating margins. Recommend immediate coolant system inspection and reducing feed rate.</p>
        </article>

        <article className="pm-card pm-mode-card">
          <h2>Failure Mode Analysis</h2>
          <ModeBar name="HDF" value={modes.HDF} dominant danger />
          <ModeBar name="OSF" value={modes.OSF} />
          <ModeBar name="TWF" value={modes.TWF} />
          <ModeBar name="PWF" value={modes.PWF} />
        </article>
      </section>

      <section className="pm-bottom-grid">
        <AlertsPanel />
        <AssistantPanel />
      </section>

      <ManualOverride />
    </div>
  );
}
