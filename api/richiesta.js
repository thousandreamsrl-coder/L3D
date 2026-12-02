// Riceve le richieste di preventivo della landing Virtual Stand 2027
// e le inoltra via Resend (https://resend.com) a Living3D.
//
// Variabili d'ambiente (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY     obbligatoria, chiave API di Resend
//   MAIL_FROM          obbligatoria, mittente su dominio verificato in Resend,
//                      es. "Living3D Virtual Stand <richieste@salone.living3d.it>"
//   MAIL_TO            destinatario delle richieste (default info.virtualstand@living3d.it)
//   MAIL_CC            facoltativa, altri indirizzi separati da virgola
//   SEND_CONFIRMATION  "false" per non inviare la mail di conferma a chi compila

import { bump } from '../lib/store.js';

const DEFAULT_TO = 'info.virtualstand@living3d.it';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map(); // limite semplice per IP (per istanza)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 20; // largo: in fiera molti espositori escono dallo stesso IP

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const euro = (n, lang) => (lang === 'en' ? '€' + n.toLocaleString('en-GB') : n.toLocaleString('it-IT') + ' €');

function estimate(mq, lang) {
  if (mq > 400) return null;
  return { early: euro(Math.round(mq * 2.5 + 330), lang), standard: euro(mq * 3 + 330, lang) };
}

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > MAX_HITS;
}

async function send(payload) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text().catch(() => '')}`);
  return r.json();
}

function row(label, value) {
  return `<tr><td style="padding:10px 16px 10px 0;color:#6b6b6b;font:14px Arial,sans-serif;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:10px 0;color:#141414;font:bold 16px Arial,sans-serif">${value}</td></tr>`;
}

function shell(inner) {
  return `<!doctype html><html><body style="margin:0;background:#f0f0f0;padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#EC0E00;padding:18px 28px;color:#ffffff;font:bold 13px Arial,sans-serif;letter-spacing:2px">LIVING3D × SALONE DEL MOBILE.MILANO · VIRTUAL STAND 2027</td></tr>
<tr><td style="padding:28px">${inner}</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #e5e5e5;color:#8a8a8a;font:12px Arial,sans-serif">Living3D S.r.l. · Via Monte Rosa 19, 20149 Milano (MI) · living3d.it</td></tr>
</table></td></tr></table></body></html>`;
}

function internalMail(d) {
  const est = estimate(d.mq, 'it');
  const subject = `Richiesta Virtual Stand 2027 · ${d.company} · ${d.mq} m²`;
  const rows = [
    row('Azienda', esc(d.company)),
    row('Referente', esc(d.name)),
    row('E-mail', `<a href="mailto:${esc(d.email)}" style="color:#EC0E00">${esc(d.email)}</a>`),
    row('Telefono', d.phone ? `<a href="tel:${esc(d.phone.replace(/\s+/g, ''))}" style="color:#141414">${esc(d.phone)}</a>` : '—'),
    row('Superficie', `${d.mq} m²`),
    row('Padiglione e stand', esc(d.stand) || '—'),
    row('Stima listino', est ? `${est.early} Early Booking · ${est.standard} ordinario` : 'Oltre 400 m²: preventivo a corpo'),
    row('Lingua', d.lang === 'en' ? 'Inglese' : 'Italiano'),
  ].join('');
  const html = shell(`<p style="margin:0 0 6px;color:#EC0E00;font:bold 12px Arial,sans-serif;letter-spacing:2px">NUOVA RICHIESTA DI PREVENTIVO</p>
<h1 style="margin:0 0 18px;font:normal 28px Georgia,serif;color:#141414">${esc(d.company)} · ${d.mq} m²</h1>
<table role="presentation" cellspacing="0" cellpadding="0">${rows}</table>
<p style="margin:22px 0 0;color:#6b6b6b;font:13px Arial,sans-serif">Rispondi a questa e-mail per scrivere direttamente a ${esc(d.name)}. Consenso privacy dato dal modulo il ${new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' })}.</p>`);
  const text = [
    'Nuova richiesta di preventivo · Virtual Stand 2027', '',
    `Azienda: ${d.company}`, `Referente: ${d.name}`, `E-mail: ${d.email}`, `Telefono: ${d.phone || '—'}`,
    `Superficie: ${d.mq} m²`, `Padiglione e stand: ${d.stand || '—'}`,
    `Stima listino: ${est ? `${est.early} Early Booking · ${est.standard} ordinario` : 'oltre 400 m², preventivo a corpo'}`,
    `Lingua: ${d.lang === 'en' ? 'inglese' : 'italiano'}`,
  ].join('\n');
  return { subject, html, text };
}

