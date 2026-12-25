// 'oc' is lower case because "5O" looks like "50" in the pixel font.
const UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qd', 'Qn', 'Sd', 'St', 'Od', 'Nd', 'Vg', 'Uv', 'Dv', 'Tv', 'Qv', 'Qt', 'Sv', 'Ov', 'Nv', 'Tg', 'Ut', 'Dt', 'Tt'];

/** 1234567 -> "1.23M". Rounds down, so a price never looks affordable when it is not. */
export function short(n: number): string {
  if (n < 1000) return n < 10 && n % 1 ? (Math.floor(n * 10 + 1e-6) / 10).toFixed(1) : String(Math.floor(n + 1e-6));
  const u = Math.floor(Math.log10(n) / 3 + 1e-9);
  if (u >= UNITS.length) return n.toExponential(2).replace('+', '');
  const v = n / 1000 ** u;
  const d = v < 10 ? 2 : v < 100 ? 1 : 0;
  return (Math.floor(v * 10 ** d + 1e-6) / 10 ** d).toFixed(d).replace(/\.0+$/, '') + UNITS[u];
}
export const cash = (n: number) => '$' + short(n);

export function duration(s: number): string {
  if (s < 60) return `${Math.ceil(s)}s`;
  if (s < 3600) return `${Math.ceil(s / 60)}m`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}
