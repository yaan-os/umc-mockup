// Keyword matcher standing in for UMC's approved-source AI search. Swap reply() for the real service.
const nrm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const SOS=/chest (pain|hurts|tight\w*|pressure)|heart attack|passed out|choking|want to die|end my life|can.?t breathe?|cannot breathe|trouble breathing|stroke|unconscious|bleeding (a lot|heavily|won)|overdose|suicid|kill myself|hurt myself|dolor (de|en el) pecho|duele el pecho|infarto|ataque al corazon|quiero morir|desmay|me ahogo|no puedo respirar|no respira|derrame|sobredosis|suicid|matarme|sangra mucho/;
const WORDS={kids:/\b(son|daughter|child|kid|baby|newborn|toddler|pediatric\w*|hij[oa]s?|nin[oa]s?|bebe|pediatr\w*)\b/,women:/pregnan|gynec|ob-?gyn|period|menopaus|pap smear|embaraz|ginec|matriz/,bones:/knee|hip\b|shoulder|joint|bone|ankle|sprain|rodilla|cadera|hombro|hueso|articulac|tobillo/,brain:/\bback\b|spine|neck|disc|brain|headache|sciatica|espalda|columna|cuello|cerebro|ciatica/,stomach:/stomach|colon|heartburn|reflux|digest|liver|bowel|belly|estomago|acidez|reflujo|higado|intestin/,heart:/heart|cardiolog|vein|artery|circulation|vascular|ultrasound|leg swell|corazon|vena|arteria|circulacion|ultrasonido/,mouth:/wisdom|tooth|teeth|jaw|dental|implant|muela|diente|mandibula/,everyday:/walk.?in|without an appointment|today|checkup|physical|regular doctor|primary|family doctor|flu|fever|cough|sin cita|hoy|chequeo|medico de cabecera|gripe|fiebre|tos\b|examen fisico/};
const ES=/[¿¡ñáéíóú]|\b(mi|duele|necesito|tengo|donde|hijo|hija|cita|quiero|puedo|medico|aceptan|seguro|hola|para|el|la)\b/i;
let last=null;
function reply(q){
  const s=nrm(q), es=ES.test(q.replace(/el paso/gi,''))||(LANG==='es'&&!/\b(the|my|i|is|can|need)\b/i.test(q)), w=(a,b)=>es?b:a; const keep=LANG; LANG=es?'es':'en';
  try{
    if(SOS.test(s)) return {es,sos:1,ids:[],html:`<b>${w('Call 911 now.','Llame al 911 ahora.')}</b><p>${w('What you describe can be an emergency. Don’t wait for a clinic visit, and don’t drive yourself.','Lo que describe puede ser una emergencia. No espere una cita en la clínica ni maneje usted mismo.')}</p><p>${w('If you’re thinking about hurting yourself, call or text','Si piensa en hacerse daño, llame o envíe un mensaje de texto al')} <a href="tel:988">988</a>.</p><p><a class="btn" href="tel:911">${w('Call 911','Llamar al 911')}</a></p>`};
    if(/insurance|medicaid|medicare|chip\b|cover|accept my|seguro|aceptan/.test(s)){const ids=last||[];return {es,ids,html:`<p>${w('I can’t confirm coverage, because it depends on your exact plan. The clinic can check it in one call. Have your insurance card in hand.','No puedo confirmar la cobertura, porque depende de su plan. La clínica puede revisarlo en una llamada. Tenga a la mano su tarjeta del seguro.')}</p>${ids.length?`<p>${ids.map(i=>`${CLINICS[i].name}: ${tel(CLINICS[i].tel)}`).join('<br>')}</p>`:''}`}}
    const doc=DOCTORS.find(d=>{const l=nrm(d.n.split(',')[0]).split(' ').pop();const pre=`(dra?\\.? |doctora? |${nrm(d.n).split(' ')[0]} )`;return new RegExp('\\b'+pre+(/^(days|cotton|smith|lee|lam|cao)$/.test(l)?'':'?')+l+'\\b').test(s)});
    if(doc){last=doc.c;return {es,ids:doc.c,html:`<p><a href="${docHref(doc)}"><b>${doc.n}</b></a>, ${L(doc.sp).toLowerCase()}.${doc.es?w(' Speaks English and Spanish.',' Habla inglés y español.'):''}</p><ul class="hits">${doc.c.map(i=>hit(i)).join('')}</ul>`}}
    let k=Object.keys(WORDS).find(k=>WORDS[k].test(s)); if(k&&/walk.?in|without an appointment|sin cita/.test(s)&&k!=='kids')k='everyday';
    if(!k) return {es,ids:[],miss:1,html:`<p>${w('I couldn’t match that to a UMC clinic. Tell me where it hurts, or who the visit is for. You can also call a primary care clinic and they’ll point you the right way:','No encontré una clínica de UMC para eso. Dígame dónde le duele o para quién es la cita. También puede llamar a una clínica de atención primaria y ahí le orientan:')} ${tel(CLINICS.sunplaza.tel)}</p>`};
    const ids=NEEDS[k].c; last=ids;
    const intro=k==='kids'&&/physical|examen/.test(s)?w('Both of our pediatric clinics do school and sports physicals.','Nuestras dos clínicas pediátricas hacen exámenes físicos para la escuela y deportes.')
      :k==='everyday'?w('Yes. These two clinics take walk-ins and same-day visits while they’re open. They open on different days, so check before you go.','Sí. Estas dos clínicas atienden sin cita y el mismo día durante su horario. Abren en días distintos, así que revise antes de ir.')
      :k==='bones'?w('These clinics treat joint pain and sports injuries.','Estas clínicas atienden dolor en las articulaciones y lesiones deportivas.')
      :ids.length>1?w('These clinics can help with that.','Estas clínicas pueden ayudarle con eso.'):w('This clinic can help with that.','Esta clínica puede ayudarle con eso.');
    return {es,ids,k,html:`<p>${intro}</p><ul class="hits">${ids.map(i=>hit(i)).join('')}</ul>${k==='kids'?`<p>${w('Dr. Alison Days at Healthy Days speaks English and Spanish and is taking new patients.','La Dra. Alison Days, de Healthy Days, habla español e inglés y acepta pacientes nuevos.')} <a href="doctor.html?d=days">${w('See her openings','Ver sus horarios')}</a></p>`:''}`,sugs:[w('Do they take my insurance?','¿Aceptan mi seguro?')]};
  } finally{LANG=keep}
}
console.assert(reply('my dad has chest pain').sos&&reply('Me duele la rodilla').k==='bones'&&reply('Me duele la rodilla').es&&reply('my son needs a physical').k==='kids'&&!reply('my son needs a physical').es&&reply('zzz').miss&&reply('me duele el pecho').sos&&!reply('is there a knee clinic in El Paso').es&&reply('knee surgery in 3 days').k==='bones'&&reply('can I see Dr. Days').ids[0]==='healthydays'&&reply('Pino').ids[0]==='alameda','chat matcher'); last=null;
const T=$('#turns'),map=$('#map');
function paint(ids){drawMap(map,{on:ids.length?ids:null,labels:!!ids.length,box:(w,h)=>{const vw=Math.max(1030,w/h*560);return [985-vw/2,vw,445]}})}
function ask(q){
  const r=reply(q); $$('.sugs').forEach(e=>e.remove());
  T.insertAdjacentHTML('beforeend',`<div class="turn me"${r.es?' lang="es"':''}>${esc(q)}</div><div class="turn${r.sos?' sos':''}"${r.es?' lang="es"':''}>${r.html}</div>${r.sugs?`<div class="sugs">${r.sugs.map(s=>`<button type="button">${s}</button>`).join('')}</div>`:''}`);
  $$('.sugs button').forEach(b=>b.onclick=()=>ask(b.textContent)); paint(r.ids);
  const me=$$('.turn.me').at(-1),log=$('#log'); if($$('.turn.me').length>1)log.scrollTop=me.offsetTop-log.offsetTop-10;
}
$('#f').onsubmit=e=>{e.preventDefault();const v=$('#q').value.trim();if(v){ask(v);$('#q').value=''}};
paint([]);
if(qs.getAll('q').length) qs.getAll('q').filter(Boolean).forEach(ask);
else {T.innerHTML=`<div class="sugs" style="display:block">${[t('My son needs a sports physical this week','Mi hijo necesita un examen físico para deportes'),t('Can I see a doctor today without an appointment?','¿Puedo ver a un médico hoy sin cita?'),t('My knee hurts when I climb stairs','Me duele la rodilla al subir escaleras')].map(s=>`<div><button type="button">${s}</button></div>`).join('')}</div>`;$$('.sugs button').forEach(b=>b.onclick=()=>ask(b.textContent))}
