/* Rateall – Copyright 2026 Elio – Apache License 2.0 (vedi LICENSE e NOTICE). Autore originale: Elio. */

const CATS=['Anime','Film','Serie TV','Libri','Videogiochi','Altro'];
const ICON={Anime:'🎌',Film:'🎬','Serie TV':'📺',Libri:'📚',Videogiochi:'🎮',Altro:'✨'};
const MOD={'-':-1/3,'':0,'+':1/3,'½':.5};
const KEY='rateall.v1.guest';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const score=i=>i.base>=11?11:Math.min(10,i.base+(MOD[i.mod]||0));
const label=i=>i.base>=11?'CINEMA':i.base>=10?('10'+(i.mod=='-'?'-':'')):i.base+(i.mod=='½'?'.5':i.mod||'');
const hue=s=>Math.round((Math.min(s,10)-1)/9*125);
const CINBG='linear-gradient(135deg,#d11431,#7a0a1c)';

/* ---------- Dati e salvataggio automatico ---------- */

let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.items)){S={items:[],theme:'dark'};}
S.cats=Array.isArray(S.cats)&&S.cats.length?S.cats:CATS.slice();
S.stats=Array.isArray(S.stats)&&S.stats.length?S.stats:[{id:'done',name:'Valutati',rate:true},{id:'doing',name:'In corso',rate:true},{id:'todo',name:'Da iniziare',rate:false}];
S.items.forEach(i=>{if(!S.cats.includes(i.cat))S.cats.push(i.cat);if(!S.stats.some(x=>x.id==i.status))S.stats.push({id:i.status,name:String(i.status),rate:false})});
if(!S.rm1){const d=S.stats.find(x=>x.id=='doing');if(d){d.rate=true;S.items.forEach(i=>{if(i.status=='doing')i.base=0})}S.rm1=1}
const SI=id=>S.stats.find(x=>x.id==id)||{id,name:String(id),rate:false};
const SNAMES={'Anime':{done:'Visti',doing:'In corso',todo:'Da vedere'},'Serie TV':{done:'Visti',doing:'In corso',todo:'Da vedere'},'Film':{done:'Visti',doing:'In corso',todo:'Da vedere'},'Libri':{done:'Letti',doing:'In lettura',todo:'Da leggere'},'Videogiochi':{done:'Completati',doing:'In corso',todo:'Da giocare'}};
const DEFN={done:'Valutati',doing:'In corso',todo:'Da iniziare'};
const sname=(x,cat)=>{const m=SNAMES[cat];return(m&&m[x.id]&&x.name===DEFN[x.id])?m[x.id]:x.name};
const TNL={'Anime':'🍿 Cosa guardo stasera?','Serie TV':'🍿 Cosa guardo stasera?','Film':'🍿 Cosa guardo stasera?','Libri':'📖 Cosa leggo stasera?','Videogiochi':'🎮 A cosa gioco stasera?'};
const tnLabel=c=>TNL[c]||'🎯 Cosa scelgo stasera?';
const PH={'Anime':'Es. Naruto','Film':'Es. Inception','Serie TV':'Es. Breaking Bad','Libri':'Es. Il nome della rosa','Videogiochi':'Es. The Witcher 3'};
const rated=i=>SI(i.status).rate;
const scored=i=>rated(i)&&i.base>0;
const ic=c=>ICON[c]||'🏷️';
const HUE={Anime:335,Film:30,'Serie TV':190,Libri:145,Videogiochi:262,Altro:215};
const cc=c=>`hsl(${HUE[c]??([...String(c)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%360,7))} 85% 62%)`;
S.news=S.news||{};S.sent=S.sent||{};
const view={cat:'Tutti',tab:'done',genre:'',q:''};
let tmr;
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Impossibile salvare: spazio dell’app pieno. Esporta un backup e usa immagini via URL.');return}
 const el=$('#saved');el.classList.add('on');clearTimeout(tmr);tmr=setTimeout(()=>el.classList.remove('on'),1600);
}
save();

/* ---------- Tema ---------- */
function theme(){document.documentElement.dataset.theme=S.theme;$('#th').textContent=S.theme=='dark'?'☀️ Tema chiaro':'🌙 Tema scuro';document.querySelector('meta[name=theme-color]').content=S.theme=='dark'?'#04070b':'#f1f7f8'}
$('#th').onclick=()=>{S.theme=S.theme=='dark'?'light':'dark';theme();save()};
theme();

