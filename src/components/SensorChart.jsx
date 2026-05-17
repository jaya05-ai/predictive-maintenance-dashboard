import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const SERIES = [
  { key: 'failure_probability', label: 'Risk %', color: '#ef4444', yScale: 100 },
  { key: 'torque', label: 'Torque (Nm)', color: '#22d3ee', yScale: 1 },
  { key: 'tool_wear', label: 'Tool Wear (min)', color: '#f59e0b', yScale: 1 },
  { key: 'process_temp', label: 'Temp (K)', color: '#f97316', yScale: 1 },
];

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch { return ts; }
}

export function SensorChart({ data = [], height = 220 }) {
  if (!data.length) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
        No history data
      </div>
    );
  }

  const transformed = data.map(d => ({
    ...d,
    time: formatTime(d.timestamp),
    failure_probability_pct: (d.prediction?.failure_probability ?? d.failure_probability ?? 0) * 100,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={transformed} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" />
        <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'IBM Plex Mono' }} tickLine={false} axisLine={false} width={30} />
        <Tooltip
          contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--bg-subtle)', borderRadius: 4, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
          labelStyle={{ color: 'var(--text-secondary)' }}
          itemStyle={{ color: 'var(--text-primary)' }}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--text-muted)', paddingTop: 4 }}
          iconType="circle"
          iconSize={6}
        />
        <Line type="monotone" dataKey="failure_probability_pct" name="Risk %" stroke="#ef4444" dot={false} strokeWidth={1.5} />
        <Line type="monotone" dataKey="torque" name="Torque" stroke="#22d3ee" dot={false} strokeWidth={1.5} />
        <Line type="monotone" dataKey="tool_wear" name="Tool Wear" stroke="#f59e0b" dot={false} strokeWidth={1.5} />
        <Line type="monotone" dataKey="process_temp" name="Temp (K)" stroke="#f97316" dot={false} strokeWidth={1.5} />
      </LineChart>
    </ResponsiveContainer>
  );
}