function confirmationMail(d) {
  const en = d.lang === 'en';
  const subject = en ? 'We have received your Virtual Stand 2027 request' : 'Abbiamo ricevuto la tua richiesta per il Virtual Stand 2027';
  const hello = en ? `Hello ${esc(d.name)},` : `Buongiorno ${esc(d.name)},`;
  const body = en
    ? `thank you for your request. We will send you a quote for the Virtual Stand of <b>${esc(d.company)}</b> (${d.mq} m²) at the Salone del Mobile.Milano 2027, together with everything you need to go ahead.`
    : `grazie per la richiesta. Ti invieremo il preventivo per il Virtual Stand di <b>${esc(d.company)}</b> (${d.mq} m²) al Salone del Mobile.Milano 2027, insieme a tutte le informazioni per procedere.`;
  const tail = en
    ? 'If you need to add anything, just reply to this e-mail.'
    : 'Se vuoi aggiungere qualcosa, rispondi pure a questa e-mail.';
  const sign = en ? 'The Living3D team' : 'Il team Living3D';
  const html = shell(`<p style="margin:0 0 14px;font:16px/1.5 Arial,sans-serif;color:#141414">${hello}</p>
<p style="margin:0 0 14px;font:16px/1.5 Arial,sans-serif;color:#141414">${body}</p>
<p style="margin:0 0 22px;font:16px/1.5 Arial,sans-serif;color:#141414">${tail}</p>
<p style="margin:0;font:16px/1.5 Arial,sans-serif;color:#141414">${sign}</p>`);
  const text = `${en ? `Hello ${d.name},` : `Buongiorno ${d.name},`}\n\n${body.replace(/<\/?b>/g, '')}\n\n${tail}\n\n${sign}`;
  return { subject, html, text };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method' });
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b && typeof b === 'object' ? b : {};

  // Anti-spam: campo nascosto compilato o invio troppo rapido → risposta finta di successo
  if (b.website) return res.status(200).json({ ok: true });
  if (b.t && Date.now() - Number(b.t) < 3000) return res.status(200).json({ ok: true });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'rate' });

  const d = {
    company: clean(b.company, 120),
    name: clean(b.name, 120),
    email: clean(b.email, 160).toLowerCase(),
    phone: clean(b.phone, 40),
    stand: clean(b.stand, 80),
    mq: parseInt(b.mq, 10),
    lang: b.lang === 'en' ? 'en' : 'it',
  };
  const errors = [];
  if (!d.company) errors.push('company');
  if (!d.name) errors.push('name');
  if (!EMAIL_RE.test(d.email)) errors.push('email');
  if (!Number.isFinite(d.mq) || d.mq < 1 || d.mq > 100000) errors.push('mq');
  if (b.privacy !== true) errors.push('privacy');
  if (errors.length) return res.status(400).json({ ok: false, error: 'invalid', fields: errors });

  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) {
    console.error('Configurazione mancante: RESEND_API_KEY o MAIL_FROM');
    return res.status(500).json({ ok: false, error: 'config' });
  }

  const to = (process.env.MAIL_TO || DEFAULT_TO).split(',').map((s) => s.trim()).filter(Boolean);
  const cc = (process.env.MAIL_CC || '').split(',').map((s) => s.trim()).filter(Boolean);

  try {
    const m = internalMail(d);
    await send({ from: process.env.MAIL_FROM, to, ...(cc.length ? { cc } : {}), reply_to: d.email, subject: m.subject, html: m.html, text: m.text });
  } catch (e) {
    console.error('Invio a Living3D non riuscito', e);
    await bump(['lead_fail']).catch(() => {});
    return res.status(502).json({ ok: false, error: 'send' });
  }

  if (process.env.SEND_CONFIRMATION !== 'false') {
    try {
      const c = confirmationMail(d);
      await send({ from: process.env.MAIL_FROM, to: [d.email], reply_to: to[0], subject: c.subject, html: c.html, text: c.text });
    } catch (e) {
      console.error('Conferma al richiedente non inviata', e); // la richiesta è comunque arrivata
    }
  }

  const bucket = d.mq < 100 ? '0-99' : d.mq < 200 ? '100-199' : d.mq < 400 ? '200-399' : '400+';
  await bump(['lead', 'lead_mq:' + bucket, 'lead_lang:' + d.lang]).catch((e) => console.error('monitor', e.message));

  return res.status(200).json({ ok: true });
}
