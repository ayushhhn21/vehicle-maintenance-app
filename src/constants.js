// Manufacturer-style service intervals (distance in km, time in days).
export const COMPONENTS = [
  { key: 'oil', label: 'Engine Oil & Filter', km: 5000, days: 180, icon: '🛢️' },
  { key: 'tires', label: 'Tire Rotation', km: 10000, days: 180, icon: '🛞' },
  { key: 'brakes', label: 'Brake Pads', km: 30000, days: 730, icon: '🛑' },
  { key: 'air', label: 'Air Filter', km: 15000, days: 365, icon: '💨' },
  { key: 'spark', label: 'Spark Plugs', km: 40000, days: 1095, icon: '⚡' },
  { key: 'coolant', label: 'Coolant', km: 40000, days: 730, icon: '🌡️' },
  { key: 'transmission', label: 'Transmission Fluid', km: 50000, days: 1095, icon: '⚙️' },
  { key: 'battery', label: 'Battery', km: 60000, days: 1095, icon: '🔋' },
];

export const OTHER_TYPE = { key: 'other', label: 'Other / General', icon: '🔧' };
export const ALL_TYPES = [...COMPONENTS, OTHER_TYPE];
export const typeLabel = (key) => (ALL_TYPES.find((t) => t.key === key) || OTHER_TYPE).label;

// Driving conditions shorten distance-based intervals.
export const DRIVING = {
  highway: { label: 'Mostly highway', factor: 1.1 },
  mixed: { label: 'Mixed', factor: 1.0 },
  city: { label: 'Mostly city', factor: 0.85 },
  severe: { label: 'Severe (dust / heavy load)', factor: 0.7 },
};
