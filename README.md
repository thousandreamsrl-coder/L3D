# Living3D × Salone del Mobile.Milano · Virtual Stand 2027

Landing page bilingue (IT/EN) per salone.living3d.it, con modulo di richiesta preventivo.

```
src/page.html         sorgente unica della pagina (testi IT/EN nel dizionario T)
scripts/build.mjs     genera it.html, en.html, index.html, sitemap.xml e robots.txt
                      con i testi già scritti nell'HTML (SEO). Dopo ogni modifica:
                      node scripts/build.mjs
it.html / en.html     pagine pubblicate su /it e /en (/ porta a /it, /?lang=en a /en)
assets/               immagini, loghi, PDF della presentazione
api/richiesta.js      funzione Vercel che riceve il modulo e invia le e-mail con Resend
api/t.js              raccoglie gli eventi anonimi della pagina (contatori giornalieri)
api/monitor.js        pannello /monitor protetto da password
lib/                  archivio contatori (Upstash Redis) e pagina del pannello
vercel.json           cache, header e indirizzo /monitor
```

## 1. PDF della presentazione

Mettere in `assets/` i due file con questi nomi esatti:

- `Living3D_VirtualStand_2027_IT.pdf`
- `Living3D_VirtualStand_2027_EN.pdf`

## 2. Resend (invio e-mail)

1. Creare un account su resend.com (piano gratuito: 100 e-mail al giorno, 3.000 al mese).
2. Domains → Add domain → `salone.living3d.it`.
3. Resend mostra 3–4 record DNS (TXT per DKIM, MX e TXT per SPF su `send.salone`).
   Vanno aggiunti su GoDaddy (vedi punto 4). Sono tutti su sottodomini dedicati:
   non toccano la posta di living3d.it.
4. API Keys → Create API key (permesso "Sending access").

## 3. Vercel

Project → Settings → Environment Variables:

| Nome | Valore |
|---|---|
| `RESEND_API_KEY` | la chiave creata su Resend |
| `MAIL_FROM` | `Living3D Virtual Stand <richieste@salone.living3d.it>` |
| `MAIL_TO` | `info.virtualstand@living3d.it` |
| `MAIL_CC` | facoltativo, altri indirizzi separati da virgola |
| `SEND_CONFIRMATION` | facoltativo, `false` per non mandare la conferma a chi compila |
| `UPSTASH_REDIS_REST_URL` | indirizzo REST del database Upstash (punto 7) |
| `UPSTASH_REDIS_REST_TOKEN` | token REST del database Upstash (punto 7) |
| `MONITOR_PASSWORD` | password del pannello /monitor, almeno 8 caratteri |

Dopo aver salvato le variabili: Deployments → Redeploy.

Project → Settings → Domains → aggiungere `salone.living3d.it`.

## 4. GoDaddy (DNS di living3d.it)

Dominio → DNS → Aggiungi record:

| Tipo | Nome | Valore |
|---|---|---|
| CNAME | `salone` | il valore indicato da Vercel (di solito `cname.vercel-dns.com`) |
| record di Resend | come da pannello Resend | come da pannello Resend |

Su GoDaddy il campo "Nome" va compilato senza `.living3d.it` (es. `salone`, `send.salone`, `resend._domainkey.salone`).
La propagazione richiede da pochi minuti a qualche ora. Il certificato HTTPS lo genera Vercel.

## 5. Come funziona il modulo

- Campi: azienda, nome e cognome, e-mail, telefono (facoltativo), m² (ripresi dal calcolatore), padiglione e stand (facoltativo), consenso privacy (informativa iubenda di Living3D).
- Arriva a `MAIL_TO` una e-mail con tutti i dati e la stima di listino; "Rispondi" scrive direttamente all'espositore.
- Chi compila riceve una conferma nella sua lingua.
- Anti-spam: campo nascosto, invii più rapidi di 3 secondi scartati, massimo 20 invii ogni 10 minuti per IP.
- Se l'invio non riesce, la pagina propone una e-mail precompilata a info.virtualstand@living3d.it.

## 6. Trasferimento a Living3D

Vercel → Project → Settings → General → Transfer Project. Serve essere proprietari del team di partenza
e membri di quello di destinazione; il team di destinazione deve avere un metodo di pagamento (piano Pro,
necessario per un sito commerciale). Variabili d'ambiente, domini e deployment passano con il progetto.

## 7. Monitoraggio (/monitor)

Pannello su `https://salone.living3d.it/monitor`. Il browser chiede utente e password:
utente qualsiasi (es. `living3d`), password = `MONITOR_PASSWORD`.

Mostra, per 7, 30 o 90 giorni: visite, pagine aperte, richieste inviate, conversione, download del PDF,
visite al giorno, percorso nella pagina (prezzi, calcolatore, contatti, modulo), provenienza
(sito di provenienza o `utm_source`), lingua, dispositivo, clic sui bottoni "Richiedi preventivo",
superficie indicata nelle richieste, interazioni con i punti del tour.

Privacy: solo contatori aggregati per giorno. Nessun cookie, nessun identificativo, nessun IP salvato,
nessun dato personale (le richieste del modulo vengono contate, non archiviate). I browser con
Do Not Track o Global Privacy Control e i bot noti non vengono conteggiati. Per questo tipo di
misurazione non serve un banner cookie; conviene comunque citarla nell'informativa privacy.

Archivio: Upstash Redis, piano gratuito (256 MB, 500.000 comandi al mese: ogni evento usa 2–6 comandi).
1. Creare un account su upstash.com e un database Redis (regione Europa, es. Frankfurt).
2. Copiare "REST URL" e "REST Token" nelle variabili `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
3. Redeploy. I dati si conservano 400 giorni.

Creare il database direttamente su upstash.com (non dall'integrazione del Marketplace Vercel):
le integrazioni non passano con il trasferimento del progetto, le variabili d'ambiente sì.
Senza queste variabili la pagina funziona lo stesso e il monitoraggio resta spento.

Per tracciare una campagna basta aggiungere `?utm_source=nome` al link (es. `?utm_source=newsletter-salone`).
