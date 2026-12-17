const qs=new URLSearchParams(location.search), $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let LANG=qs.get('lang'); try{LANG=LANG||localStorage.umcLang;localStorage.umcLang=LANG||'en'}catch{} LANG=LANG==='es'?'es':'en';
const L=p=>Array.isArray(p)?p[LANG==='es'?1:0]:p, t=(en,es)=>LANG==='es'?es:en;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tel=n=>`<a class="tel" href="tel:+1${n.replace(/\D/g,'')}">${n}</a>`;
const STAR=`<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="${MAP.star}"/></svg>`;
const clinicHref=id=>CLINICS[id].ext||`clinic.html?c=${id}`;
const docHref=d=>`doctor.html?d=${d.id}`;
const title=d=>/NP$/.test(d.n)?d.n.split(',')[0]:t('Dr. ',d.f?'Dra. ':'Dr. ')+d.n.split(',')[0].split(' ').pop();
const dirs=c=>`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.addr.replace(/, Ste.*/,'')+', El Paso, TX '+c.zip)}`;
const fdate=d=>new Date(d+'T12:00').toLocaleDateString(LANG==='es'?'es-MX':'en-US',{month:'long',day:'numeric',year:'numeric'});

/* hours */
const hm=h=>{const m=h%1?':30':'',H=Math.floor(h);return (H>12?H-12:H)+m+(H>=12?'\u00a0p.m.':'\u00a0a.m.')};
const DAYS=()=>t('Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday','domingo,lunes,martes,miércoles,jueves,viernes,sábado').split(',');
const dayHrs=(c,d)=>!c.hrs?null:d in c.hrs?c.hrs[d]:(d>0&&d<6&&c.hrs.w)||0;
function hrsLine(c){ if(!c.hrs) return t('Call for hours','Llame para confirmar el horario');
  const g=[]; for(let d=1;d<6;d++){const h=dayHrs(c,d); if(!h)continue; const k=h+'',p=g.at(-1); p&&p.k===k&&p.b===d-1?p.b=d:g.push({a:d,b:d,h,k})}
  const D=i=>DAYS()[i].slice(0,3);
  return g.map(x=>`${x.a===x.b?D(x.a):D(x.a)+t(' to ',' a ')+D(x.b)} ${hm(x.h[0])}\u2060–\u2060${hm(x.h[1])}`).join(', ') }
function hrsTable(c){ if(!c.hrs) return `<p>${t('Call','Llame al')} ${tel(c.tel)} ${t('for hours.','para confirmar el horario.')}</p>`;
  const now=new Date().getDay();
  return `<table class="hrs"><tbody>${[1,2,3,4,5,6,0].map(d=>{const h=dayHrs(c,d);return `<tr${d===now?' class="now"':''}><th scope="row">${DAYS()[d]}${d===now?t(' (today)',' (hoy)'):''}</th><td>${h?hm(h[0])+' – '+hm(h[1]):t('Closed','Cerrado')}</td></tr>`}).join('')}</tbody></table>${c.hrs.lunch?`<p class="soft" style="margin-top:10px">${t('Closed for lunch, 12 to 1 p.m.','Cerrado para almorzar, de 12 a 1 p.m.')}</p>`:''}` }

/* distance from a ZIP code's centre, straight line */
function miles(zip,c){ const z=MAP.zip[zip]; if(!z) return null; const [l0,kx,t0,k]=MAP.proj, la=t0-c.y/k, lo=l0+c.x/kx, r=Math.PI/180;
  const a=Math.sin((la-z[0])*r/2)**2+Math.cos(la*r)*Math.cos(z[0]*r)*Math.sin((lo-z[1])*r/2)**2; return 7917.5*Math.asin(Math.sqrt(a)) }
