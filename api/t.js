// Raccoglie eventi anonimi della landing e incrementa contatori giornalieri.
// Nessun cookie, nessun identificativo, nessun IP salvato: solo totali per giorno.
import { bump, enabled } from '../lib/store.js';

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|whatsapp|telegram/i;
const SECTIONS = new Set(['cose', 'salone', 'come', 'prezzi', 'brand', 'contatti']);
const CTA = new Set(['hero', 'prezzi', 'sticky', 'other']);
const DEV = new Set(['mobile', 'tablet', 'desktop']);
const SIMPLE = new Set(['calc', 'fstart', 'ferr', 'mail', 'faq', 'pin', 'langsw']);

const lang = (l) => (l === 'en' ? 'en' : 'it');
function source(r) {
  const s = String(r || '').toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.\-_]/g, '').slice(0, 60);
  return s || 'diretto';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).end(); }
  if (!enabled() || BOT.test(req.headers['user-agent'] || '')) return res.status(204).end();

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (!b || typeof b !== 'object') return res.status(204).end();

  const f = [];
  switch (b.e) {
    case 'view':
      f.push('view', 'lang:' + lang(b.l), 'dev:' + (DEV.has(b.d) ? b.d : 'desktop'));
      if (b.v) f.push('visit', 'ref:' + source(b.r));
      break;
    case 'sec': if (SECTIONS.has(b.s)) f.push('sec:' + b.s); break;
    case 'cta': f.push('cta:' + (CTA.has(b.p) ? b.p : 'other')); break;
    case 'pdf': f.push('pdf:' + lang(b.l)); break;
    default: if (SIMPLE.has(b.e)) f.push(b.e);
  }
  try { await bump(f); } catch (e) { console.error('monitor', e.message); }
  return res.status(204).end();
}
