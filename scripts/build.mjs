// Genera le pagine statiche per lingua (/it, /en) da src/page.html.
// Il testo viene scritto direttamente nell'HTML, così è leggibile dai motori di ricerca
// anche senza JavaScript. Lo script della pagina continua a gestire il cambio lingua.
// Uso: node scripts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://salone.living3d.it';
const src = readFileSync(join(root, 'src/page.html'), 'utf8');

const tStart = src.indexOf('var T = {');
const tEnd = src.indexOf('\n  };', tStart);
const T = new Function('return ' + src.slice(tStart + 'var T = '.length, tEnd + 4).trim().replace(/;$/, ''))();

const META = {
  it: {
    desc: 'Virtual Stand Living3D per il Salone del Mobile.Milano: mappiamo il tuo stand in 3D durante la fiera e lo pubblichiamo sulla pagina ufficiale del Salone, pronto da condividere sui tuoi canali digitali.',
    locale: 'it_IT',
  },
  en: {
    desc: 'Living3D Virtual Stand for the Salone del Mobile.Milano: we map your stand in 3D during the fair and publish it on the official Salone page, ready to share across your digital channels.',
    locale: 'en_GB',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function build(lang) {
  const t = T[lang];
  const scriptAt = src.indexOf('<script>\n(function(){');
  let head = src.slice(0, src.indexOf('<body'));
  let body = src.slice(src.indexOf('<body'), scriptAt);
  const tail = src.slice(scriptAt);

  head = head
    .replace('<html lang="it">', `<html lang="${lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(t.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, [
      `<meta name="description" content="${esc(META[lang].desc)}">`,
      `<link rel="canonical" href="${SITE}/${lang}">`,
      `<link rel="alternate" hreflang="it" href="${SITE}/it">`,
      `<link rel="alternate" hreflang="en" href="${SITE}/en">`,
      `<link rel="alternate" hreflang="x-default" href="${SITE}/it">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:title" content="${esc(t.title)}">`,
      `<meta property="og:description" content="${esc(META[lang].desc)}">`,
      `<meta property="og:url" content="${SITE}/${lang}">`,
      `<meta property="og:image" content="${SITE}/assets/hero.jpg">`,
      `<meta property="og:locale" content="${META[lang].locale}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
    ].join('\n'));

  body = body
    .replace(/(<(\w+)\b[^>]*?\sdata-i18n="([^"]+)"[^>]*>)(<\/\2>)/g, (m, open, tag, k, close) =>
      typeof t[k] === 'string' ? open + esc(t[k]) + close : m)
    .replace(/<[^>]*\sdata-i18n-alt="([^"]+)"[^>]*>/g, (m, k) => m.replace(/\salt="[^"]*"/, ` alt="${esc(t[k] || '')}"`))
    .replace(/<[^>]*\sdata-i18n-ph="([^"]+)"[^>]*>/g, (m, k) =>
      /\splaceholder="/.test(m) ? m.replace(/\splaceholder="[^"]*"/, ` placeholder="${esc(t[k] || '')}"`) : m.replace(/\sdata-i18n-ph=/, ` placeholder="${esc(t[k] || '')}" data-i18n-ph=`))
    .replace(/assets\/Living3D_VirtualStand_2027_IT\.pdf/g, `assets/Living3D_VirtualStand_2027_${lang === 'en' ? 'EN' : 'IT'}.pdf`)
    .replace(/https:\/\/www\.salonemilano\.it\/it\/virtual-stand/g, t.saloneUrl)
    .replace(/data-set-lang="(it|en)" aria-pressed="(true|false)"/g, (m, l) => `data-set-lang="${l}" aria-pressed="${l === lang}"`);

  return head + body + tail;
}

const it = build('it');
const en = build('en');
writeFileSync(join(root, 'it.html'), it);
writeFileSync(join(root, 'index.html'), it);
writeFileSync(join(root, 'en.html'), en);
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['it', 'en'].map((l) => `  <url>
    <loc>${SITE}/${l}</loc>
    <xhtml:link rel="alternate" hreflang="it" href="${SITE}/it"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/en"/>
  </url>`).join('\n')}
</urlset>
`);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /monitor\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('ok: index.html, it.html, en.html, sitemap.xml, robots.txt');