const near=(ids,zip)=>MAP.zip[zip]?[...ids].sort((a,b)=>miles(zip,CLINICS[a])-miles(zip,CLINICS[b])):ids;
console.assert(near(['nexuseast','nexuswest'],'79912')[0]==='nexuswest'&&near(['nexuswest','nexuseast'],'79936')[0]==='nexuseast','distance sort');

const hit=(id,zip)=>{const c=CLINICS[id],m=miles(zip,c);return `<li data-c="${id}"><div class="row"><h3><a href="${clinicHref(id)}">${c.name}</a></h3>${m!=null?`<span class="mi">${m.toFixed(1)} mi</span>`:`<span class="soft">${L(c.area)}</span>`}</div>
  <p>${L(c.line)}</p><p>${c.addr} ${tel(c.tel)}</p><p class="soft">${c.ext?t('Opens southwestshoulder.com','Abre southwestshoulder.com'):hrsLine(c)}</p></li>`};

/* the map. on = lit clinics, box(w,h) = [x0, width, centre y] in map units */
const TINT=['#da7118','#d16812','#c65f0c','#b85607','#a74c04','#944203','#803802','#6b2e02'];
function drawMap(el,{on=null,labels=false,box,places=true,link=true,only=false}={}){
  const M=MAP, ids=Object.keys(CLINICS).filter(i=>!only||on.includes(i)).sort((a,b)=>CLINICS[a].x-CLINICS[b].x);
  el.classList.add('map');
  el.innerHTML=`<svg ${link?`role="group" aria-label="${t('Map of UMC Healthcare Partners clinics in El Paso','Mapa de las clínicas de UMC Healthcare Partners en El Paso')}"`:'aria-hidden="true"'}><g fill-rule="evenodd">${M.contours.map((d,i)=>`<path d="${d}" fill="${TINT[i]}"/>`).join('')}</g>
   <g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${M.sec}" stroke="#f3a860" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="${M.rio}" stroke="#27424f" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="${M.prim}" stroke="#f9c796" stroke-width="3.5" vector-effect="non-scaling-stroke"/></g>
   <g class="names" aria-hidden="true">${!places?'':[[616,292,t('West side','Oeste')],[1080,262,t('Northeast','Noreste')],[1238,548,t('East side','Este')],[985,772,'Ciudad Juárez'],[884,586,t('Central','Centro')]].map(([x,y,s])=>`<text class="place" data-x="${x}" data-y="${y}" data-f="16" text-anchor="middle">${s}</text>`).join('')+`<text class="ridge" data-x="783" data-y="318" data-f="22" data-r="79" text-anchor="middle">${t('Franklin Mountains','Montañas Franklin')}</text><text class="water" data-x="1096" data-y="680" data-f="15" data-r="31" text-anchor="middle">Rio Grande</text>`}</g>
   <g>${ids.map((id,i)=>{const c=CLINICS[id],lit=!on||on.includes(id),left=c.side==='l';return `<g class="pin ${lit?(labels?'on':''):'off'}" data-id="${id}" style="--i:${i}" ${link?`role="link" tabindex="${lit?0:-1}" aria-label="${c.name}, ${c.addr}"`:''}><circle class="hit" r="22"/><path class="s" d="${M.star}" transform="scale(${lit?(on?1.6:1.22):.9})"/><text class="lab" x="${left?-25:25}" y="${c.up?-14:5}" font-size="16" text-anchor="${left?'end':'start'}">${c.name}</text></g>`}).join('')}</g></svg>`;
  const svg=$('svg',el);
  const fit=()=>{const w=el.clientWidth,h=el.clientHeight; if(!w||!h)return; const [x0,vw,cy]=box(w,h),k=w/vw,vh=h/k;
    svg.setAttribute('viewBox',`${x0} ${cy-vh/2} ${vw} ${vh}`);
    $$('.pin',svg).forEach(g=>{const c=CLINICS[g.dataset.id],n=k<3&&c.n||[0,0];g.setAttribute('transform',`translate(${c.x+n[0]/k} ${c.y+n[1]/k}) scale(${(w<500?.8:1)/k})`)});
    $$('.names text',svg).forEach(e=>{const d=e.dataset,f=Math.max(13,d.f*Math.min(1,.45+.62*k));e.setAttribute('transform',`translate(${d.x} ${d.y}) rotate(${d.r||0}) scale(${1/k})`);e.setAttribute('font-size',f)});
    // place names give way to clinic names and stars
    const V=svg.getBoundingClientRect(),R=$$('.pin:not(.off) .s,.pin.on .lab',svg).map(e=>e.getBoundingClientRect());
    $$('.names text',svg).forEach(e=>{const a=e.getBoundingClientRect();e.style.opacity=a.left<V.left||a.right>V.right||a.top<V.top||a.bottom>V.bottom||R.some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)?0:1})};
  fit(); el._ro?.disconnect(); (el._ro=new ResizeObserver(fit)).observe(el);
  if(link) $$('.pin',svg).forEach(g=>{const go=()=>location.href=clinicHref(g.dataset.id);g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter')go()}});
}
const zoom=(id,span=330)=>(w,h)=>{const c=CLINICS[id];return [c.x-span/2,span,c.y]};
const allClinics=(w,h)=>{const vw=Math.max(1010,w/h*700);return [980-vw/2,vw,440]};

/* header, notices, footer */
const NOTES=[
 [['Nexus Neurosurgery has a new west side office on Paseo Del Norte.','Nexus Neurosurgery tiene un nuevo consultorio en el oeste, en Paseo Del Norte.'],'clinic.html?c=nexuswest',['See hours','Ver horario']],
 [['Our vascular surgery practice is the first in El Paso accredited in all five testing areas.','Nuestro consultorio de cirugía vascular es el primero de El Paso acreditado en las cinco áreas de estudio.'],'article.html',['Read why it matters','Lea por qué importa']],
 [['Sun Plaza and Chelsea clinics take walk-ins and same-day visits.','Las clínicas Sun Plaza y Chelsea atienden sin cita y el mismo día.'],'index.html?need=everyday#find',['Find one','Buscar una']]];
function chrome(){
  document.documentElement.lang=LANG; const pg=document.body.dataset.page;
  const nav=[['doctors.html',t('Find a doctor','Buscar médico'),'doctors'],['index.html#find',t('Clinics and services','Clínicas y servicios'),'clinic'],['index.html#ready',t('For patients','Para pacientes'),''],['articles.html',t('Articles','Artículos'),'articles']];
  document.body.insertAdjacentHTML('afterbegin',`<a class="skip" href="#main">${t('Skip to main content','Ir al contenido principal')}</a>
  ${pg==='home'?`<div class="notice"><div class="wrap"><p aria-live="polite"></p><button type="button">${t('Next notice','Siguiente aviso')}</button></div></div>`:''}
  <header class="top"><div class="wrap"><a class="logo" href="index.html"><img src="assets/img/logo.png" alt="UMC Healthcare Partners" width="228" height="45"></a>
  <button class="lang-m" data-lang style="margin-left:auto">${t('Español','English')}</button><button class="menu" style="margin-left:0" aria-expanded="false">${t('Menu','Menú')}</button>
  <nav aria-label="${t('Main','Principal')}">${nav.map(([h,s,p])=>`<a href="${h}"${p&&p===pg?' aria-current="page"':''}>${s}</a>`).join('')}</nav>
  <div class="util"><a href="chat.html"${pg==='chat'?' aria-current="page"':''}>${t('Ask UMC','Pregunte a UMC')}</a><a href="#" data-nb="${t('In the finished site this opens UMC’s patient portal.','En el sitio final, esto abre el portal de pacientes de UMC.')}">${t('Patient portal','Portal del paciente')}</a><button data-lang lang="${t('es','en')}">${t('Español','English')}</button></div></div></header>`);
  if(pg!=='chat') document.body.insertAdjacentHTML('beforeend',`<footer class="foot"><div class="wrap"><div><img src="assets/img/logo-light.png" alt="UMC Healthcare Partners" width="230" height="45"><p>${t('A nonprofit group of specialty and primary care clinics serving El Paso County.','Un grupo sin fines de lucro de clínicas de especialidades y atención primaria al servicio del condado de El Paso.')}</p><p><b>${t('In an emergency, call 911.','En una emergencia, llame al 911.')}</b></p></div>
  <div><h2>${t('Find care','Encuentre atención')}</h2><ul><li><a href="doctors.html">${t('Doctors','Médicos')}</a></li><li><a href="index.html#find">${t('Clinics','Clínicas')}</a></li><li><a href="chat.html">${t('Ask UMC','Pregunte a UMC')}</a></li></ul></div>
  <div><h2>${t('For patients','Para pacientes')}</h2><ul><li><a href="#" data-nb="${t('In the finished site this opens UMC’s patient portal.','En el sitio final, esto abre el portal de pacientes de UMC.')}">${t('Patient portal','Portal del paciente')}</a></li><li><a href="#" data-nb="${t('In the finished site this opens UMC’s bill payment page.','En el sitio final, esto abre la página de pagos de UMC.')}">${t('Pay a bill','Pagar una factura')}</a></li><li><a href="articles.html">${t('Articles','Artículos')}</a></li></ul></div>
  <div><h2>${t('Follow us','Síganos')}</h2><ul><li><a href="https://www.facebook.com/profile.php?id=61572417422442">Facebook</a></li><li><a href="https://www.instagram.com/umc.hcp/">Instagram</a></li><li><a href="https://www.youtube.com/@UMCHealthcarePartners">YouTube</a></li></ul></div>
  <p class="fine">© 2026 UMC Healthcare Partners. ${t('Design mockup by Outreach Strategists. Not a live medical service.','Propuesta de diseño de Outreach Strategists. No es un servicio médico activo.')}</p></div></footer>`);
  const note=$('.notice p'); if(note){let i=0;const show=()=>{const [s,h,a]=NOTES[i];note.innerHTML=`${L(s)} <a href="${h}">${L(a)}</a>`};show();$('.notice button').onclick=()=>{i=(i+1)%NOTES.length;show()}}
  $('.menu').onclick=e=>{const o=$('.top').classList.toggle('open');e.target.setAttribute('aria-expanded',o)};
  $$('[data-lang]').forEach(b=>b.onclick=()=>{try{localStorage.umcLang=t('es','en')}catch{} const u=new URL(location);u.searchParams.set('lang',t('es','en'));location.href=u});
  document.addEventListener('click',e=>{const a=e.target.closest('[data-nb]');if(a){e.preventDefault();let s=$('#nb');if(!s){s=document.createElement('p');s.id='nb';s.setAttribute('role','status');s.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:14px 20px;margin:0;z-index:60;width:max-content;max-width:calc(100vw - 40px)';document.body.append(s)}s.textContent=a.dataset.nb;clearTimeout(s._t);s._t=setTimeout(()=>s.remove(),4500)}});
  if(LANG==='es') $$('[data-es]').forEach(e=>{e.innerHTML=e.dataset.es}); if(LANG==='es') $$('[data-es-ph]').forEach(e=>{e.placeholder=e.dataset.esPh});
  if(LANG==='es'&&document.body.dataset.titleEs) document.title=document.body.dataset.titleEs;
}
const faces=a=>a.map(d=>`<li><a href="${docHref(d)}"><img src="assets/img/${d.i}.jpg" alt="" width="320" height="440" loading="lazy"><b>${d.n}</b><span>${L(d.sp)}</span>${d.es?`<span>${t('Speaks Spanish','Habla español')}</span>`:''}</a></li>`).join('');
chrome();
