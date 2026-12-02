// Pannello /monitor protetto da password (variabile MONITOR_PASSWORD).
// Utente: qualsiasi (consigliato "living3d"). Password: MONITOR_PASSWORD.
import { timingSafeEqual } from 'node:crypto';
import { enabled, readDays } from '../lib/store.js';
import { PAGE } from '../lib/monitor-page.js';

function authorized(req) {
  const pass = process.env.MONITOR_PASSWORD || '';
  if (pass.length < 8) return false;
  const h = String(req.headers.authorization || '');
  if (!h.startsWith('Basic ')) return false;
  const decoded = Buffer.from(h.slice(6), 'base64').toString('utf8');
  const given = decoded.slice(decoded.indexOf(':') + 1);
  const a = Buffer.from(given), b = Buffer.from(pass);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!process.env.MONITOR_PASSWORD) return res.status(503).send('Monitor non configurato: manca MONITOR_PASSWORD.');
  if (!authorized(req)) {
    await new Promise((r) => setTimeout(r, 600)); // rallenta i tentativi
    res.setHeader('WWW-Authenticate', 'Basic realm="Living3D monitor", charset="UTF-8"');
    return res.status(401).send('Accesso riservato.');
  }

  const q = new URL(req.url, 'http://x').searchParams;
  if (q.get('data')) {
    if (!enabled()) return res.status(200).json({ ok: false, error: 'store' });
    const n = Math.min(Math.max(parseInt(q.get('days'), 10) || 30, 1), 365);
    try {
      return res.status(200).json({ ok: true, days: await readDays(n) });
    } catch (e) {
      console.error('monitor read', e.message);
      return res.status(502).json({ ok: false, error: 'read' });
    }
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(PAGE);
}
