// Pagina del pannello /monitor (HTML autonomo, dati da /monitor?data=1&days=N)
export const PAGE = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Monitor · Virtual Stand 2027 · Living3D</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Libre+Bodoni:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root{--red:#EC0E00;--ink:#141414;--mute:#6b6b6b;--line:#e6e6e6;--grey:#f3f3f3;--sans:Inter,system-ui,sans-serif;--serif:"Libre Bodoni",Georgia,serif}
  *{box-sizing:border-box}
  body{margin:0;background:#fff;color:var(--ink);font:16px/1.45 var(--sans)}
  .page{max-width:1240px;margin:0 auto;padding:0 28px 60px}
  header{display:flex;align-items:center;gap:18px;padding:22px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
  header img{height:24px}
  header .sep{width:1px;height:24px;background:var(--line)}
  header .tag{font:600 13px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
  .range{margin-left:auto;display:flex;border:1px solid var(--ink)}
  .range button{font:600 14px/1 var(--sans);padding:10px 14px;background:#fff;color:var(--ink);border:0;cursor:pointer}
  .range button[aria-pressed=true]{background:var(--ink);color:#fff}
  .range button:focus-visible{outline:3px solid var(--red);outline-offset:2px}
  h1{font:400 clamp(32px,4vw,46px)/1.05 var(--serif);letter-spacing:-.02em;margin:34px 0 6px}
  .sub{color:var(--mute);margin:0 0 28px;font-size:15px}
  .kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:0;border:1px solid var(--line)}
  .kpi{padding:20px 22px;border-right:1px solid var(--line)}
  .kpi:last-child{border-right:0}
  .kpi small{display:block;font:600 12px/1.2 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin-bottom:10px}
  .kpi b{display:block;font:400 44px/1 var(--serif);letter-spacing:-.02em}
  .kpi span{display:block;margin-top:8px;font-size:13px;color:var(--mute)}
  .kpi.hl b{color:var(--red)}
  section{margin-top:44px}
  h2{font:600 13px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;margin:0 0 16px;display:flex;align-items:center;gap:12px}
  h2::before{content:"";width:34px;height:3px;background:linear-gradient(90deg,#F39200,#E6007E)}
  .lg{margin-left:auto;display:inline-flex;align-items:center;gap:8px;font:400 13px/1 var(--sans);letter-spacing:0;text-transform:none;color:var(--mute)}
  .lg i{width:8px;height:8px;border-radius:50%;background:var(--ink)}
  .chart{position:relative;border:1px solid var(--line);padding:22px 22px 10px}
  .chart svg{display:block;width:100%;height:240px;overflow:visible}
  .chart .tip{position:absolute;pointer-events:none;background:var(--ink);color:#fff;padding:10px 12px;font-size:13px;line-height:1.5;white-space:nowrap;transform:translate(-50%,-100%);opacity:0;transition:opacity .12s}
  .chart .tip b{font-weight:700}
  .empty{color:var(--mute);font-size:15px;padding:40px 0;text-align:center}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
  .card{border:1px solid var(--line);padding:20px 22px}
  .card h3{margin:0 0 14px;font:600 15px/1.2 var(--sans)}
  .rows{display:grid;gap:12px}
  .row{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:baseline;font-size:15px}
  .row .v{font-weight:700;font-variant-numeric:tabular-nums}
  .row .v em{font-style:normal;font-weight:400;color:var(--mute);margin-left:6px}
  .row .bar{grid-column:1/-1;height:6px;background:var(--grey)}
  .row .bar i{display:block;height:100%;background:var(--red);border-radius:0 3px 3px 0}
  .funnel .row{grid-template-columns:260px 1fr 90px;align-items:center}
  .funnel .row .bar{grid-column:auto;height:22px}
  .funnel .row .v{text-align:right}
  .note{margin-top:44px;padding-top:18px;border-top:1px solid var(--line);color:var(--mute);font-size:13px;max-width:820px}
  .err{background:#fff3f2;border-left:4px solid var(--red);padding:14px 18px;margin-top:24px}
  @media (max-width:1000px){.kpis{grid-template-columns:repeat(2,1fr)}.kpi{border-bottom:1px solid var(--line)}.grid{grid-template-columns:1fr 1fr}.funnel .row{grid-template-columns:1fr 80px}.funnel .row .bar{grid-column:1/-1;order:3;height:10px}}
  @media (max-width:640px){.page{padding:0 18px 40px}header .sep{display:none}h2{flex-wrap:wrap}.lg{margin-left:46px}.grid{grid-template-columns:1fr}.range{margin-left:0}}
</style>
</head>
<body>
<div class="page">
  <header>
    <img src="/assets/living3d.svg" alt="Living3D">
    <span class="sep"></span><span class="tag">Monitor · Virtual Stand 2027</span>
    <div class="range" role="group" aria-label="Periodo">
      <button type="button" data-d="7">7 giorni</button>
      <button type="button" data-d="30" aria-pressed="true">30 giorni</button>
      <button type="button" data-d="90">90 giorni</button>
    </div>
  </header>

  <h1>Andamento della landing</h1>
  <p class="sub" id="sub">Caricamento…</p>
  <div id="msg"></div>

  <div class="kpis" id="kpis"></div>

  <section>
    <h2>Visite al giorno <span class="lg"><i></i>giorni con almeno una richiesta</span></h2>
    <div class="chart" id="chart"><svg id="svg" role="img" aria-label="Visite al giorno"></svg><div class="tip" id="tip"></div></div>
  </section>

  <section class="funnel">
    <h2>Percorso nella pagina</h2>
    <div class="card"><div class="rows" id="funnel"></div></div>
  </section>

  <section>
    <h2>Dettagli</h2>
    <div class="grid" id="details"></div>
  </section>

  <p class="note">Dati anonimi e aggregati per giorno (fuso di Milano). Nessun cookie, nessun identificativo, nessun indirizzo IP salvato. Non vengono conteggiati i browser con Do Not Track o Global Privacy Control attivi e i bot noti. Una "visita" è la prima apertura della pagina in una sessione del browser; "pagine aperte" conta anche i ricaricamenti.</p>
</div>
<script>
(function(){
  var DAYS=30, data=[];
  var fmt=new Intl.NumberFormat('it-IT');
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function sum(k){return data.reduce(function(a,d){return a+(d[k]||0)},0)}
  function sumPrefix(p){var o={};data.forEach(function(d){Object.keys(d).forEach(function(k){if(k.indexOf(p)===0){var n=k.slice(p.length);o[n]=(o[n]||0)+d[k]}})});return o}
  function pct(a,b){return b?(a/b*100):0}
  function pf(x){return x.toLocaleString('it-IT',{maximumFractionDigits:1})+'%'}
  function dLabel(s,long){var d=new Date(s+'T12:00:00');return d.toLocaleDateString('it-IT',long?{weekday:'short',day:'numeric',month:'long'}:{day:'numeric',month:'short'})}

  function kpis(){
    var v=sum('visit'),pv=sum('view'),l=sum('lead'),pdf=sum('pdf:it')+sum('pdf:en');
    var items=[['Visite',fmt.format(v),'prime aperture in una sessione'],['Pagine aperte',fmt.format(pv),'compresi i ricaricamenti'],['Richieste inviate',fmt.format(l),'modulo preventivo',1],['Conversione',v?pf(pct(l,v)):'—','richieste su visite'],['Download PDF',fmt.format(pdf),'presentazione IT + EN']];
    document.getElementById('kpis').innerHTML=items.map(function(i){return '<div class="kpi'+(i[3]?' hl':'')+'"><small>'+i[0]+'</small><b>'+i[1]+'</b><span>'+i[2]+'</span></div>'}).join('');
  }

  function chart(){
    var svg=document.getElementById('svg'),tip=document.getElementById('tip'),box=document.getElementById('chart');
    var W=svg.clientWidth||1000,H=240,pl=36,pb=26,pt=8,iw=W-pl,ih=H-pb-pt;
    var max=Math.max.apply(null,data.map(function(d){return d.visit||0}));
    if(!max){svg.innerHTML='';svg.style.height='0';box.querySelector('.empty')||box.insertAdjacentHTML('beforeend','<p class="empty">Nessuna visita nel periodo.</p>');return}
    svg.style.height=H+'px';var e=box.querySelector('.empty');if(e)e.remove();
    var step=Math.pow(10,Math.floor(Math.log10(max)));var top=Math.ceil(max/step)*step;if(top/step<3){step=step/2;top=Math.ceil(max/step)*step}
    var n=data.length,slot=iw/n,gap=Math.min(6,slot*.3),bw=Math.max(2,slot-gap),o='';
    for(var t=0;t<=top;t+=step){var y=pt+ih-(t/top)*ih;o+='<line x1="'+pl+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="'+(t?'#eeeeee':'#cfcfcf')+'"/><text x="'+(pl-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="11" fill="#6b6b6b" font-family="Inter,sans-serif">'+fmt.format(t)+'</text>'}
    var every=Math.ceil(n/Math.max(3,Math.min(8,Math.floor(iw/95))));
    data.forEach(function(d,i){var v=d.visit||0,h=(v/top)*ih,x=pl+i*slot+gap/2,y=pt+ih-h,r=Math.min(4,bw/2);
      if(v)o+='<path d="M'+x+','+(pt+ih)+'V'+(y+r)+'Q'+x+','+y+' '+(x+r)+','+y+'H'+(x+bw-r)+'Q'+(x+bw)+','+y+' '+(x+bw)+','+(y+r)+'V'+(pt+ih)+'Z" fill="#EC0E00"/>';
      if(d.lead)o+='<circle cx="'+(x+bw/2)+'" cy="'+(y-9)+'" r="4" fill="#141414" stroke="#fff" stroke-width="2"/>';
      if(i%every===0||(i===n-1&&(n-1)%every>=every/2))o+='<text x="'+(x+bw/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="#6b6b6b" font-family="Inter,sans-serif">'+dLabel(d.date)+'</text>';
      o+='<rect class="hit" data-i="'+i+'" x="'+(pl+i*slot)+'" y="'+pt+'" width="'+slot+'" height="'+ih+'" fill="transparent"/>'});
    svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.innerHTML=o;
    svg.querySelectorAll('.hit').forEach(function(r){
      function show(){var d=data[+r.dataset.i],bx=r.getBoundingClientRect(),cb=box.getBoundingClientRect();
        tip.innerHTML='<b>'+dLabel(d.date,1)+'</b><br>Visite: '+fmt.format(d.visit||0)+'<br>Pagine aperte: '+fmt.format(d.view||0)+'<br>Richieste: '+fmt.format(d.lead||0);
        tip.style.left=Math.min(Math.max(bx.left-cb.left+bx.width/2,90),cb.width-90)+'px';tip.style.top=(bx.top-cb.top+10)+'px';tip.style.opacity=1;r.setAttribute('fill','rgba(0,0,0,.04)')}
      r.addEventListener('mouseenter',show);r.addEventListener('click',show);
      r.addEventListener('mouseleave',function(){tip.style.opacity=0;r.setAttribute('fill','transparent')})});
  }

  function rowsHtml(list,base){var m=Math.max.apply(null,list.map(function(x){return x[1]}).concat([1]));
    return list.map(function(x){var w=x[1]/m*100;return '<div class="row"><span>'+esc(x[0])+'</span><span class="v">'+fmt.format(x[1])+(base?'<em>'+pf(pct(x[1],base))+'</em>':'')+'</span><span class="bar"><i style="width:'+w+'%"></i></span></div>'}).join('')||'<p class="empty" style="padding:10px 0;text-align:left">Nessun dato.</p>'}

  function funnel(){var pv=sum('view');
    var steps=[['Pagine aperte',pv],['Hanno visto i prezzi',sum('sec:prezzi')],['Hanno usato il calcolatore',sum('calc')],['Sono arrivati ai contatti',sum('sec:contatti')],['Hanno iniziato il modulo',sum('fstart')],['Richieste inviate',sum('lead')]];
    document.getElementById('funnel').innerHTML=steps.map(function(s){var p=pv?Math.min(100,pct(s[1],pv)):0;return '<div class="row"><span>'+s[0]+'</span><span class="bar"><i style="width:'+p+'%"></i></span><span class="v">'+fmt.format(s[1])+'<em>'+(pv?pf(p):'')+'</em></span></div>'}).join('')}

  function details(){
    var ref=sumPrefix('ref:'),refL=Object.keys(ref).map(function(k){return [k,ref[k]]}).sort(function(a,b){return b[1]-a[1]});
    if(refL.length>8){var rest=refL.slice(7).reduce(function(a,x){return a+x[1]},0);refL=refL.slice(0,7).concat([['altri',rest]])}
    var v=sum('visit'),pv=sum('view');
    var cards=[
      ['Provenienza delle visite',refL,v],
      ['Lingua',[['Italiano',sum('lang:it')],['Inglese',sum('lang:en')]],pv],
      ['Dispositivo',[['Smartphone',sum('dev:mobile')],['Tablet',sum('dev:tablet')],['Computer',sum('dev:desktop')]],pv],
      ['Clic su “Richiedi preventivo”',[['In apertura',sum('cta:hero')],['Sezione prezzi',sum('cta:prezzi')],['Barra fissa su smartphone',sum('cta:sticky')]],0],
      ['Superficie nelle richieste',[['Fino a 99 m²',sum('lead_mq:0-99')],['100–199 m²',sum('lead_mq:100-199')],['200–399 m²',sum('lead_mq:200-399')],['400 m² e oltre',sum('lead_mq:400+')]],0],
      ['Altre azioni',[['Download PDF italiano',sum('pdf:it')],['Download PDF inglese',sum('pdf:en')],['Clic sull’indirizzo e-mail',sum('mail')],['Aperture delle FAQ',sum('faq')],['Interazioni con i punti del tour',sum('pin')],['Cambi di lingua',sum('langsw')],['Invii con campi mancanti',sum('ferr')],['Invii non riusciti',sum('lead_fail')]],0]
    ];
    document.getElementById('details').innerHTML=cards.map(function(c){return '<div class="card"><h3>'+c[0]+'</h3><div class="rows">'+rowsHtml(c[1],c[2])+'</div></div>'}).join('');
  }

  function render(){kpis();chart();funnel();details();
    var a=data[0],b=data[data.length-1];document.getElementById('sub').textContent='Dal '+dLabel(a.date,1)+' al '+dLabel(b.date,1)+' · aggiornato alle '+new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}

  function load(){document.getElementById('msg').innerHTML='';
    fetch('/monitor?data=1&days='+DAYS,{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
      if(!j.ok){document.getElementById('msg').innerHTML='<div class="err">'+(j.error==='store'?'Archivio dati non configurato: mancano le variabili UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN.':'Lettura dei dati non riuscita, riprova tra poco.')+'</div>';document.getElementById('sub').textContent='';return}
      data=j.days;render()}).catch(function(){document.getElementById('msg').innerHTML='<div class="err">Lettura dei dati non riuscita, riprova tra poco.</div>'})}
  document.querySelectorAll('.range button').forEach(function(b){b.addEventListener('click',function(){DAYS=+b.dataset.d;document.querySelectorAll('.range button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});load()})});
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(data.length)chart()},150)});
  load();setInterval(load,5*60*1000);
})();
</script>
</body>
</html>`;
