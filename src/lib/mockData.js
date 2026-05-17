export const MOCK_MACHINES = [
  {
    machine_id: 'M001', machine_type: 'M',
    air_temperature: 298.1, process_temp: 308.6,
    rotational_speed: 1551, torque: 42.8, tool_wear: 120,
    timestamp: new Date().toISOString(),
    prediction: {
      failure_probability: 0.72, predicted_failure: true,
      dominant_mode: 'TWF',
      failure_modes: { TWF: 0.61, HDF: 0.14, PWF: 0.2, OSF: 0.33 },
      explanation: 'Failure risk: 72.0%. Primary concern: Tool Wear Failure. High tool wear (120 min) combined with elevated torque warrants immediate inspection.',
    },
  },
  {
    machine_id: 'M002', machine_type: 'H',
    air_temperature: 302.5, process_temp: 315.2,
    rotational_speed: 1432, torque: 38.2, tool_wear: 85,
    timestamp: new Date().toISOString(),
    prediction: {
      failure_probability: 0.18, predicted_failure: false,
      dominant_mode: 'HDF',
      failure_modes: { TWF: 0.08, HDF: 0.18, PWF: 0.05, OSF: 0.09 },
      explanation: 'Failure risk: 18.0%. System operating within normal parameters. Monitor temperature differential.',
    },
  },
  {
    machine_id: 'M003', machine_type: 'L',
    air_temperature: 295.8, process_temp: 305.1,
    rotational_speed: 1680, torque: 55.4, tool_wear: 180,
    timestamp: new Date().toISOString(),
    prediction: {
      failure_probability: 0.89, predicted_failure: true,
      dominant_mode: 'OSF',
      failure_modes: { TWF: 0.45, HDF: 0.22, PWF: 0.31, OSF: 0.89 },
      explanation: 'CRITICAL: Failure risk 89.0%. Overstrain failure imminent. Excessive torque (55.4 Nm) and high tool wear (180 min) — stop machine immediately.',
    },
  },
  {
    machine_id: 'M004', machine_type: 'M',
    air_temperature: 299.3, process_temp: 309.8,
    rotational_speed: 1510, torque: 36.1, tool_wear: 55,
    timestamp: new Date().toISOString(),
    prediction: {
      failure_probability: 0.08, predicted_failure: false,
      dominant_mode: 'TWF',
      failure_modes: { TWF: 0.08, HDF: 0.04, PWF: 0.03, OSF: 0.02 },
      explanation: 'Failure risk: 8.0%. Machine operating normally. No action required.',
    },
  },
  {
    machine_id: 'M005', machine_type: 'H',
    air_temperature: 301.0, process_temp: 312.4,
    rotational_speed: 1590, torque: 47.2, tool_wear: 140,
    timestamp: new Date().toISOString(),
    prediction: {
      failure_probability: 0.51, predicted_failure: true,
      dominant_mode: 'PWF',
      failure_modes: { TWF: 0.29, HDF: 0.18, PWF: 0.51, OSF: 0.34 },
      explanation: 'Failure risk: 51.0%. Power failure risk elevated. Check power supply and rotational speed consistency.',
    },
  },
];

export const MOCK_ALERTS = [
  {
    _id: 'a1', machine_id: 'M003', severity: 'CRITICAL',
    failure_probability: 0.89, dominant_failure_mode: 'OSF',
    explanation: 'Overstrain failure imminent on M003.',
    timestamp: new Date(Date.now() - 120000).toISOString(),
    acknowledged: false,
  },
  {
    _id: 'a2', machine_id: 'M001', severity: 'HIGH',
    failure_probability: 0.72, dominant_failure_mode: 'TWF',
    explanation: 'Tool wear failure risk high on M001.',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    acknowledged: false,
  },
  {
    _id: 'a3', machine_id: 'M005', severity: 'MEDIUM',
    failure_probability: 0.51, dominant_failure_mode: 'PWF',
    explanation: 'Power failure probability above threshold on M005.',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    acknowledged: true,
  },
];

function makeTrend(machineId, prob) {
  return Array.from({ length: 20 }, (_, i) => ({
    timestamp: new Date(Date.now() - (19 - i) * 180000).toISOString(),
    failure_probability: Math.max(0, Math.min(1, prob + (Math.random() - 0.5) * 0.15)),
    torque: 35 + Math.random() * 20,
    tool_wear: 50 + i * 4 + Math.random() * 5,
    process_temp: 305 + Math.random() * 10,
  }));
}

export const MOCK_HISTORY = {
  M001: makeTrend('M001', 0.72),
  M002: makeTrend('M002', 0.18),
  M003: makeTrend('M003', 0.89),
  M004: makeTrend('M004', 0.08),
  M005: makeTrend('M005', 0.51),
};
