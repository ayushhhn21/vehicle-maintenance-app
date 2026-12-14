// Rule-based predictive maintenance engine (no ML service required).
//
// For every component we:
//   1. find the last service (or the tracking start if none is logged)
//   2. measure how much of its service interval is used up, by distance AND by time
//   3. estimate the daily distance driven using linear regression on odometer readings
//   4. predict the due date = whichever limit (km or time) will be hit first
import { COMPONENTS, DRIVING } from './constants';

const DAY = 86400000;

export const pad = (n) => String(n).padStart(2, '0');
export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => toDateStr(new Date());

export function parseDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return null;
  const d = new Date(`${s}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Least-squares slope of odometer vs. time -> km per day.
export function usageRate(vehicle, records) {
  const raw = [
    ...(vehicle.odometerLogs || []).map((l) => ({ d: l.date, km: Number(l.km) })),
    ...records.filter((r) => r.odometer).map((r) => ({ d: r.date, km: Number(r.odometer) })),
  ];
  const pts = raw
    .map((p) => ({ t: parseDate(p.d), km: p.km }))
    .filter((p) => p.t && !isNaN(p.km));

  if (pts.length >= 2) {
    const t0 = Math.min(...pts.map((p) => p.t.getTime()));
    const xs = pts.map((p) => (p.t.getTime() - t0) / DAY);
    const ys = pts.map((p) => p.km);
    const span = Math.max(...xs) - Math.min(...xs);
    if (span >= 7) {
      const n = xs.length;
      const mx = xs.reduce((a, b) => a + b, 0) / n;
      const my = ys.reduce((a, b) => a + b, 0) / n;
      let num = 0;
      let den = 0;
      for (let i = 0; i < n; i++) {
        num += (xs[i] - mx) * (ys[i] - my);
        den += (xs[i] - mx) ** 2;
      }
      const slope = den ? num / den : 0;
      if (slope > 0) return { rate: slope, source: 'measured' };
    }
  }
  return { rate: Number(vehicle.avgDailyKm) || 30, source: 'estimated' };
}

export function analyze(vehicle, records) {
  const today = startOfToday();
  const { rate, source } = usageRate(vehicle, records);
  const factor = (DRIVING[vehicle.driving] || DRIVING.mixed).factor;
  const odo = Number(vehicle.odometer) || 0;

  const items = COMPONENTS.map((c) => {
    const last = records
      .filter((r) => r.type === c.key && parseDate(r.date))
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0];

    const baseDate = last ? parseDate(last.date) : parseDate(vehicle.baseDate) || today;
    const baseKm = last ? Number(last.odometer) || 0 : Number(vehicle.baseKm) || odo;

    const intervalKm = c.km * factor;
    const intervalDays = c.days;
    const kmSince = Math.max(0, odo - baseKm);
    const daysSince = Math.max(0, Math.floor((today - baseDate) / DAY));

    const used = Math.max(kmSince / intervalKm, daysSince / intervalDays);
    const health = Math.max(0, Math.min(100, Math.round((1 - used) * 100)));

    const kmLeft = intervalKm - kmSince;
    const daysLeftByTime = intervalDays - daysSince;
    const daysLeftByKm = rate > 0 ? kmLeft / rate : Infinity;
    const daysLeft = Math.round(Math.min(daysLeftByTime, daysLeftByKm));
    const limitedBy = daysLeftByKm < daysLeftByTime ? 'mileage' : 'time';
    const dueDate = new Date(today.getTime() + daysLeft * DAY);

    let status = 'good';
    if (daysLeft <= 0 || health <= 0) status = 'overdue';
    else if (health < 25 || daysLeft <= 14) status = 'soon';

    return {
      ...c,
      health,
      status,
      daysLeft,
      dueDate: toDateStr(dueDate),
      kmLeft: Math.round(kmLeft),
      limitedBy,
      intervalKm: Math.round(intervalKm),
      lastService: last || null,
    };
  }).sort((a, b) => a.daysLeft - b.daysLeft);

  const overall = items.length ? Math.round(items.reduce((s, i) => s + i.health, 0) / items.length) : 100;
  const attention = items.filter((i) => i.status !== 'good').length;
  return { items, overall, attention, rate, rateSource: source, worst: items[0] };
}