/* ---------- Lista ---------- */
function render(){
 if(!S.stats.some(x=>x.id==view.tab))view.tab=S.stats[0].id;
 if(view.cat!='Tutti'&&!S.cats.includes(view.cat))view.cat='Tutti';
 $('#tn').textContent=tnLabel(view.cat);
 const q=view.q.toLowerCase(),inTab=S.items.filter(i=>i.status==view.tab);
 let l=S.items.filter(i=>i.status==view.tab&&(view.cat=='Tutti'||i.cat==view.cat)&&(!view.genre||i.genres.includes(view.genre))&&(!q||i.title.toLowerCase().includes(q)));
 l.sort(SI(view.tab).rate?(a,b)=>score(b)-score(a)||a.title.localeCompare(b.title):(a,b)=>b.added-a.added);
 $('#cc').innerHTML=['Tutti',...S.cats].map(c=>`<button class="chip ${view.cat==c?'on':''}" style="--cc:${c=='Tutti'?'var(--acc)':cc(c)}" onclick="view.cat='${c}';render()">${c=='Tutti'?'':'<i></i>'+ic(c)+' '}${esc(c)}</button>`).join('');
 const n=s=>S.items.filter(i=>i.status==s&&(view.cat=='Tutti'||i.cat==view.cat)).length;
 $('#tb').innerHTML=S.stats.map(x=>[x.id,esc(sname(x,view.cat))]).map(t=>`<button class="${view.tab==t[0]?'on':''}" onclick="view.tab='${t[0]}';render()">${t[1]} (${n(t[0])})</button>`).join('');
 const gs=[...new Set(inTab.flatMap(i=>i.genres))].sort((a,b)=>a.localeCompare(b));
 if(view.genre&&!gs.includes(view.genre))view.genre='';
 $('#gs').innerHTML='<option value="">Tutti i generi</option>'+gs.map(g=>`<option ${g==view.genre?'selected':''}>${esc(g)}</option>`).join('');
 $('#gr').innerHTML=l.length?l.map((i,k)=>{const s=score(i);return`<article class="card" style="--cc:${cc(i.cat)}"><div class="cov">${ic(i.cat)}${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="tag">${esc(i.cat)}</span>${scored(i)?`<span class="bdg${s>10?' cin':''}" style="background:${s>10?CINBG:`hsl(${hue(s)} 80% 42%)`}">${label(i)}</span><span class="rk">#${k+1}</span>`:`<span class="bdg todo">${rated(i)?'Da votare':esc(sname(SI(i.status),i.cat))}</span>`}</div><div class="bd"><h3>${esc(i.title)}</h3>${scored(i)?`<div class="st" style="--p:${Math.min(s,10)*10}%">★★★★★★★★★★</div>`:''}<div class="gn">${esc(i.genres.join(', '))}</div>${pgHtml(i)}${i.review?`<p>${esc(i.review)}</p>`:''}</div><div class="act"><button onclick="edit('${i.id}')" aria-label="Modifica">✏️</button>${canInc(i)?`<button onclick="inc('${i.id}')" aria-label="${incLbl(i)}" title="${incLbl(i)}">＋1</button>`:''}${['Anime','Serie TV'].includes(i.cat)?`<button onclick="wat('${i.id}')" aria-label="Avvisami delle uscite">${isTr(i)?'🔔':'🔕'}</button>`:''}<button onclick="del('${i.id}')" aria-label="Elimina">🗑️</button></div></article>`}).join(''):`<div class="empty">${S.items.length?'Nessuna scheda con questi filtri.':'Ancora niente qui.'}<br>Premi “+ Aggiungi Scheda” per iniziare.</div>`;
}
$('#q').oninput=e=>{view.q=e.target.value;render()};
$('#gs').onchange=e=>{view.genre=e.target.value;render()};
function del(id){const i=S.items.find(x=>x.id==id);if(i&&confirm(`Eliminare “${i.title}”? L’azione non si può annullare.`)){S.items=S.items.filter(x=>x.id!=id);save();render()}}

/* ---------- Modale ---------- */
let F,R=[],gman=false;
const md=$('#md');
function openM(){$('#ov').classList.add('on')}
function closeM(){if(typeof recNow!='undefined'&&recNow)recToggle();if(rec){try{rec.stop()}catch(e){}}md.classList.remove('wide');$('#ov').classList.remove('on');render()}
$('#ov').onclick=e=>{if(e.target.id=='ov')closeM()};
document.onkeydown=e=>{if(e.key=='Escape')closeM()};
$('#fab').onclick=()=>{
 md.innerHTML=`<h2>Che cosa vuoi aggiungere?</h2><div class="cats">${S.cats.map(c=>`<button style="border-top:3px solid ${cc(c)}" onclick="start('${c}')"><span>${ic(c)}</span>${esc(c)}</button>`).join('')}</div><div class="ft"><button onclick="closeM()">Annulla</button></div>`;openM();
};
function start(cat){F={id:uid(),cat,title:'',img:'',genres:[],status:S.stats[0].id,base:7,mod:'',review:'',added:Date.now()};R=[];gman=false;showForm()}
function edit(id){F=S.items.find(x=>x.id==id);R=[];gman=true;showForm();openM()}
function upd(){ // salvataggio istantaneo: crea la scheda al primo dato valido, poi aggiorna
 if(!F.title.trim())return;
 if(!S.items.includes(F))S.items.unshift(F);
 save();
}
function showForm(){
 md.innerHTML=`<h2>${ic(F.cat)} ${esc(F.cat)}</h2>
 <div class="chips" style="padding-top:0">${S.cats.map(c=>`<button class="chip ${F.cat==c?'on':''}" onclick="F.cat='${c}';upd();showForm()">${esc(c)}</button>`).join('')}</div>
 <label for="ft">Titolo</label>
 <div class="row"><input id="ft" value="${esc(F.title)}" placeholder="${esc(PH[F.cat]||'Titolo')}" onchange="F.title=this.value.trim();upd()" onkeydown="if(event.key=='Enter')srch()"><button class="pri" onclick="srch()">🔍 Cerca Info</button></div>
 <div class="btns" style="margin-top:6px"><button onclick="$('#fid').click()">📷 Riconosci da foto</button><input type="file" id="fid" accept="image/*" hidden onchange="const f=this.files[0];this.value='';idPhoto(f)"></div>
 <div id="res"></div>
 <label>Copertina</label>
 <img id="pv" alt="" onerror="this.style.display='none'"><input id="fu" placeholder="Incolla qui l’URL di un’immagine" value="${F.img.startsWith('data:')?'':esc(F.img)}" oninput="F.img=this.value.trim();pv();upd()">
 <div class="btns"><a id="gg" class="gl" target="_blank" rel="noopener" href="https://www.google.com/imghp" onclick="return goog(this)">🔎 Cerca immagine su Google</a><button onclick="$('#fl').click()">📁 Carica dal dispositivo</button><button onclick="F.img='';$('#fu').value='';pv();upd()">Rimuovi</button><input type="file" id="fl" accept="image/*" hidden onchange="upl(this.files[0])"></div>
 <label>Generi</label><div id="gn"></div>
 <div class="row"><input id="gi" placeholder="Aggiungi un genere" onkeydown="if(event.key=='Enter')addG()"><button onclick="addG()">+ Aggiungi</button></div>
 <label>Stato</label>
 <div class="seg">${S.stats.map(x=>`<button data-s="${x.id}" onclick="setS('${x.id}')">${esc(sname(x,F.cat))}</button>`).join('')}</div>
 <div id="rt"></div>
 <label id="pl">Progresso</label><div class="seg" id="pm"></div><div id="pf"></div>
 <label for="fr">Recensione personale</label>
 <textarea id="fr" placeholder="Cosa ne pensi?" oninput="F.review=this.value;upd()">${esc(F.review)}</textarea>
 <p class="note">Le modifiche si salvano da sole mentre scrivi.</p>
 <div class="ft"><button class="pri" onclick="fine()">Fatto ✓</button></div>`;
 pv();gn();rt();stat();pgForm();openM();
}
function fine(){if(!F.title.trim()&&!S.items.includes(F)){alert('Scrivi almeno il titolo.');return}F.title=$('#ft').value.trim()||F.title;upd();closeM()}
function pv(){$('#pv').style.display=F.img?'block':'none';$('#pv').src=F.img||''}
function goog(a){const t=$('#ft').value.trim();if(!t){alert('Scrivi prima il titolo.');return false}a.href='https://www.google.com/search?tbm=isch&q='+enc(t+' '+F.cat+' copertina');return true}
function upl(f){if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,500/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);F.img=c.toDataURL('image/jpeg',.8);$('#fu').value='';pv();upd()};im.src=r.result};r.readAsDataURL(f)}
function gn(){$('#gn').innerHTML=F.genres.map((g,i)=>`<span class="gc">${esc(g)}<b onclick="F.genres.splice(${i},1);gman=true;upd();gn()" aria-label="Rimuovi">✕</b></span>`).join('')||'<span class="note">Nessun genere: verranno compilati con “Cerca Info” oppure aggiungili tu.</span>'}
function addG(){const el=$('#gi'),v=el.value.trim();if(v&&!F.genres.includes(v))F.genres.push(v);gman=true;el.value='';upd();gn()}
function stat(){document.querySelectorAll('.seg [data-s]').forEach(b=>b.className=b.dataset.s==F.status?'on':'')}
function setS(s){F.status=s;if(SI(s).rate&&!(F.base>0))F.base=7;stat();rt();upd()}
function setBase(n){F.base=n;if(n>=11)F.mod='';else if(n==10&&(F.mod=='+'||F.mod=='½'))F.mod='';upd();rt()}
function rt(){
 $('#rt').innerHTML=!SI(F.status).rate?'':`<label>Voto</label><div class="nums">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button class="${F.base==n?'on':''}" onclick="setBase(${n})">${n}</button>`).join('')}<button class="cinb${F.base>=11?' on':''}" onclick="setBase(11)">🎬 CINEMA</button></div>
 <div class="seg">${[['','Intero'],['-','−'],['+','+'],['½','½']].map(m=>`<button class="${F.mod==m[0]?'on':''}" ${(F.base>=11&&m[0]!='')||(F.base==10&&(m[0]=='+'||m[0]=='½'))?'disabled':''} onclick="F.mod='${m[0]}';upd();rt()">${m[1]}</button>`).join('')}</div>
 <div class="big" style="color:${score(F)>10?'#e11d3f':`hsl(${hue(score(F))} 70% 55%)`}">${F.base>=11?'🎬 ':''}${label(F)} <span class="st" style="--p:${Math.min(score(F),10)*10}%">★★★★★★★★★★</span></div>`;
}

/* ---------- Cerca Info (API pubbliche gratuite) ---------- */
const TR={Action:'Azione',Adventure:'Avventura',Comedy:'Commedia',Drama:'Drammatico',Fantasy:'Fantasy',Horror:'Horror',Romance:'Romantico','Sci-Fi':'Fantascienza','Science Fiction':'Fantascienza','Science Fiction & Fantasy':'Fantascienza',Mystery:'Mistero','Slice of Life':'Slice of Life',Sports:'Sport',Supernatural:'Soprannaturale',Thriller:'Thriller',Crime:'Crimine',Animation:'Animazione',Family:'Famiglia',Documentary:'Documentario',War:'Guerra',History:'Storia',Music:'Musica',Role_Playing:'GDR','Role-Playing':'GDR',Strategy:'Strategia',Puzzle:'Puzzle',Simulation:'Simulazione',Racing:'Corse',Fiction:'Narrativa',Anime:'Anime',Suspense:'Suspense',Western:'Western',Mecha:'Mecha',Psychological:'Psicologico'};
const tr=g=>TR[g]||g;
const nice=e=>{throw e&&e.name=='AbortError'?new Error('il servizio non ha risposto in tempo: riprova tra qualche secondo'):e};
const J=(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);return fetch(u,{signal:c.signal}).then(r=>{if(!r.ok)throw new Error('errore '+r.status);return r.json()}).catch(nice).finally(()=>clearTimeout(t))};
const JP=(u,body,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);return fetch(u,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body),signal:c.signal}).then(r=>{if(!r.ok)throw new Error('errore '+r.status);return r.json()}).catch(nice).finally(()=>clearTimeout(t))};
const itunes=(t,m)=>J(`https://itunes.apple.com/search?term=${enc(t)}&media=${m}&limit=10&country=IT`).then(d=>d.results.map(x=>({t:x.trackName||x.collectionName||'',img:(x.artworkUrl100||'').replace('100x100','600x600'),g:[x.primaryGenreName].filter(Boolean).map(tr)})).filter(x=>x.img));
// Film: iTunes non restituisce piu' i film. Locandine da Wikipedia, con titoli in italiano o in inglese.
const WPQ=l=>`https://${l}.wikipedia.org/w/api.php?action=query&format=json&origin=*&`;
const wpages=d=>Object.values((d.query||{}).pages||{}).sort((a,b)=>(a.index||0)-(b.index||0));
async function filmPosters(q){
 const d=await J(WPQ('it')+`generator=search&gsrlimit=8&gsrsearch=${enc(q+' film')}&prop=description|extracts|langlinks&lllang=en&lllimit=max&exintro=1&explaintext=1&exsentences=2&exlimit=10`);
 const L=wpages(d).filter(x=>x.langlinks&&x.langlinks[0]&&/\bfilm\b/i.test((x.description||'')+' '+(x.extract||'')));
 if(!L.length)return[];
 const e=await J(WPQ('en')+`titles=${enc(L.map(x=>x.langlinks[0]['*']).join('|'))}&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any`);
 const to={},img={},Q=e.query||{};(Q.normalized||[]).concat(Q.redirects||[]).forEach(r=>to[r.from]=r.to);
 wpages(e).forEach(x=>{if(x.thumbnail)img[x.title]=x.thumbnail.source});
 return L.map(x=>{let n=x.langlinks[0]['*'];for(let k=0;k<2&&to[n];k++)n=to[n];
  return{t:x.title.replace(/\s*\((?:film)?\s*(\d{4})?[^)]*\)\s*$/i,(m,y)=>y?` (${y})`:''),img:img[n]||'',g:norm([x.extract||'']).slice(0,5)}}).filter(x=>x.img);
}
const prio=async ps=>{for(const p of ps){try{const v=await p;if(v&&v.length)return v}catch(e){}}return[]};
const race=ps=>new Promise(res=>{let n=0;const f=()=>{if(++n==ps.length)res([])};ps.forEach(p=>p.then(v=>v&&v.length?res(v):f(),f))});
const API={
 Anime:t=>prio([J(`https://api.jikan.moe/v4/anime?q=${enc(t)}&limit=10&sfw=true`).then(d=>d.data.map(a=>({t:a.title_english||a.title,img:a.images.jpg.large_image_url,g:[...a.genres,...a.themes].map(x=>tr(x.name))}))),J(`https://kitsu.io/api/edge/anime?filter[text]=${enc(t)}&page[limit]=10&include=categories`).then(d=>{const c={};(d.included||[]).forEach(x=>c[x.id]=x.attributes.title);return d.data.map(a=>({t:a.attributes.titles.en||a.attributes.canonicalTitle,img:a.attributes.posterImage&&a.attributes.posterImage.large,g:((a.relationships.categories.data)||[]).map(x=>tr(c[x.id])).filter(Boolean).slice(0,5)})).filter(x=>x.img)})]),
 Libri:t=>race([J(`https://www.googleapis.com/books/v1/volumes?q=${enc(t)}&maxResults=10&printType=books`).then(d=>(d.items||[]).filter(x=>x.volumeInfo.imageLinks).slice(0,10).map(x=>({t:x.volumeInfo.title,img:x.volumeInfo.imageLinks.thumbnail.replace('http:','https:'),g:(x.volumeInfo.categories||[]).map(tr)}))),J(`https://openlibrary.org/search.json?q=${enc(t)}&limit=12&fields=title,cover_i,subject`).then(d=>d.docs.filter(x=>x.cover_i).slice(0,10).map(x=>({t:x.title,img:`https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`,g:(x.subject||[]).filter(s=>s.length<22).slice(0,4).map(tr)})))]),
 'Serie TV':t=>J(`https://api.tvmaze.com/search/shows?q=${enc(t)}`).then(d=>d.slice(0,10).map(x=>({t:x.show.name,img:x.show.image?(x.show.image.original||x.show.image.medium):'',g:x.show.genres.map(tr)})).filter(x=>x.img)),
 Film:t=>filmPosters(t),
 Altro:t=>itunes(t,'all'),
 Videogiochi:async t=>{
  const st=id=>`https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/`;
  const a=await Promise.allSettled([J(`https://www.cheapshark.com/api/1.0/games?title=${enc(t)}&limit=10`).then(d=>d.map(x=>({t:x.external,img:x.steamAppID?st(x.steamAppID)+'library_600x900.jpg':x.thumb,fb:[x.steamAppID?st(x.steamAppID)+'header.jpg':'',x.thumb].filter(Boolean),g:[]}))),itunes(t,'software')]);
  return a.flatMap(x=>x.status=='fulfilled'?x.value:[]).filter(x=>x.img);
 }
};
async function gem(t,cat){
 if(!S.gkey)return null;
 const body=JSON.stringify({contents:[{parts:[{text:`Categoria: ${cat}. Titolo digitato (può avere errori o essere incompleto): "${t}". Rispondi SOLO con JSON: {"official":"titolo ufficiale completo, nella lingua originale o in inglese, adatto a una ricerca","italian":"titolo italiano se esiste, altrimenti uguale a official","genres":["massimo 5 generi in italiano"]}`}]}],generationConfig:{responseMimeType:'application/json'}});
 let last='';
 for(const m of ['gemini-flash-lite-latest','gemini-flash-latest']){
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),15000);
  try{
   const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':S.gkey},signal:c.signal,body});
   if(!r.ok){let e='';try{e=(await r.json()).error.message}catch(_){}last=r.status+(e?': '+e.slice(0,100):'');if(r.status==400||r.status==403)break;continue}
   const d=await r.json();
   return JSON.parse(d.candidates[0].content.parts[0].text.replace(/```json|```/g,'').trim());
  }catch(e){last=e.name=='AbortError'?'nessuna risposta entro 15 secondi':String(e.message||e)}finally{clearTimeout(tm)}
 }
 return{err:last};
}
let gemG=false;
function openSet(){
 md.innerHTML=`<h2>✨ Ricerca intelligente</h2>
 <p class="note">Con Gemini l’app capisce il titolo completo anche se lo scrivi a metà o con errori, trascrive la voce, legge le foto e propone i generi giusti. È facoltativo.</p>
 <div class="warn"><b>Intelligenza artificiale.</b> Quando usi le funzioni ✨, il testo, l’audio o le foto che scegli vengono inviati direttamente a Google con la tua chiave (non passano da noi). Le risposte sono generate da un’IA e possono contenere errori: controllale. Non inviare dati personali o sensibili. Con le chiavi gratuite Google può usare i contenuti per migliorare i suoi servizi. L’uso della chiave è riservato a chi ha l’età richiesta da Google. Vedi <a href="privacy.html" target="_blank" rel="noopener">Privacy</a>.</div>
 <a class="keybtn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">🔑 Ottieni / Vedi la tua API Key su Google AI Studio</a>
 <p class="note"><b>1.</b> Accedi con il tuo account Google, premi “Create API key” e copia la chiave. <b>2.</b> Incollala qui sotto e premi Salva.</p>
 <label for="gk">Chiave API Gemini</label><input id="gk" type="password" value="${esc(S.gkey||'')}" placeholder="Incolla qui la chiave" autocomplete="off">
 <p class="note">La chiave resta solo su questo dispositivo: non la riceve nessun server dello sviluppatore. Quando usi le funzioni ✨, testo, audio e foto vanno direttamente a Google. Per quanto mi risulta Google la rilascia solo ai maggiorenni (controlla i loro termini).</p>
 <div class="ft"><button onclick="S.gkey='';save();closeM()">Rimuovi</button><button class="pri" onclick="const k=$('#gk').value.trim();if(k&&!confirm('Salvare la chiave su questo dispositivo?\\n\\nLe funzioni ✨ invieranno testo, audio e foto a Google. Le risposte sono generate da un’IA e possono contenere errori.'))return;S.gkey=k;save();closeM()">Salva</button></div>`;openM();
}
$('#gm').onclick=openSet;
const GMAP=[[/\baction\b|azione/i,'Azione'],[/adventure|avventur/i,'Avventura'],[/role-playing|role playing|di ruolo|\brpg\b/i,'GDR'],[/fantasy/i,'Fantasy'],[/comed|commedia/i,'Commedia'],[/drama/i,'Drammatico'],[/horror/i,'Horror'],[/thriller/i,'Thriller'],[/science fiction|sci-fi|fantascienza/i,'Fantascienza'],[/romanc|romantic/i,'Romantico'],[/mystery|giallo|mistero/i,'Mistero'],[/shooter|sparatutto/i,'Sparatutto'],[/strateg/i,'Strategia'],[/puzzle|rompicapo/i,'Puzzle'],[/racing|corse/i,'Corse'],[/\bsport/i,'Sport'],[/simulat/i,'Simulazione'],[/platform|piattaforma/i,'Platform'],[/fighting|picchiaduro/i,'Picchiaduro'],[/surviv/i,'Survival'],[/stealth/i,'Stealth'],[/slice of life/i,'Slice of Life'],[/supernatural|sovrannaturale|soprannaturale/i,'Soprannaturale'],[/mecha/i,'Mecha'],[/histor|storic/i,'Storico'],[/crime|criminal/i,'Crimine'],[/animat/i,'Animazione'],[/documentar/i,'Documentario'],[/\bwar\b|guerra/i,'Guerra'],[/music/i,'Musica'],[/famil/i,'Famiglia'],[/western/i,'Western'],[/psycholog/i,'Psicologico'],[/isekai/i,'Isekai'],[/superhero|supereroi/i,'Supereroi'],[/biograph|biograf/i,'Biografico'],[/open world|sandbox/i,'Open world']];
const norm=a=>[...new Set(a.flatMap(l=>GMAP.filter(m=>m[0].test(l)).map(m=>m[1])))];
const HINT={Anime:'anime',Film:'film','Serie TV':'television series',Libri:'book',Videogiochi:'video game',Altro:''};
const KW={Anime:['anime','manga','animat'],Film:['film','movie'],'Serie TV':['series','serie','television'],Libri:['book','novel','libro','romanzo','manhwa','comic','fumetto'],Videogiochi:['video game','videogioco'],Altro:[]};
async function wiki(q,cat){ // copertina ufficiale dall'immagine principale della pagina Wikipedia
 const d=await J(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&gsrsearch=${enc((q+' '+(HINT[cat]||'')).trim())}&prop=pageimages|description|extracts&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&exsentences=2&exlimit=10${cat=='Film'?'&pilicense=any':''}`);
 return Object.values((d.query||{}).pages||{}).sort((a,b)=>a.index-b.index).filter(x=>x.thumbnail&&(!(KW[cat]||[]).length||(KW[cat]||[]).some(k=>(x.description||'').toLowerCase().includes(k)))).map(x=>({t:x.title,img:x.thumbnail.source,g:norm([x.extract||'']).slice(0,5)}));
}
async function wd(q,cat){ // generi (e immagine) da Wikidata
 const W='https://www.wikidata.org/w/api.php?format=json&origin=*&';
 const s=await J(W+`action=wbsearchentities&type=item&limit=7&language=en&uselang=en&search=${enc(q)}`);
 if(!(s.search||[]).length)return[];
 const e=await J(W+`action=wbgetentities&props=claims|labels|descriptions&languages=it|en&ids=${s.search.map(x=>x.id).join('|')}`);
 const items=s.search.map(x=>e.entities[x.id]).filter(Boolean);
 const val=(en,p)=>((en.claims||{})[p]||[]).map(c=>c.mainsnak&&c.mainsnak.datavalue&&c.mainsnak.datavalue.value).filter(Boolean);
 const gids=[...new Set(items.flatMap(en=>[...val(en,'P136'),...val(en,'P31')].map(v=>v.id)))].slice(0,50),lab={};
 if(gids.length){const g=await J(W+`action=wbgetentities&props=labels&languages=it|en&ids=${gids.join('|')}`);for(const k in g.entities){const L=g.entities[k].labels||{},v=(L.it||L.en||{}).value;if(v)lab[k]=v[0].toUpperCase()+v.slice(1)}}
 return items.map((en,i)=>{
  const D=((en.descriptions.en||{}).value||'')+' '+((en.descriptions.it||{}).value||''),L=en.labels.it||en.labels.en||{};
  const f=[...val(en,'P3383'),...val(en,'P18')].find(v=>typeof v=='string');
  return{t:L.value||'',img:f?'https://commons.wikimedia.org/wiki/Special:FilePath/'+enc(f)+'?width=500':'',g:norm([...val(en,'P136'),...val(en,'P31')].map(v=>lab[v.id]).filter(Boolean)).slice(0,6),sc:(KW[cat]||[]).some(k=>D.toLowerCase().includes(k))?0:1,i};
 }).filter(x=>(!(KW[cat]||[]).length||x.sc==0)&&(x.img||x.g.length)).sort((a,b)=>a.sc-b.sc||a.i-b.i);
}
const nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const relOf=(x,keys)=>{const n=nz(x.t);if(keys.includes(n))return 0;if(keys.some(k=>n.startsWith(k)))return 1;if(keys.some(k=>(' '+n+' ').includes(' '+k+' ')))return 2;return 9};
const penOf=x=>/deluxe|edition|bundle|soundtrack|dlc|pack/i.test(x.t)?1:0;
async function find(q,cat,light){
 cat=cat||F.cat;const game=['Videogiochi','Altro'].includes(cat)||!API[cat],E=Promise.resolve([]),lite=light&&!game;
 const ps=await Promise.allSettled([(API[cat]||API.Altro)(q),lite?E:wiki(q,cat),wd(q,cat)]);
 const v=ps.map(x=>x.status=='fulfilled'?x.value:[]),seen=new Set();
 const all=(game?[...v[1],...v[2],...v[0]]:[...v[0],...v[1],...v[2]]).filter(x=>{const k=x.img||'n'+x.t;if(seen.has(k))return false;seen.add(k);return true});
 return{all,err:!all.length&&ps[0].status=='rejected'?String(ps[0].reason&&ps[0].reason.message||ps[0].reason):''};
}
async function srch(){
 const t=$('#ft').value.trim();if(!t)return alert('Scrivi prima il titolo.');
 F.title=t;upd();const box=$('#res');box.innerHTML=`<p class="note">Ricerca in corso${S.gkey?' con Gemini (qualche secondo)':''}…</p>`;
 gemG=false;let q=t,G=await gem(t,F.cat),gerr='';
 if(G&&G.err){gerr=G.err;G=null}
 if(G){
  if(G.official)q=G.official;
  if(G.italian||G.official){F.title=G.italian||G.official;$('#ft').value=F.title}
  if(Array.isArray(G.genres)&&G.genres.length){F.genres=G.genres.slice(0,5);gemG=true;gman=true;gn()}
  upd();
 }
 let err='',ALL=[];
 try{let f=await find(q);if(!f.all.length&&q!==t)f=await find(t);ALL=f.all;err=f.err}catch(e){err=String(e&&e.message||e)}
 const nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
 const keys=[nz(t),nz(q)].filter(Boolean);
 const rel=x=>{const n=nz(x.t);if(keys.includes(n))return 0;if(keys.some(k=>n.startsWith(k)))return 1;if(keys.some(k=>(' '+n+' ').includes(' '+k+' ')))return 2;return 9};
 const pen=x=>/deluxe|edition|bundle|soundtrack|dlc|pack/i.test(x.t)?1:0;
 const L=ALL.filter(x=>rel(x)<9);if(L.length)ALL=L;
 ALL=ALL.map((x,i)=>({x,i})).sort((a,b)=>rel(a.x)-rel(b.x)||pen(a.x)-pen(b.x)||a.i-b.i).map(o=>o.x);
 R=ALL.filter(x=>x.img).slice(0,12);
 const hint=gerr?`<p class="note">Gemini non ha risposto (${esc(gerr)}): controlla la chiave nel pulsante ✨.</p>`:(!S.gkey?'<p class="note">Per risultati più precisi attiva la ricerca intelligente con ✨ in alto.</p>':'');
 if(!ALL.length)return box.innerHTML=hint+(err?`<p class="note">Ricerca non riuscita (${esc(err)}). Riprova tra qualche secondo, oppure usa Google o incolla un URL.</p>`:'<p class="note">Nessun risultato. Controlla che la categoria sia quella giusta, prova un titolo diverso o usa Google.</p>');
 const sg=[...new Set([...(G&&G.genres||[]),...ALL.flatMap(r=>r.g)])].slice(0,14),first=ALL.find(r=>r.g.length);
 if(!F.genres.length&&sg.length){F.genres=sg.slice(0,5);upd();gn()}
 box.innerHTML=hint+(R.length?`<p class="note">Tocca la copertina che preferisci (${R.length} trovate):</p><div class="res">${R.map((r,i)=>`<div onclick="pick(${i})"><img src="${esc(r.img)}" alt="" referrerpolicy="no-referrer" onerror="imgFail(this,${i})" class="${F.img==r.img?'sel':''}">${esc(r.t)}</div>`).join('')}</div>`:'<p class="note">Nessuna copertina trovata: usa Google o carica un file.</p>')+(sg.length?`<p class="note">Generi trovati (tocca per aggiungere):</p><div class="chips" style="flex-wrap:wrap">${sg.map(g=>`<button class="chip" data-g="${esc(g)}" onclick="addS(this.dataset.g)">+ ${esc(g)}</button>`).join('')}</div>`:'<p class="note">Nessun genere trovato: aggiungili a mano o attiva ✨.</p>');
}
function imgFail(el,i){const r=R[i],n=r&&r.fb&&r.fb.shift();if(n){r.img=n;el.src=n}else el.closest('div').remove()}
function addS(g){if(!F.genres.includes(g))F.genres.push(g);gman=true;upd();gn()}
function pick(i){
 const r=R[i];F.img=r.img;
 if(r.g.length&&!gemG){if(gman)r.g.forEach(g=>{if(!F.genres.includes(g)&&F.genres.length<8)F.genres.push(g)});else F.genres=r.g.slice(0,4)}
 $('#fu').value=r.img;pv();gn();upd();
 document.querySelectorAll('.res img').forEach((el,k)=>el.classList.toggle('sel',k==i));
}

/* ---------- Categorie e stati personalizzati ---------- */
const okName=s=>typeof s=='string'&&s.trim().length>0&&s.length<=24&&!/['"<>\\&§]/.test(s);
function openMan(){
 md.innerHTML=`<h2>🗂️ Categorie e stati</h2>
 <label>Categorie</label><div id="mc"></div>
 <div class="row"><input id="nc" maxlength="24" placeholder="Nuova categoria (es. Manga, Podcast)" onkeydown="if(event.key=='Enter')addC()"><button onclick="addC()">+ Aggiungi</button></div>
 <label>Stati</label><div id="ms"></div>
 <div class="row"><input id="ns" maxlength="24" placeholder="Nuovo stato (es. In pausa, Abbandonati)" onkeydown="if(event.key=='Enter')addSt()"><button onclick="addSt()">+ Aggiungi</button></div>
 <label style="font-weight:400"><input type="checkbox" id="nr" style="width:auto;min-height:0;margin-right:6px">Il nuovo stato richiede un voto (entra in classifica)</label>
 <p class="note">La stella ★ indica che lo stato richiede il voto: toccala per cambiare. Puoi togliere qualsiasi cosa. Se contiene schede ti mostro l’elenco e chiedo conferma: verranno eliminate anche loro.</p>
 <div class="ft"><button class="pri" onclick="closeM()">Fatto ✓</button></div>`;
 man();openM();
}
function man(){
 $('#mc').innerHTML=S.cats.map((c,i)=>`<span class="gc">${ic(c)} ${esc(c)}<b onclick="delC(${i})" aria-label="Togli">✕</b></span>`).join('');
 $('#ms').innerHTML=S.stats.map((x,i)=>`<span class="gc">${esc(x.name)}<b onclick="togRate(${i})" title="Richiede il voto" aria-label="Richiede il voto">${x.rate?'★':'☆'}</b><b onclick="delSt(${i})" aria-label="Togli">✕</b></span>`).join('');
}
function addC(){const v=$('#nc').value.trim();if(!okName(v))return alert('Scrivi un nome (max 24 caratteri, senza apici o simboli speciali).');if(S.cats.some(c=>c.toLowerCase()==v.toLowerCase()))return alert('Esiste già.');S.cats.push(v);save();$('#nc').value='';man()}
const lst=L=>L.slice(0,15).map(x=>'• '+x.title).join('\n')+(L.length>15?`\n… e altre ${L.length-15}`:'');
function delC(i){const c=S.cats[i],L=S.items.filter(x=>x.cat==c);if(S.cats.length<2)return alert('Serve almeno una categoria.');
 if(L.length&&!confirm(`“${c}” contiene ${L.length} schede:\n\n${lst(L)}\n\nSei sicuro? Verranno eliminate anche loro.`))return;
 S.items=S.items.filter(x=>x.cat!=c);S.cats.splice(i,1);save();man()}
function togRate(i){const x=S.stats[i];x.rate=!x.rate;if(x.rate)S.items.forEach(t=>{if(t.status==x.id)t.base=0});save();man()}
function addSt(){const v=$('#ns').value.trim();if(!okName(v))return alert('Scrivi un nome (max 24 caratteri, senza apici o simboli speciali).');if(S.stats.some(x=>x.name.toLowerCase()==v.toLowerCase()))return alert('Esiste già.');S.stats.push({id:'s'+uid(),name:v,rate:$('#nr').checked});save();$('#ns').value='';man()}
function delSt(i){const x=S.stats[i],L=S.items.filter(y=>y.status==x.id);if(S.stats.length<2)return alert('Serve almeno uno stato.');
 if(L.length&&!confirm(`“${x.name}” contiene ${L.length} schede:\n\n${lst(L)}\n\nSei sicuro? Verranno eliminate anche loro.`))return;
 S.items=S.items.filter(y=>y.status!=x.id);S.stats.splice(i,1);save();man()}
$('#mg').onclick=openMan;

/* ---------- Aggiunta veloce: voce o testo ---------- */
const MAC=!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.dict);
const CAP=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const IS_APP=MAC||CAP||!!window.rateallDesktop;
const NATIVE=MAC||(IS_APP&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder));
/* Registrazione (Windows e Android): audio -> WAV 16 kHz mono -> Gemini */
let _mr=null,_ch=[],_st=null;
function wav16(f){const n=f.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,f[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 let bin='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(bin)}
async function jsRec(){
 if(_mr&&_mr.state=='recording'){_mr.stop();return}
 try{_st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){window.onNativeAudioError('Microfono non consentito. Abilitalo per Rateall nelle impostazioni del dispositivo.');return}
 _ch=[];_mr=new MediaRecorder(_st);
 _mr.ondataavailable=e=>{if(e.data&&e.data.size)_ch.push(e.data)};
 _mr.onstop=async()=>{_st.getTracks().forEach(t=>t.stop());window.onRecState(false);
  try{const buf=await new Blob(_ch).arrayBuffer(),ctx=new(window.AudioContext||window.webkitAudioContext)(),dec=await ctx.decodeAudioData(buf);ctx.close();
   const off=new OfflineAudioContext(1,Math.max(1,Math.ceil(dec.duration*16000)),16000),src=off.createBufferSource();src.buffer=dec;src.connect(off.destination);src.start();
   const out=await off.startRendering();_ch=[];window.onNativeAudio(wav16(out.getChannelData(0)))}catch(e){window.onNativeAudioError('Non riesco a leggere la registrazione.')}};
 _mr.start();window.onRecState(true);
}
function recToggle(){if(MAC)window.webkit.messageHandlers.rec.postMessage(1);else jsRec()}
let recNow=false;
function dict(){
 if(!S.gkey){if(MAC){if(confirm('Per dettare serve la chiave Gemini (menu ⚙️ → Ricerca intelligente). Provo con la dettatura del Mac?')){$('#bt').focus();window.webkit.messageHandlers.dict.postMessage(1)}}else alert('Per dettare serve la tua chiave Gemini (menu ⚙️ → Ricerca intelligente).');return}
 recToggle();
}
window.onRecState=on=>{recNow=on;const b=$('#bm');if(b)b.textContent=on?'⏹ Stop':'🎙️ Detta'};
window.onNativeAudioError=m=>{recNow=false;const b=$('#bm');if(b)b.textContent='🎙️ Detta';alert(m)};
window.onNativeAudio=async b64=>{
 const t=$('#bt'),o=$('#bo');if(!t)return;o.innerHTML='<p class="note">Trascrivo la registrazione…</p>';
 try{const x=await gtext([{text:'Trascrivi fedelmente questo audio in italiano, senza aggiungere nulla. Scrivi i voti come cifre (per esempio 9, 8 e mezzo, 7 più) e separa gli elementi con una virgola dove senti una pausa. Rispondi solo con il testo.'},{inlineData:{mimeType:'audio/wav',data:b64}}]);t.value=(t.value?t.value+' ':'')+x;o.innerHTML='<p class="note">Fatto. Controlla il testo e premi Analizza.</p>'}
 catch(e){o.innerHTML=`<p class="note">Non sono riuscito a trascrivere: ${esc(String(e.message||e))}.</p>`}
};
async function gtext(parts){
 if(!S.gkey)throw new Error('serve la chiave Gemini');
 let last='';
 for(const m of ['gemini-flash-lite-latest','gemini-flash-latest']){
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),90000);
  try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':S.gkey},signal:c.signal,body:JSON.stringify({contents:[{parts}]})});
   if(!r.ok){last='Gemini errore '+r.status;if(r.status==400||r.status==403)break;continue}
   return(await r.json()).candidates[0].content.parts.map(p=>p.text||'').join('').trim();
  }catch(e){last=e.name=='AbortError'?'Gemini non ha risposto':String(e.message||e)}finally{clearTimeout(tm)}
 }
 throw new Error(last);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let B={rows:[],unclear:[],busy:false},rec=null;
function parseBulk(text,defCat,defStat){
 const quotes=[];
 text=text.replace(/[“"«]([^”"»]{1,300})[”"»]/g,(m,a)=>{quotes.push(a.trim());return ' §'+(quotes.length-1)+' '});
 text=text.replace(/½/g,' mezzo ').replace(/(\d)[.,]5\b/g,'$1 mezzo ').replace(/(\d)\s*\+/g,'$1 piu ').replace(/(\d)\s*[-–−](?!\d)/g,'$1 meno ');
 text=text.replace(/\.(?=\s|$)/g,' , ').replace(/[,;\n]/g,' , ');
 const W=text.split(/\s+/).filter(Boolean),N=W.map(nz);
 const NUM={uno:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10};
 const vote=i=>{let n=NUM[N[i]];if(n===undefined&&/^\d+$/.test(N[i]||'')&&+N[i]>=1&&+N[i]<=10)n=+N[i];if(n===undefined)return null;
  const a=N[i+1],b=N[i+2];
  if(a=='e'&&(b=='mezzo'||b=='mezza'))return{n,mod:'½',len:3};
  if(a=='mezzo'||a=='mezza')return{n,mod:'½',len:2};
  if(a=='piu')return{n,mod:'+',len:2};
  if(a=='meno')return{n,mod:'-',len:2};
  return{n,mod:'',len:1}};
 const HS=[],add=(ph,kind,val)=>{const w=nz(ph).split(' ').filter(Boolean);if(w.length)HS.push({w,kind,val})};
 const CS={anime:'Anime',film:'Film',serie:'Serie TV','serie tv':'Serie TV',telefilm:'Serie TV',libri:'Libri',libro:'Libri',videogiochi:'Videogiochi',videogioco:'Videogiochi',giochi:'Videogiochi',altro:'Altro'};
 for(const k in CS)if(S.cats.includes(CS[k]))add(k,'c',CS[k]);
 S.cats.forEach(c=>add(c,'c',c));
 const SS={valutati:'done',valutato:'done',visti:'done',finiti:'done',completati:'done','in corso':'doing','sto guardando':'doing','sto leggendo':'doing','sto giocando':'doing','da iniziare':'todo','da vedere':'todo','da guardare':'todo','da leggere':'todo','da giocare':'todo',wishlist:'todo'};
 for(const k in SS)if(S.stats.some(x=>x.id==SS[k]))add(k,'s',SS[k]);
 S.stats.forEach(x=>add(x.name,'s',x.id));
 HS.sort((a,b)=>b.w.length-a.w.length);
 const ratedId=(S.stats.find(x=>x.rate)||S.stats[0]).id,rows=[],unclear=[];
 let cat=defCat,stat=defStat||null,title=[],i=0;
 const lab=v=>v.n+(v.mod=='½'?'.5':v.mod);
 const flush=v=>{
  const t=title.join(' ').replace(/^[\s\-–:]+|[\s\-–:]+$/g,'');title=[];
  if(!t){if(v)unclear.push('un voto ('+lab(v)+') senza titolo');return}
  const st=v?(stat&&SI(stat).rate?stat:ratedId):(stat||ratedId);
  rows.push({id:uid(),title:t,orig:t,cat,status:st,base:v?v.n:0,mod:v?v.mod:'',hasVote:!!v,review:''});
 };
 while(i<W.length){
  const q=W[i].match(/^§(\d+)$/),last=rows[rows.length-1];
  if(q){if(last&&!title.length)last.review=quotes[+q[1]];i++;continue}
  if(N[i]=='recensione'||N[i]=='commento'){let j=i+1;const rv=[];while(j<W.length&&!['fine','avanti'].includes(N[j])){rv.push(W[j]);j++}if(last&&!title.length)last.review=rv.join(' ');i=j+1;continue}
  if(W[i]==','||N[i]=='virgola'){if(title.length&&!((!stat||SI(stat).rate)&&vote(i+1)))flush(null);i++;continue}
  const h=HS.find(h=>h.w.every((x,k)=>N[i+k]===x));
  if(h){if(title.length)flush(null);if(h.kind=='c'){cat=h.val;stat=defStat||null}else stat=h.val;i+=h.w.length;continue}
  const v=title.length?vote(i):null;
  if(v&&!vote(i+v.len)){while(title.length&&['voto','con','valutazione','punteggio','dato'].includes(nz(title[title.length-1])))title.pop();flush(v);i+=v.len;continue}
  title.push(W[i]);i++;
 }
 if(title.length)flush(null);
 return{rows,unclear};
}
async function best(t,cat){
 const grab=async q=>{try{return(await find(q,cat,true)).all}catch(e){return[]}};
 let q=t,G=null,ALL=await grab(t);
 if(!ALL.length&&S.gkey){G=await gem(t,cat);if(G&&!G.err&&G.official){q=G.official;ALL=await grab(q)}else G=null}
 const keys=[nz(t),nz(q)].filter(Boolean),gg=G&&Array.isArray(G.genres)?G.genres:[];
 let L=ALL.filter(x=>relOf(x,keys)<9);const exact=L.length>0;
 if(!L.length)L=ALL.slice(0,1);
 if(!L.length)return{state:'none',g:gg.slice(0,5),img:'',alts:[]};
 L=L.map((x,i)=>({x,i})).sort((a,b)=>relOf(a.x,keys)-relOf(b.x,keys)||penOf(a.x)-penOf(b.x)||a.i-b.i).map(o=>o.x);
 const im=L.find(x=>x.img),uq=new Set(),alts=(exact?L:ALL).filter(x=>x.img&&!uq.has(x.img)&&uq.add(x.img)).slice(0,8).map(x=>({t:x.t,img:x.img,g:x.g||[]}));
 return{state:exact?'ok':'maybe',t:(G&&G.italian)||L[0].t,img:im?im.img:'',alts,g:[...new Set([...gg,...L.flatMap(x=>x.g)])].slice(0,5)};
}
async function resolve(r){
 const f=await best(r.title,r.cat);r.state=f.state;r.f=f;r.alts=f.alts||[];r.ai=0;
 if(f.state=='ok'&&f.t)r.title=f.t;
 r.dup=S.items.some(x=>x.cat==r.cat&&[nz(r.title),nz(r.orig)].includes(nz(x.title)));
}
function openBulk(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 md.classList.add('wide');
 md.innerHTML=`<h2>🎙️ Aggiungi molti titoli</h2>
 <p class="note">Detta o scrivi l’elenco con i voti. Quando cambiano, dì la categoria e lo stato. Esempio: “Anime. Naruto 9, One Piece otto e mezzo, Death Note 10. In corso: Frieren. Da iniziare: Berserk, Vinland Saga. Film. Inception 8 più”. Per una recensione: “recensione bellissimo fine”, o scrivila tra virgolette. Puoi anche caricare foto (liste scritte, schermate, copertine): le leggo con Gemini.</p>
 <div class="row"><div style="flex:1"><label for="bc">Categoria di partenza</label><select id="bc">${S.cats.map(c=>`<option ${c==(view.cat=='Tutti'?'Anime':view.cat)?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <div style="flex:1"><label for="bs">Stato di partenza</label><select id="bs">${S.stats.map(x=>`<option value="${x.id}" ${x.id==(S.stats.some(y=>y.id==view.tab)?view.tab:S.stats[0].id)?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div></div>
 <p class="note" style="margin-top:4px">Categoria e stato valgono per i titoli per cui non li dici tu (a voce o scritti), per esempio le foto.</p>
 <label for="bt">Elenco</label><textarea id="bt" style="min-height:150px" placeholder="Naruto 9, One Piece 8 e mezzo, Death Note 10…"></textarea>
 <div class="btns">${NATIVE?'<button id="bm" onclick="dict()">🎙️ Detta</button>':SR?'<button id="bm" onclick="mic()">🎙️ Parla</button>':''}<button onclick="$('#bpf').click()">📷 Aggiungi foto</button><button class="pri" onclick="bulkRun()">Analizza</button></div>
 <input type="file" id="bpf" accept="image/*" multiple hidden onchange="const f=[...this.files];this.value='';bulkPhotos(f)"><input type="file" id="brf" accept="image/*" hidden onchange="const f=this.files[0];this.value='';rowPhoto(f)">
 ${NATIVE?'<p class="note">Premi “Detta”, parla e poi premi “Stop”: trascrivo la registrazione con Gemini (serve la chiave ✨). La prima volta il sistema chiede il permesso del microfono.</p>':SR?'':'<p class="note">Per dettare: sul Mac premi due volte Fn (o Modifica → Avvia dettatura); su iPhone usa il microfono della tastiera.</p>'}
 <div id="bo"></div><div class="ft"><button onclick="closeM()">Chiudi</button></div>`;
 openM();
}
$('#fab2').onclick=openBulk;
function mic(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=$('#bm'),t=$('#bt');
 if(rec){rec.stop();return}
 rec=new SR();rec.lang='it-IT';rec.continuous=true;rec.interimResults=true;
 let base=t.value?t.value+' ':'';
 rec.onresult=e=>{let tmp='';for(let k=e.resultIndex;k<e.results.length;k++){const x=e.results[k];if(x.isFinal)base+=x[0].transcript+' ';else tmp+=x[0].transcript}t.value=base+tmp};
 rec.onerror=ev=>{if(ev.error!='no-speech'&&ev.error!='aborted')alert('Il microfono non è disponibile qui ('+ev.error+'). Consenti l’accesso al microfono al browser, oppure usa la dettatura del sistema (Mac: due volte Fn).')};
 rec.onend=()=>{rec=null;if(b)b.textContent='🎙️ Parla'};
 rec.start();b.textContent='⏹ Stop';
}
async function bulkRun(){
 if(B.busy)return;if(rec)rec.stop();
 const P=parseBulk($('#bt').value,$('#bc').value,$('#bs').value);
 if(!P.rows.length&&!P.unclear.length)return alert('Scrivi o detta almeno un titolo.');
 B={rows:P.rows,unclear:P.unclear,busy:true};
 for(let k=0;k<B.rows.length;k++){
  $('#bo').innerHTML=`<p class="note">Cerco i titoli… ${k+1} di ${B.rows.length}: ${esc(B.rows[k].title)}</p>`;
  await resolve(B.rows[k]);await sleep(B.rows[k].cat=='Anime'?700:300);
 }
 B.busy=false;bulkRender();
}
async function reRes(i){const r=B.rows[i];r.orig=r.title;$('#bo').insertAdjacentHTML('afterbegin','<p class="note">Cerco di nuovo…</p>');await resolve(r);bulkRender()}
const canAdd=r=>r.title&&!r.dup&&(!SI(r.status).rate||r.hasVote);
function bulkRender(){
 const R2=B.rows,names=a=>esc(a.join(', '));
 const nv=R2.filter(r=>SI(r.status).rate&&!r.hasVote&&!r.dup).map(r=>r.title),no=R2.filter(r=>r.state=='none'&&!r.dup).map(r=>r.title);
 const mb=R2.filter(r=>r.state=='maybe'&&!r.dup).map(r=>`“${r.title}” come “${r.f.t}”`),du=R2.filter(r=>r.dup).map(r=>r.title);
 const ok=R2.filter(canAdd),stx=r=>(r.dup?'📌 Già in lista: non lo aggiungo':r.state=='ok'?'✓ Trovato'+(r.f.g.length?' · '+esc(r.f.g.join(', ')):''):r.state=='maybe'?`⚠️ Forse “${esc(r.f.t)}”: controlla`:'✗ Titolo non trovato: lo aggiungo senza copertina')+(SI(r.status).rate&&!r.hasVote&&!r.dup?' · ⚠️ manca il voto':'');
 $('#bo').innerHTML=(B.unclear.length?`<div class="warn">⚠️ Non ho capito: <b>${names(B.unclear)}</b>.</div>`:'')+
 (nv.length?`<div class="warn">⚠️ Ehi, non ho capito i voti di: <b>${names(nv)}</b>. Scegli il voto qui sotto, altrimenti non li aggiungo.</div>`:'')+
 (no.length?`<div class="warn">⚠️ Non ho capito che titolo intendi con: <b>${names(no)}</b>. Correggi il titolo e premi 🔍; se lo lasci così lo aggiungo senza copertina e generi.</div>`:'')+
 (mb.length?`<div class="warn">ℹ️ Controlla: ho interpretato ${names(mb)}.</div>`:'')+
 (du.length?`<div class="warn">📌 Già presenti (non li aggiungo): <b>${names(du)}</b>.</div>`:'')+
 bulkTop()+R2.map((r,i)=>`<div class="br ${r.dup?'dup':''}"><div class="bth">${r.f&&r.f.img?`<img src="${esc(r.f.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}</div><div class="bmain">
  <div class="row"><input value="${esc(r.title)}" onchange="B.rows[${i}].title=this.value.trim()" aria-label="Titolo"><button onclick="reRes(${i})" aria-label="Cerca di nuovo" title="Cerca di nuovo">🔍</button><button onclick="nextAlt(${i})" aria-label="Non è questa copertina" title="Non è questa copertina: prova un’altra">↻</button><button onclick="BI=${i};$('#brf').click()" aria-label="Usa una tua foto" title="Usa una tua foto">📷</button></div>
  <div class="row"><select onchange="B.rows[${i}].cat=this.value" aria-label="Categoria">${S.cats.map(c=>`<option ${c==r.cat?'selected':''}>${esc(c)}</option>`).join('')}</select>
  <select onchange="const r=B.rows[${i}];r.status=this.value;if(!SI(r.status).rate)r.hasVote=false;bulkRender()" aria-label="Stato">${S.stats.map(x=>`<option value="${x.id}" ${x.id==r.status?'selected':''}>${esc(sname(x,r.cat))}</option>`).join('')}</select>
  ${SI(r.status).rate?`<select onchange="const r=B.rows[${i}];r.base=+this.value;r.hasVote=r.base>0;bulkRender()" aria-label="Voto"><option value="">Voto?</option>${[1,2,3,4,5,6,7,8,9,10,11].map(n=>`<option value="${n}" ${r.hasVote&&r.base==n?'selected':''}>${n==11?'CINEMA':n}</option>`).join('')}</select><select onchange="B.rows[${i}].mod=this.value" aria-label="Sfumatura">${[['','intero'],['-','−'],['+','+'],['½','½']].map(m=>`<option value="${m[0]}" ${r.mod==m[0]?'selected':''}>${m[1]}</option>`).join('')}</select>`:''}</div>
  <div class="note">${stx(r)}</div></div><button onclick="B.rows.splice(${i},1);bulkRender()" aria-label="Togli">✕</button></div>`).join('')+
 `<div class="ft"><button class="pri" onclick="bulkAdd()" ${ok.length?'':'disabled'}>Aggiungi ${ok.length} schede</button></div>`;
}
function bulkTop(){return`<div class="row" style="margin:8px 0"><select onchange="bulkAll('s',this.value)" aria-label="Stato per tutti"><option value="">Stato per tutti…</option>${S.stats.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><select onchange="bulkAll('c',this.value)" aria-label="Categoria per tutti"><option value="">Categoria per tutti…</option>${S.cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>`}
function bulkAll(k,v){if(!v)return;B.rows.forEach(r=>{if(k=='s'){r.status=v;if(!SI(v).rate)r.hasVote=false}else r.cat=v});bulkRender()}
function bulkAdd(){
 const t=Date.now(),ok=B.rows.filter(canAdd),skip=B.rows.length-ok.length;
 ok.forEach((r,k)=>{const f=r.f||{g:[]},rt=SI(r.status).rate;S.items.push({id:uid(),cat:r.cat,title:r.title,img:f.img||'',genres:(f.g||[]).slice(0,5),status:r.status,base:rt?r.base:0,mod:rt?r.mod:'',review:r.review||'',added:t+k})});
 save();closeM();alert(`Aggiunte ${ok.length} schede.`+(skip?` ${skip} non aggiunte (già presenti o senza voto).`:''));
}

/* ---------- Novità e uscite (campanella) ---------- */
const isTr=i=>i.watch||/corso/i.test(SI(i.status).name);
const tracked=()=>S.items.filter(i=>isTr(i));
const MES=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const fmtD=d=>`${d.getDate()} ${MES[d.getMonth()]} ${d.getFullYear()}`;
const dayDiff=d=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(new Date().setHours(0,0,0,0)))/864e5);
const when=n=>{if(!n||!n.d)return'';const k=dayDiff(new Date(n.d));return k==0?'oggi':k==1?'domani':k>1?`tra ${k} giorni`:'già uscito'};
function ping(t,b){
 if(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.notify){window.webkit.messageHandlers.notify.postMessage({t,b});return}
 if(CAP&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications){try{Capacitor.Plugins.LocalNotifications.schedule({notifications:[{id:Math.floor(Math.random()*2e9),title:t,body:b}]})}catch(e){}return}
 try{if('Notification' in window&&Notification.permission=='granted')new Notification(t,{body:b})}catch(e){}
}
const JK='https://api.jikan.moe/v4/anime/';
async function chkAnime(i){
 if(!i.mal){const d=await J(`https://api.jikan.moe/v4/anime?q=${enc(i.title)}&limit=3&sfw=true`),k=d.data.find(x=>[nz(x.title),nz(x.title_english||'')].includes(nz(i.title)))||d.data[0];if(!k)return{txt:'Non trovato su MyAnimeList'};i.mal=k.mal_id;save()}
 let id=i.mal,a=(await J(JK+id)).data;
 for(let k=0;k<5;k++){
  if(a.status!='Finished Airing'){
   const f=(a.aired&&a.aired.prop&&a.aired.prop.from)||{},t=a.title_english||a.title,d=f.year&&f.month&&f.day?new Date(f.year,f.month-1,f.day):null;
   if(a.status=='Currently Airing')return{t,d:null,txt:`In onda: ${t}${a.broadcast&&a.broadcast.string?' · '+a.broadcast.string:''}`};
   return{t,d,txt:`Prossima stagione: ${t} · `+(d?'esce il '+fmtD(d):(a.season&&a.year?`prevista ${a.season} ${a.year}`:'data non ancora annunciata'))};
  }
  await sleep(450);const rel=(await J(JK+id+'/relations')).data,sq=rel.find(x=>x.relation=='Sequel'),e=sq&&sq.entry.find(x=>x.type=='anime');
  if(!e)return{txt:'Nessuna nuova stagione annunciata'};
  id=e.mal_id;await sleep(450);a=(await J(JK+id)).data;
 }
 return{txt:'Nessuna nuova stagione annunciata'};
}
async function chkTv(i){
 if(!i.tvm){const d=await J(`https://api.tvmaze.com/singlesearch/shows?q=${enc(i.title)}`);i.tvm=d.id;save()}
 const s=await J(`https://api.tvmaze.com/shows/${i.tvm}?embed=nextepisode`),e=s._embedded&&s._embedded.nextepisode;
 if(e){const d=new Date(e.airdate+'T12:00:00');return{d,t:s.name,txt:`Prossimo episodio: S${e.season}E${e.number}${e.name?' “'+e.name+'”':''} · ${fmtD(d)}`}}
 return{txt:s.status=='Ended'?'Serie conclusa':'Nessun nuovo episodio annunciato'};
}
function alertNews(i,n){
 if(!n.d)return;const k=dayDiff(new Date(n.d)),st=k==0?'oggi':k>0&&k<=7?'7':k<0&&k>=-2?'uscito':'';
 if(!st)return;const key=`${i.id}|${n.d}|${st}`;if(S.sent[key])return;S.sent[key]=1;save();
 ping(i.title,k==0?`Esce oggi: ${n.t}`:k>0?`Esce tra ${k} giorni (${fmtD(new Date(n.d))}): ${n.t}`:`È uscito: ${n.t}`);
}
function badge(){const k=tracked().filter(i=>{const n=S.news[i.id];if(!n||!n.d)return false;const d=dayDiff(new Date(n.d));return d<=14&&d>=-2}).length,b=$('#bn');b.hidden=!k;b.textContent=k}
let newsBusy=false;
async function checkNews(force){
 if(newsBusy)return;newsBusy=true;
 try{for(const i of tracked()){
  const o=S.news[i.id];if(!force&&o&&Date.now()-o.ts<432e5)continue;
  let x;try{x=i.cat=='Anime'?await chkAnime(i):i.cat=='Serie TV'?await chkTv(i):{txt:'Per questa categoria non posso controllare le uscite'}}catch(e){continue}
  S.news[i.id]={ts:Date.now(),txt:x.txt,t:x.t||'',d:x.d?x.d.getTime():0};save();alertNews(i,S.news[i.id]);badge();if($('#nw'))newsList();
  await sleep(500);
 }}finally{newsBusy=false;badge();if($('#nw'))newsList()}
}
function wat(id){const i=S.items.find(x=>x.id==id);if(!i)return;
 if(/corso/i.test(SI(i.status).name)&&!i.watch)return alert('Questa scheda è già seguita perché è “In corso”.');
 i.watch=!i.watch;save();render();badge();if(i.watch)checkNews(false)}
function newsList(){
 const L=tracked().sort((a,b)=>((S.news[a.id]||{}).d||9e15)-((S.news[b.id]||{}).d||9e15));
 $('#nw').innerHTML=L.length?L.map(i=>{const n=S.news[i.id];return`<div class="nw">${i.img?`<img src="${esc(i.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b>${esc(i.title)}</b><div class="note">${n?esc(n.txt)+(n.d?' · <b>'+when(n)+'</b>':''):(newsBusy?'Controllo in corso…':'Ancora da controllare')}</div></div></div>`}).join(''):'<p class="note">Nessuna scheda seguita. Metti un anime o una serie “In corso”, oppure tocca 🔕 su una scheda per seguirla.</p>';
}
function openNews(){
 md.innerHTML=`<h2>🔔 Novità e uscite</h2><p class="note">Controllo le nuove stagioni e gli episodi di anime e serie TV “In corso” o segnati con 🔔. Ti avviso 7 giorni prima e il giorno dell’uscita, mentre l’app è aperta.</p>
 <div class="btns"><button class="pri" onclick="checkNews(true)">🔄 Controlla ora</button>${CAP?'<button onclick="Capacitor.Plugins.LocalNotifications.requestPermissions().then(r=>alert(r.display==\'granted\'?\'Notifiche attive.\':\'Notifiche non consentite.\'))">🔔 Attiva notifiche</button>':''}${MAC||CAP||!('Notification' in window)?'':'<button onclick="Notification.requestPermission().then(p=>alert(p==\'granted\'?\'Notifiche attive.\':\'Notifiche non consentite dal browser.\'))">🔔 Attiva notifiche</button>'}</div>
 <div id="nw"></div><div class="ft"><button onclick="closeM()">Chiudi</button></div>`;
 newsList();openM();checkNews(false);
}

/* ---------- Suggerimenti ---------- */
const GEN=['Azione','Avventura','Commedia','Drammatico','Fantasy','Fantascienza','Horror','Thriller','Romantico','Mistero','Slice of Life','Sport','Soprannaturale','Scolastico','Isekai','Psicologico','Harem','Mecha','Musica','Storico','Arti marziali','Superpoteri'];
const ENG={Azione:'Action',Avventura:'Adventure',Commedia:'Comedy',Drammatico:'Drama',Fantasy:'Fantasy',Fantascienza:'Sci-Fi',Horror:'Horror',Thriller:'Suspense',Romantico:'Romance',Mistero:'Mystery','Slice of Life':'Slice of Life',Sport:'Sports',Soprannaturale:'Supernatural',Scolastico:'School',Isekai:'Isekai',Psicologico:'Psychological',Harem:'Harem',Mecha:'Mecha',Musica:'Music',Storico:'Historical','Arti marziali':'Martial Arts',Superpoteri:'Super Power'};
const SUBJ={Fantascienza:'science_fiction',Romantico:'romance',Mistero:'mystery',Azione:'action',Avventura:'adventure',Fantasy:'fantasy',Horror:'horror',Thriller:'thriller',Storico:'historical_fiction',Commedia:'humor'};
let SG={gen:[],list:[]};
async function gcall(prompt){
 if(!S.gkey)throw new Error('serve la chiave Gemini: menu ⚙️ → Ricerca intelligente');
 let last='';
 for(const m of ['gemini-flash-lite-latest','gemini-flash-latest']){
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);
  try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':S.gkey},signal:c.signal,body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
   if(!r.ok){last='Gemini errore '+r.status;if(r.status==400||r.status==403)break;continue}
   return JSON.parse((await r.json()).candidates[0].content.parts[0].text.replace(/```json|```/g,'').trim());
  }catch(e){last=e.name=='AbortError'?'Gemini non ha risposto':String(e.message||e)}finally{clearTimeout(tm)}
 }
 throw new Error(last);
}
const TVG={Azione:'Action',Avventura:'Adventure',Commedia:'Comedy',Drammatico:'Drama',Fantasy:'Fantasy',Fantascienza:'Science-Fiction',Horror:'Horror',Thriller:'Thriller',Romantico:'Romance',Mistero:'Mystery',Crimine:'Crime',Storico:'History',Musica:'Music'};
const ALG={azione:'Action',avventura:'Adventure',commedia:'Comedy',drammatico:'Drama',ecchi:'Ecchi',fantasy:'Fantasy',fantasia:'Fantasy',fantastastico:'Fantasy','dark fantasy':'Fantasy',horror:'Horror',mecha:'Mecha',musica:'Music',mistero:'Mystery',psicologico:'Psychological',romantico:'Romance',sentimentale:'Romance',fantascienza:'Sci-Fi','slice of life':'Slice of Life',sport:'Sports',sportivo:'Sports',soprannaturale:'Supernatural',thriller:'Thriller'};
const ALT={scolastico:'School','high school':'School','school life':'School',isekai:'Isekai',harem:'Harem','arti marziali':'Martial Arts',vampiri:'Vampire',superpoteri:'Super Power','super power':'Super Power',storico:'Historical',shonen:'Shounen',supereroi:'Superhero',magia:'Magic',ninja:'Ninja',zombie:'Zombie'};
async function sugAni(gen){
 const k=gen.map(x=>x.toLowerCase()),g=[...new Set(k.map(x=>ALG[x]).filter(Boolean))],t=[...new Set(k.map(x=>ALT[x]).filter(Boolean))],want=[...g,...t];
 const run=async f=>(await JP('https://graphql.anilist.co',{query:`query{Page(page:${1+Math.floor(Math.random()*3)},perPage:30){media(type:ANIME,isAdult:false,sort:SCORE_DESC,averageScore_greater:72${f}){title{romaji english}coverImage{large}genres tags{name rank}averageScore}}}`},20000)).data.Page.media;
 const parts=[];if(g.length)parts.push(`,genre_in:${JSON.stringify(g)}`);if(t.length)parts.push(`,tag_in:${JSON.stringify(t)}`);if(!parts.length)parts.push('');
 const map=new Map();
 for(const f of parts)(await run(f)).forEach(m=>{const nm=m.title.english||m.title.romaji,tg=m.tags.filter(x=>x.rank>=40).map(x=>x.name),all=[...m.genres,...tg];map.set(nm,{t:nm,img:m.coverImage.large,g:all.map(tr).slice(0,6),sc:m.averageScore?(m.averageScore/10).toFixed(1):'',hit:all.filter(x=>want.includes(x)).length})});
 return[...map.values()];
}
async function sugJikan(gen){
 const gl=await J('https://api.jikan.moe/v4/genres/anime',20000),sel=gen.map(g=>({n:ENG[g],id:(gl.data.find(x=>x.name==ENG[g])||{}).mal_id})).filter(x=>x.id);
 const names=sel.map(x=>x.n),pick=sel.sort(()=>Math.random()-.5).slice(0,4),map=new Map();
 for(const x of(pick.length?pick:[{id:0}])){
  await sleep(450);
  const d=await J(`https://api.jikan.moe/v4/anime?order_by=score&sort=desc&min_score=7.2&limit=25&sfw=true${x.id?'&genres='+x.id:''}&page=${1+Math.floor(Math.random()*2)}`,25000);
  d.data.forEach(a=>map.set(a.mal_id,{t:a.title_english||a.title,img:a.images.jpg.large_image_url,g:[...a.genres,...a.themes].map(y=>tr(y.name)),sc:a.score,hit:[...a.genres,...a.themes].filter(y=>names.includes(y.name)).length}));
 }
 return[...map.values()];
}
async function sugFetch(cat,gen){
 if(cat=='Anime'){try{return await sugAni(gen)}catch(e){return await sugJikan(gen)}}
 if(cat=='Serie TV'){
  const want=gen.map(g=>TVG[g]).filter(Boolean),out=[];
  for(let k=0;k<3;k++){const d=await J(`https://api.tvmaze.com/shows?page=${Math.floor(Math.random()*120)}`);
   d.forEach(x=>{const hit=want.length?x.genres.filter(y=>want.includes(y)).length:1;if(hit&&x.image&&x.rating&&x.rating.average>=7.6)out.push({t:x.name,img:x.image.medium,g:x.genres.map(tr),sc:x.rating.average,hit})});await sleep(300)}
  return out;
 }
 if(cat=='Libri'){
  const map=new Map(),ss=[...new Set(gen.map(g=>SUBJ[g]).filter(Boolean))].slice(0,4);
  for(const sj of(ss.length?ss:['fiction'])){
   const d=await J(`https://openlibrary.org/search.json?subject=${sj}&sort=rating&limit=40&page=${1+Math.floor(Math.random()*3)}&fields=title,cover_i,ratings_average`);
   d.docs.filter(x=>x.cover_i).forEach(x=>{const e=map.get(x.title)||{t:x.title,img:`https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`,g:gen.slice(0,3),sc:x.ratings_average?x.ratings_average.toFixed(1):'',hit:0};e.hit++;map.set(x.title,e)});
  }
  return[...map.values()];
 }
 const have=S.items.filter(x=>x.cat==cat).map(x=>x.title).slice(0,60).join('; ');
 const arr=await gcall(`Suggerisci 10 titoli di "${cat}" molto apprezzati${gen.length?' dei generi: '+gen.join(', '):''}. L'utente ha già: ${have||'nulla'}. Non ripetere quelli. Rispondi SOLO con JSON: [{"title":"titolo"}]`),out=[];
 for(const x of(Array.isArray(arr)?arr:[]).slice(0,8)){const f=await best(String(x.title),cat);out.push({t:(f.state=='ok'&&f.t)||String(x.title),img:f.img||'',g:f.g||[],sc:'',hit:1});await sleep(250)}
 return out;
}
function openSug(){
 md.classList.add('wide');SG={gen:[],list:[]};
 md.innerHTML=`<h2>🎲 Cosa guardo adesso?</h2><p class="note">Scegli la categoria e quanti generi vuoi: ti propongo titoli apprezzati che non hai ancora in lista, dando la precedenza a quelli che uniscono più generi. Anime (MyAnimeList), serie TV (TVMaze) e libri (OpenLibrary) funzionano subito; film e videogiochi usano la chiave ✨ Gemini.</p>
 <label for="sc">Categoria</label><select id="sc" onchange="SG.gen=[];sgn()">${S.cats.map(c=>`<option ${c==(view.cat=='Tutti'?'Anime':view.cat)?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <label>Generi</label><div id="sgn" class="chips" style="flex-wrap:wrap"></div>
 <div class="btns"><button class="pri" onclick="sugRun()">✨ Suggeriscimi</button></div><div id="sr"></div><div class="ft"><button onclick="closeM()">Chiudi</button></div>`;
 sgn();openM();
}
function sgn(){const all=[...new Set([...GEN,...S.items.flatMap(x=>x.genres)])].filter(g=>g.length<20).slice(0,40);$('#sgn').innerHTML=all.map(g=>`<button class="chip ${SG.gen.includes(g)?'on':''}" data-g="${esc(g)}" onclick="togG(this.dataset.g)">${esc(g)}</button>`).join('')}
function togG(g){SG.gen=SG.gen.includes(g)?SG.gen.filter(x=>x!=g):[...SG.gen,g];sgn()}
async function sugRun(){
 const cat=$('#sc').value,box=$('#sr');box.innerHTML='<p class="note">Cerco…</p>';
 let L;try{L=await sugFetch(cat,SG.gen)}catch(e){box.innerHTML=`<p class="note">Non riesco a trovare suggerimenti: ${esc(String(e.message||e))}.</p>`;return}
 const own=new Set(S.items.map(x=>nz(x.title)));
 SG.note=cat=='Anime'&&SG.gen.length?(()=>{const ok=SG.gen.filter(x=>ALG[x.toLowerCase()]||ALT[x.toLowerCase()]),no=SG.gen.filter(x=>!ok.includes(x));return(ok.length?'Generi usati: '+ok.join(', ')+'.':'Nessun genere riconosciuto: ti mostro anime molto apprezzati in generale.')+(no.length?' Non riconosciuti: '+no.join(', ')+'.':'')})():'';
 SG.list=L.filter(x=>x.t&&!own.has(nz(x.t))).map(x=>({x,r:Math.random()})).sort((a,b)=>(b.x.hit||0)-(a.x.hit||0)||a.r-b.r).slice(0,14).map(o=>o.x).sort(()=>Math.random()-.5).slice(0,6);sugShow();
}
function sugShow(){
 $('#sr').innerHTML=SG.list.length?`<div class="sgr">${SG.list.map((x,i)=>`<div>${x.img?`<img src="${esc(x.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<b>${esc(x.t)}</b><span class="note">${esc(x.g.slice(0,3).join(', '))}${x.sc?' · ★ '+x.sc:''}</span><button onclick="sugAdd(${i})" ${x.added?'disabled':''}>${x.added?'✓ Aggiunto':'+ Da iniziare'}</button></div>`).join('')}</div>${SG.note?`<p class="note">${esc(SG.note)}</p>`:''}<div class="btns"><button onclick="sugRun()">🔄 Altri suggerimenti</button></div>`:'<p class="note">Nessun suggerimento nuovo con questi generi. Prova a cambiarli.</p>';
}
function sugAdd(i){
 const x=SG.list[i],st=(S.stats.find(y=>y.id=='todo')||S.stats.find(y=>!y.rate)||S.stats[0]).id;
 S.items.push({id:uid(),cat:$('#sc').value,title:x.t,img:x.img||'',genres:x.g.slice(0,5),status:st,base:SI(st).rate?7:0,mod:'',review:'',added:Date.now()});
 x.added=true;save();render();sugShow();
}
$('#bl').onclick=openNews;$('#sg').onclick=openSug;
$('#mn').onclick=()=>{$('#menu').hidden=!$('#menu').hidden};
$('#menu').onclick=e=>{if(e.target.closest('button'))$('#menu').hidden=true};

/* ---------- Foto: leggere liste, riconoscere copertine, scartare quelle sbagliate ---------- */
function readImg(file,max,q){return new Promise((ok,ko)=>{const fr=new FileReader();fr.onerror=ko;fr.onload=()=>{const im=new Image();im.onerror=()=>ko(new Error('immagine non leggibile'));im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q||.8);ok({url:u,part:{inlineData:{mimeType:'image/jpeg',data:u.split(',')[1]}}})};im.src=fr.result};fr.readAsDataURL(file)})}
const needKey=()=>alert('Per leggere le foto serve la chiave Gemini gratuita (menu ⚙️ → Ricerca intelligente).');
async function bulkPhotos(files){
 if(!files.length)return;if(!S.gkey)return needKey();
 const L=files.slice(0,24),o=$('#bo'),t=$('#bt'),out=[];
 try{
  for(let k=0;k<L.length;k+=6){
   o.innerHTML=`<p class="note">Leggo le foto… ${Math.min(k+6,L.length)} di ${L.length}</p>`;
   const ps=await Promise.all(L.slice(k,k+6).map(f=>readImg(f,1280,.8)));
   out.push(await gtext([{text:`Le immagini possono essere liste scritte a mano o schermate di titoli con voti, oppure copertine/locandine di singoli titoli. Estrai i titoli e, se visibili, i voti. Scrivi un elenco nel formato: "Categoria. Titolo voto, Titolo voto, ..." usando le categorie ${S.cats.join(', ')} quando le capisci. Se per un titolo non vedi un voto non inventarlo. Se un'immagine è solo una copertina, scrivi solo il titolo. Rispondi solo con il testo.`},...ps.map(p=>p.part)]));
  }
  t.value=(t.value?t.value+'\n':'')+out.join('\n');o.innerHTML='<p class="note">Foto lette. Controlla il testo qui sopra e premi Analizza.</p>';
 }catch(e){o.innerHTML=`<p class="note">Non sono riuscito a leggere le foto: ${esc(String(e.message||e))}.</p>`}
}
let BI=-1;
async function rowPhoto(f){
 const r=B.rows[BI];if(!f||!r)return;
 try{
  const [full,small]=await Promise.all([readImg(f,900,.8),readImg(f,360,.72)]);
  if(S.gkey&&r.state!='ok'){try{
   const x=await gtext([{text:`Questa immagine mostra la copertina o la locandina di un titolo della categoria "${r.cat}". Rispondi solo con il titolo ufficiale.`},full.part]),tt=x.replace(/["“”\n]/g,' ').trim();
   if(tt&&tt.length<120){r.title=tt;r.orig=tt;await resolve(r)}
  }catch(e){}}
  r.f={...(r.f||{}),g:(r.f&&r.f.g)||[],img:small.url};if(!r.state)r.state='none';
  bulkRender();
 }catch(e){alert('Non riesco a leggere questa foto.')}
}
function nextAlt(i){
 const r=B.rows[i];
 if(!r.alts||r.alts.length<2)return alert('Non ho altre alternative per questo titolo: correggi il titolo oppure usa una tua foto (📷).');
 r.ai=((r.ai||0)+1)%r.alts.length;const a=r.alts[r.ai];
 r.title=a.t||r.title;r.f={...r.f,t:a.t,img:a.img,g:a.g.length?a.g.slice(0,5):(r.f.g||[])};r.state='ok';
 r.dup=S.items.some(x=>x.cat==r.cat&&[nz(r.title),nz(r.orig)].includes(nz(x.title)));
 bulkRender();
}
async function idPhoto(f){
 if(!f)return;if(!S.gkey)return needKey();
 const box=$('#res');box.innerHTML='<p class="note">Guardo la foto…</p>';
 try{
  const p=await readImg(f,900,.8),x=await gtext([{text:`Questa immagine mostra la copertina, la locandina o una schermata di un titolo della categoria "${F.cat}". Rispondi solo con il titolo ufficiale.`},p.part]),tt=x.replace(/["“”\n]/g,' ').trim();
  if(!tt)throw new Error('non l’ho riconosciuto');
  $('#ft').value=tt;F.title=tt;upd();srch();
 }catch(e){box.innerHTML=`<p class="note">Non sono riuscito a riconoscerlo (${esc(String(e.message||e))}).</p>`}
}

/* ---------- Progresso: ogni categoria ha il suo ---------- */
const PG={'Anime':[['','Nessuno'],['e:episodi','Episodi'],['s','Per stagioni']],
 'Serie TV':[['','Nessuno'],['e:episodi','Episodi'],['s','Per stagioni']],
 'Film':[],
 'Libri':[['','Nessuno'],['e:pagine','Pagine'],['e:capitoli','Capitoli']],
 'Videogiochi':[['','Nessuno'],['p','Completamento %'],['h','Ore giocate']]};
const pgModes=c=>PG[c]||[['','Nessuno'],['p','Completamento %']];
const isTV=c=>c=='Anime'||c=='Serie TV';
const UW={episodi:['visti','episodi'],capitoli:['letti','capitoli'],pagine:['lette','pagine']};
const fmtH=h=>(Math.round(h*10)/10).toString().replace('.',',');
function cleanProg(p){ // controlla i dati di progresso letti da un backup
 if(!p||typeof p!='object')return undefined;
 const n=(v,max)=>{v=+v;return Number.isFinite(v)?Math.max(0,Math.min(max||1e6,v)):0};
 if(p.m=='e')return{m:'e',u:['episodi','capitoli','pagine'].includes(p.u)?p.u:undefined,c:n(p.c),t:n(p.t)};
 if(p.m=='s')return{m:'s',s:(Array.isArray(p.s)?p.s:[]).slice(0,60).map(x=>({c:n(x&&x.c),t:n(x&&x.t)}))};
 if(p.m=='p')return{m:'p',c:n(p.c,100)};
 if(p.m=='h')return{m:'h',c:n(p.c,100000)};
 return undefined;
}
function fixProg(i){ // adatta il progresso alla categoria (anche per le schede salvate con le versioni precedenti)
 const p=i.prog;if(!p)return;const cat=i.cat,tv=isTV(cat);
 if(cat=='Film'){delete i.prog;return}
 if(p.m=='e'){
  if(tv){p.u='episodi';return}
  if(cat=='Libri'){if(p.u!='pagine')p.u='capitoli';return}
  i.prog={m:'p',c:p.t>0?Math.min(100,Math.round((p.c||0)/p.t*100)):0};return;
 }
 if(p.m=='s'){
  if(tv)return;
  const L=(p.s||[]).filter(x=>x.t>0),c=L.reduce((a,x)=>a+Math.min(x.c||0,x.t),0),t=L.reduce((a,x)=>a+x.t,0);
  if(t>0&&cat!='Libri')i.prog={m:'p',c:Math.round(c/t*100)};else delete i.prog;return;
 }
 if(p.m=='h'){if(cat!='Videogiochi')delete i.prog;return}
 if(p.m=='p'){if(tv||cat=='Libri')delete i.prog;return}
 delete i.prog;
}
const unitOf=i=>{const p=i.prog;return(p&&p.u)||(i.cat=='Libri'?'capitoli':'episodi')};
function pg(i){
 const p=i.prog;if(!p)return null;
 if(p.m=='p'){const c=Math.max(0,Math.min(100,Math.round(+p.c||0)));return{c,t:100,pct:c,txt:c+'% completato'}}
 if(p.m=='h'){const c=Math.max(0,+p.c||0);return c>0?{c,t:0,pct:null,txt:fmtH(c)+(c==1?' ora giocata':' ore giocate')}:null}
 if(p.m=='s'){
  const L=(p.s||[]).filter(x=>x.t>0);if(!L.length)return null;
  const c=L.reduce((a,x)=>a+Math.min(x.c||0,x.t),0),t=L.reduce((a,x)=>a+x.t,0);
  let k=L.findIndex(x=>(x.c||0)<x.t);const fin=k<0;if(fin)k=L.length-1;const q=L[k];
  return{c,t,pct:c/t*100,txt:fin?`Tutte le ${L.length} stagioni viste · ${t} episodi`:`Stagione ${k+1} di ${L.length} · ep ${q.c||0}/${q.t} · totale ${c}/${t}`};
 }
 if(!(p.t>0))return null;const c=Math.min(p.c||0,p.t);
 return{c,t:p.t,pct:c/p.t*100,txt:`${c}/${p.t} ${unitOf(i)}`};
}
const canInc=i=>{const p=i.prog,g=pg(i);return !!(g&&p&&g.t>0&&g.c<g.t&&(p.m=='s'||(p.m=='e'&&p.u!='pagine')))};
const incLbl=i=>'Segna '+(i.prog&&i.prog.u=='capitoli'?'un capitolo':'un episodio')+' in più';
const pgBox=i=>{const g=pg(i);if(!g)return'';return(g.pct==null?'':`<div class="pgb"><i style="width:${g.pct}%"></i></div>`)+`<div class="pgt">${esc(g.txt)}</div>`};
const pgHtml=pgBox;
function inc(id){
 const i=S.items.find(x=>x.id==id);if(!i||!canInc(i))return;const p=i.prog;
 if(p.m=='e')p.c=(p.c||0)+1;
 else{const q=(p.s||[]).find(x=>x.t>0&&(x.c||0)<x.t);if(!q)return;q.c=(q.c||0)+1}
 if(i.status=='todo'&&S.stats.some(x=>x.id=='doing')){i.status='doing';i.base=0}
 const g=pg(i);save();render();
 if(g&&g.c>=g.t){const fin=S.stats.find(x=>x.id=='done')||S.stats.find(x=>x.rate);
  if(fin&&i.status!=fin.id&&confirm(`Hai finito “${i.title}”! Lo sposto in “${sname(fin,i.cat)}” così puoi dargli un voto?`)){i.status=fin.id;save();render()}}
}
function pgForm(){
 fixProg(F);
 const modes=pgModes(F.cat),p=F.prog,vis=modes.length>0;
 ['pl','pm','pf'].forEach(id=>{const e=document.getElementById(id);if(e)e.hidden=!vis});
 if(!vis){$('#pm').innerHTML='';$('#pf').innerHTML='';return}
 const key=!p?'':p.m=='e'?'e:'+p.u:p.m;
 $('#pm').innerHTML=modes.map(x=>`<button class="${key==x[0]?'on':''}" onclick="pgMode('${x[0]}')">${x[1]}</button>`).join('');
 const num=(v,ph,fn,st)=>`<input type="number" min="0" ${st||''} inputmode="${st?'decimal':'numeric'}" value="${v||''}" placeholder="${ph}" aria-label="${ph}" onchange="${fn}">`;
 let h='';
 if(p&&p.m=='e'){const w=UW[p.u]||UW.episodi;
  h=`<div class="row" style="margin-top:8px">${num(p.c,w[0],'F.prog.c=Math.max(0,+this.value||0);upd();pgForm()')}<span style="align-self:center">su</span>${num(p.t,'totale '+w[1],'F.prog.t=Math.max(0,+this.value||0);upd();pgForm()')}</div>${pgBox(F)}`;
 }else if(p&&p.m=='s'){
  h=`${p.s.map((x,k)=>`<div class="row" style="margin-top:8px"><span style="align-self:center;min-width:96px">Stagione ${k+1}</span>${num(x.c,'visti',`F.prog.s[${k}].c=Math.max(0,+this.value||0);upd();pgForm()`)}<span style="align-self:center">su</span>${num(x.t,'episodi',`F.prog.s[${k}].t=Math.max(0,+this.value||0);upd();pgForm()`)}<button onclick="F.prog.s.splice(${k},1);upd();pgForm()" aria-label="Togli la stagione">✕</button></div>`).join('')}
   <div class="btns"><button onclick="F.prog.s.push({c:0,t:(F.prog.s.slice(-1)[0]||{}).t||0});upd();pgForm()">+ Stagione</button></div>
   <div class="row" style="margin-top:8px"><input id="pn" type="number" min="1" max="40" inputmode="numeric" placeholder="n. stagioni"><input id="pe" type="number" min="1" inputmode="numeric" placeholder="episodi per stagione"><button onclick="pgGen()">Crea</button></div>${pgBox(F)}`;
 }else if(p&&p.m=='p'){
  h=`<div class="row" style="margin-top:8px">${num(p.c,'completamento','F.prog.c=Math.max(0,Math.min(100,Math.round(+this.value||0)));upd();pgForm()')}<span style="align-self:center">%</span></div>${pgBox(F)}`;
 }else if(p&&p.m=='h'){
  h=`<div class="row" style="margin-top:8px">${num(p.c,'ore giocate','F.prog.c=Math.max(0,Math.round((+this.value||0)*10)/10);upd();pgForm()','step="0.5"')}<span style="align-self:center">ore</span></div>${pgBox(F)}`;
 }
 $('#pf').innerHTML=h;
}
function pgMode(k){
 const p=F.prog,[m,u]=String(k).split(':');
 if(!m)F.prog=null;
 else if(m=='e')F.prog=p&&p.m=='e'&&p.u==u?p:{m:'e',u,c:0,t:0};
 else if(m=='s')F.prog=p&&p.m=='s'?p:{m:'s',s:[p&&p.m=='e'&&p.t>0?{c:p.c||0,t:p.t}:{c:0,t:0}]};
 else if(m=='p')F.prog=p&&p.m=='p'?p:{m:'p',c:0};
 else if(m=='h')F.prog=p&&p.m=='h'?p:{m:'h',c:0};
 upd();pgForm();
}
function pgGen(){
 const n=Math.min(40,+$('#pn').value||0),e=+$('#pe').value||0;
 if(!(n>0&&e>0))return alert('Scrivi quante stagioni e quanti episodi ha ciascuna.');
 for(let k=0;k<n;k++)F.prog.s.push({c:0,t:e});
 F.prog.s=F.prog.s.filter(x=>x.t>0||x.c>0);
 upd();pgForm();
}

/* ---------- Cosa guardo stasera ---------- */
let TN={cat:'Tutti',last:null,busy:false};
const waitList=cat=>S.items.filter(i=>(i.status=='todo'||/iniziare/i.test(SI(i.status).name))&&(cat=='Tutti'||i.cat==cat));
function openTn(){
 TN={cat:S.cats.includes(view.cat)?view.cat:'Tutti',last:null,busy:false};
 md.innerHTML=`<h2 id="tnh">${tnLabel(TN.cat)}</h2><label for="tc">Da quale categoria?</label>
 <select id="tc" onchange="TN.cat=this.value;TN.last=null;$('#tnh').textContent=tnLabel(this.value);tnPick()"><option ${TN.cat=='Tutti'?'selected':''}>Tutti</option>${S.cats.map(c=>`<option ${c==TN.cat?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <div id="tr" style="margin-top:12px"></div><div class="ft"><button onclick="closeM()">Chiudi</button></div>`;
 openM();tnPick();
}
async function tnPick(){
 if(TN.busy)return;const L=waitList(TN.cat),box=$('#tr'),tn0=sname(SI('todo'),TN.cat);
 if(!L.length){box.innerHTML=`<p class="note">${S.items.some(i=>i.status=='todo')?'Nessun titolo “${esc(tn0)}” in questa categoria.':'La lista “${esc(tn0)}” è vuota: aggiungi qualcosa con 🎲 o con + Aggiungi Scheda.'}</p>`;return}
 TN.busy=true;
 for(let k=0;k<8;k++){box.innerHTML=`<div class="big" style="text-align:center;opacity:.6">${esc(L[Math.floor(Math.random()*L.length)].title)}</div>`;await sleep(90+k*25)}
 let c=L[Math.floor(Math.random()*L.length)];
 if(L.length>1)while(c.id==TN.last)c=L[Math.floor(Math.random()*L.length)];
 TN.last=c.id;TN.busy=false;
 if(!$('#tr'))return;
 $('#tr').innerHTML=`<div class="tnc" style="border-top:3px solid ${cc(c.cat)}">${c.img?`<img src="${esc(c.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b style="font-size:20px">${esc(c.title)}</b><div class="note">${ic(c.cat)} ${esc(c.cat)}${c.genres.length?' · '+esc(c.genres.slice(0,4).join(', ')):''}</div>${c.review?`<p class="note">${esc(c.review)}</p>`:''}${pgBox(c)}</div></div>
 <div class="btns"><button class="pri" onclick="tnStart('${c.id}')">▶ Lo inizio adesso</button><button onclick="tnPick()">🔄 Un altro</button></div>`;
}
function tnStart(id){
 const i=S.items.find(x=>x.id==id),d=S.stats.find(x=>x.id=='doing')||S.stats.find(x=>/corso/i.test(x.name));
 if(!i)return;if(!d)return alert('Non c’è uno stato “In corso”: puoi crearlo da ⚙️ → Categorie e stati.');
 i.status=d.id;if(d.rate)i.base=0;save();closeM();
}
$('#tn').onclick=openTn;

/* ---------- Backup ---------- */
$('#ex').onclick=async()=>{
 const data=JSON.stringify({app:'Rateall',version:2,items:S.items,cats:S.cats,stats:S.stats},null,1),fn='rateall-backup-'+new Date().toISOString().slice(0,10)+'.json';
 if(CAP&&Capacitor.Plugins&&Capacitor.Plugins.Filesystem&&Capacitor.Plugins.Share){
  try{await Capacitor.Plugins.Filesystem.writeFile({path:fn,data,directory:'CACHE',encoding:'utf8'});const u=await Capacitor.Plugins.Filesystem.getUri({path:fn,directory:'CACHE'});await Capacitor.Plugins.Share.share({title:'Backup Rateall',files:[u.uri]})}catch(e){if(!/cancel/i.test(String(e&&e.message||e)))alert('Non riesco a creare il backup.')}
  return}
 {
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'Rateall',version:2,items:S.items,cats:S.cats,stats:S.stats},null,1)],{type:'application/json'}));
 a.download='rateall-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }
};
$('#im').onclick=()=>$('#imf').click();
$('#imf').onchange=e=>{
 const f=e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{
  const d=JSON.parse(r.result);
  if(Array.isArray(d.cats))d.cats.forEach(c=>{if(okName(c)&&!S.cats.includes(c))S.cats.push(c)});
  if(Array.isArray(d.stats))d.stats.forEach(x=>{if(x&&typeof x.id=='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x.id)&&okName(String(x.name))&&!S.stats.some(y=>y.id==x.id))S.stats.push({id:String(x.id),name:String(x.name),rate:!!x.rate})});
  const its=(Array.isArray(d)?d:d.items).filter(i=>i&&i.title&&okName(i.cat)).map(i=>({id:(typeof i.id=='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(i.id))?i.id:uid(),cat:i.cat,title:String(i.title).slice(0,300),img:(typeof i.img=='string'&&/^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(i.img))?i.img:'',genres:Array.isArray(i.genres)?i.genres.filter(g=>typeof g=='string').slice(0,12):[],status:S.stats.some(x=>x.id==i.status)?i.status:'done',base:Math.min(11,Math.max(0,Math.round(+i.base||0))),mod:i.mod in MOD?i.mod:'',review:typeof i.review=='string'?i.review:'',added:i.added||Date.now(),watch:!!i.watch,prog:cleanProg(i.prog)}));
  its.forEach(fixProg);
  if(!its.length)throw 0;
  its.forEach(i=>{if(!S.cats.includes(i.cat))S.cats.push(i.cat)});
  if(confirm(`Trovate ${its.length} schede.\nOK = sostituisci i dati attuali\nAnnulla = unisci a quelli attuali`))S.items=its;
  else{const ids=new Set(S.items.map(x=>x.id));S.items=[...its.filter(x=>!ids.has(x.id)),...S.items]}
  save();render();
 }catch(err){alert('File non valido: scegli un backup JSON esportato da Rateall.')}e.target.value=''};
 r.readAsText(f);
};
window.headlessCheck=async()=>{await sleep(800);await checkNews(false);while(newsBusy)await sleep(300);tracked().forEach(i=>{const n=S.news[i.id];if(n)alertNews(i,n)});await sleep(2000)};
S.items.forEach(fixProg);
render();badge();
if(!window.HEADLESS){setTimeout(()=>checkNews(false),4000);setInterval(()=>checkNews(false),6*36e5)}
