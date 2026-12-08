// Light levels for an hour of the day (0..24, wraps). day: 0 at night, 1 at noon.
export function timeOfDay(hour) {
  const h = ((hour % 24) + 24) % 24;
  const r = n => Math.round(n * 1e6) / 1e6;
  const day = r(Math.max(0, Math.sin((h - 6) / 12 * Math.PI)));
  const dusk = r(Math.max(0, 1 - Math.abs(h - 18.5) / 1.6) + Math.max(0, 1 - Math.abs(h - 6.5) / 1.4));
  const night = r(1 - Math.min(1, day * 2.2));
  const isDusk = dusk > 0.35;
  return { hour: r(h), day, dusk, night, isDusk, isNight: !isDusk && night > 0.6 };
}

export const nowHour = (d = new Date()) => d.getHours() + d.getMinutes() / 60;
