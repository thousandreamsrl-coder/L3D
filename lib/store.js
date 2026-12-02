// Contatori giornalieri anonimi su Upstash Redis (REST).
// Variabili: UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN
// (accettate anche KV_REST_API_URL / KV_REST_API_TOKEN).
// Senza variabili il monitoraggio è semplicemente spento.

const url = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEEP_DAYS = 400;

export const enabled = () => Boolean(url() && token());

export async function pipeline(cmds) {
  const r = await fetch(url().replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error(`Upstash ${r.status}`);
  return r.json();
}

// Data nel fuso di Milano, formato YYYY-MM-DD
export const dayKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(d);

export async function bump(fields) {
  if (!enabled() || !fields.length) return;
  const k = 'm:' + dayKey();
  const cmds = fields.map((f) => ['HINCRBY', k, f, '1']);
  cmds.push(['EXPIRE', k, String(KEEP_DAYS * 86400)]);
  await pipeline(cmds);
}

export async function readDays(n) {
  const days = [];
  const now = Date.now();
  for (let i = n - 1; i >= 0; i--) days.push(dayKey(new Date(now - i * 86400000)));
  const uniq = [...new Set(days)];
  const res = await pipeline(uniq.map((d) => ['HGETALL', 'm:' + d]));
  return uniq.map((date, i) => {
    const flat = (res[i] && res[i].result) || [];
    const o = { date };
    for (let j = 0; j < flat.length; j += 2) o[flat[j]] = Number(flat[j + 1]) || 0;
    return o;
  });
}
