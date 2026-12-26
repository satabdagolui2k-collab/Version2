const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d};
const long=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const rs=v=>(v<0?'-₹':'₹')+Math.abs(v).toLocaleString('en-IN');
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const items=a=>a.map(t=>({id:uid(),t}));
const PUSH='Chest, shoulders, triceps: 3 sets of 10 to 12',PULL='Back and biceps: 3 sets of 10 to 12',LEG='Legs and core: 3 sets of 10 to 12';
function fresh(){return{v:2,
 aff:{m:'I wake up fresh at 7:30.\nI keep my promises to myself.\nI do one thing at a time, and I finish it.\nI am getting stronger and more confident.\nI am learning skills that grow my income.\nI am grateful for today.',
      n:'I am proud of what I did today.\nI let go of what I could not finish.\nTomorrow I get another chance.\nI am calm. I put my phone away and rest.\nI am grateful for the people I love.'},
 todo:{d:items(['Wake up at 7:30 AM','Read morning affirmation','Phone face down by 11:30 PM','Read night affirmation']),w:items(['Post 3 videos','Sunday review','45 minutes of skill, 4 days']),m:items(['Check savings and spending','Update goals','Plan one short trip'])},
 done:{},rem:[],vision:[],
 goals:[['Fit, lean and healthy',['Gym 3 days in a week','4 weeks of regular gym','6 months of regular gym']],['Content creator',['Choose a channel name','Create the Instagram account','Post Video 1','Post 12 videos']],['Royal Enfield Bullet 350',['Check the on-road price','Start a bike fund','Test ride','Bring it home']],['A supportive partner',['Join one new activity','Start one conversation a week']],['Grow my income',['Learn advanced Excel','Learn Power BI','Update CV','Get first freelance client']],['New skills',['Spoken English 10 minutes daily','Edit 5 videos','Cook 3 dishes','Learn 1 ukulele song']]].map(g=>({id:uid(),t:g[0],s:items(g[1])})),
 money:[],budget:{},fund:{t:'',saved:0},
 workout:[['Rest and weekly planning'],[PUSH],['20 minute walk'],[PULL],['20 minute walk'],[LEG],['Rest or light stretching']].map(a=>items(a)),
 meals:items(['Breakfast with protein','Lunch with protein','Evening snack','Curd','Dinner by 10:30 PM']),
 water:{},body:[],videos:[],name:'',reviews:{}}}
let D=fresh(),db,tab='Today',sub={Plan:'Tasks',More:'Affirmations'},month=iso(new Date()).slice(0,7),per='d';

function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open('version2',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const read=()=>new Promise((ok,no)=>{const r=db.transaction('s').objectStore('s').get('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function save(){if(!db)return;const t=db.transaction('s','readwrite');t.objectStore('s').put(D,'d');t.onabort=()=>alert('Could not save. Phone storage may be full.')}

function form(title,fields,done){const g=$('#dlg');
 g.innerHTML=`<form method="dialog"><h2>${title}</h2>${fields.map(f=>`<div class="m">${f.l}</div>`+(f.o?`<select name="${f.k}">${f.o.map(o=>`<option ${o===f.v?'selected':''}>${esc(o)}</option>`).join('')}</select>`:f.type==='area'?`<textarea name="${f.k}" rows="8">${esc(f.v)}</textarea>`:`<input name="${f.k}" type="${f.type||'text'}" value="${esc(f.v??'')}" ${f.type==='number'?'step="any" min="0"':''} ${f.type==='file'?'accept="image/*"':''} ${f.req?'required':''}>`)).join('')}<button value="ok">Save</button><button value="no" class="s" formnovalidate>Cancel</button></form>`;
 g.returnValue='';g.onclose=()=>{if(g.returnValue!=='ok')return;const o={};fields.forEach(f=>{const e=g.querySelector(`[name="${f.k}"]`);o[f.k]=f.type==='file'?e.files[0]:e.value.trim()});done(o)};g.showModal()}

/* actions */
let A=[];const act=f=>{A.push(f);return`data-a="${A.length-1}"`};
const chg=f=>{A.push(f);return`data-c="${A.length-1}"`};
const btn=(t,f,c='')=>`<button class="${c}" ${act(f)}>${t}</button>`;
const card=(t,b)=>`<div class="c">${t?`<h2>${t}</h2>`:''}${b}</div>`;
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const tabs=(list,cur,pick)=>`<div class="tabs">${list.map(x=>btn(x,()=>pick(x),x===cur?'on':'')).join('')}</div>`;
const empty=t=>`<div class="m">${t}</div>`;
const del=(arr,i)=>()=>{if(confirm('Delete this item?'))arr.splice(i,1)};
const addItem=(arr,label)=>()=>form('Add',[{k:'t',l:label,req:1}],o=>{arr.push({id:uid(),t:o.t});done()});
const editItem=it=>()=>form('Edit',[{k:'t',l:'Text',v:it.t,req:1}],o=>{it.t=o.t;done()});
const tools=(arr,i)=>btn('✎',editItem(arr[i]),'s')+btn('✕',del(arr,i),'s');
const done=()=>{save();draw()};

function pkey(p){if(p==='m')return 'm'+iso(new Date()).slice(0,7);if(p==='w'){const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return'w'+iso(d)}return iso(new Date())}
const isDone=(id,k)=>!!(D.done[k]||{})[id];
const checks=(arr,k,edit)=>arr.map((x,i)=>`<div class="row"><input type="checkbox" ${isDone(x.id,k)?'checked':''} ${chg(e=>{(D.done[k]=D.done[k]||{})[x.id]=e.checked})}><span class="g">${esc(x.t)}</span>${edit?tools(arr,i):''}</div>`).join('')||empty('Nothing here yet.');
function streak(){const ok=o=>{const k=iso(day(o));return D.todo.d.length&&D.todo.d.filter(x=>isDone(x.id,k)).length/D.todo.d.length>=.7};let o=ok(0)?0:-1,n=0;while(ok(o)){n++;o--}return n}

/* reminders */
function occ(r,now=new Date()){const s=new Date(r.date+'T'+r.time);if(s>now)return null;if(r.rep==='Once')return s;
 const d=new Date(now);d.setHours(s.getHours(),s.getMinutes(),0,0);
 if(r.rep==='Daily'){if(d>now)d.setDate(d.getDate()-1)}
 else if(r.rep==='Weekly'){d.setDate(d.getDate()-(d.getDay()-s.getDay()+7)%7);if(d>now)d.setDate(d.getDate()-7)}
 else{const at=(y,m)=>new Date(y,m,Math.min(s.getDate(),new Date(y,m+1,0).getDate()),s.getHours(),s.getMinutes());let x=at(now.getFullYear(),now.getMonth());if(x>now)x=at(now.getFullYear(),now.getMonth()-1);return x<s?s:x}
 return d<s?s:d}
const due=r=>{const o=occ(r);return o&&(r.ack||0)<o.getTime()};
const gcal=r=>{const f=d=>iso(d).replace(/-/g,'')+'T'+p2(d.getHours())+p2(d.getMinutes())+'00';const s=new Date(r.date+'T'+r.time),e=new Date(+s+15*6e4);
 return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(r.t)+'&dates='+f(s)+'/'+f(e)+'&ctz=Asia/Kolkata'+(r.rep==='Once'?'':'&recur=RRULE:FREQ='+r.rep.toUpperCase())};
function remForm(r){form(r?'Edit reminder':'New reminder',[{k:'t',l:'What should I remember?',v:r?.t,req:1},{k:'date',l:'Date',type:'date',v:r?.date||iso(new Date()),req:1},{k:'time',l:'Time',type:'time',v:r?.time||'09:00',req:1},{k:'rep',l:'Repeat',o:['Once','Daily','Weekly','Monthly'],v:r?.rep||'Once'}],o=>{if(r)Object.assign(r,o,{ack:0,told:0});else D.rem.push({id:uid(),...o});done()})}
async function tick(){let changed=false;for(const r of D.rem){const o=occ(r);if(!o||!due(r)||r.told===o.getTime())continue;
  if('Notification'in window&&Notification.permission==='granted'){try{const g=await navigator.serviceWorker.ready;await g.showNotification('Reminder',{body:r.t,icon:'icon-192.png',tag:r.id});r.told=o.getTime();changed=true}catch(e){}}}
 if(changed)save();if(!$('#dlg').open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))draw()}

function read_aff(k){const g=$('#dlg');g.innerHTML=`<form method="dialog"><h2>${k==='m'?'☀️ Morning':'🌙 Night'} affirmation</h2><p class="big">${esc(D.aff[k])}</p><button value="ok">I have read it</button><button value="no" class="s">Close</button></form>`;g.returnValue='';
 g.onclose=()=>{if(g.returnValue!=='ok')return;const t=(k==='m'?'read morning':'read night');const x=D.todo.d.find(x=>x.t.toLowerCase().includes(t));if(x)(D.done[pkey('d')]=D.done[pkey('d')]||{})[x.id]=true;done()};g.showModal()}

const V={
Today(){const k=pkey('d'),l=D.todo.d,n=l.filter(x=>isDone(x.id,k)).length,q=D.rem.filter(due);
 return`<h1>Version 2.0</h1><div class="m">${DAYS[new Date().getDay()]}, ${long(new Date())} · 🔥 ${streak()} day streak</div>`+
 card('Affirmations',btn('☀️ Morning',()=>read_aff('m'))+btn('🌙 Night',()=>read_aff('n')))+
 (q.length?card('🔔 Due now',q.map(r=>`<div class="row"><span class="g">${esc(r.t)}<br><span class="m">${long(occ(r))}, ${p2(occ(r).getHours())}:${p2(occ(r).getMinutes())}</span></span>${btn('Done',()=>{r.ack=Date.now()},'s')}</div>`).join('')):'')+
 card(`Today: ${n} of ${l.length}`,bar(l.length?n/l.length*100:0)+checks(l,k)+btn('+ Task',addItem(l,'Daily task'),'s'))+
 card('Workout today',checks(D.workout[new Date().getDay()],k))+
 (D.vision.length?card('My vision',`<div class="grid">${D.vision.slice(0,2).map(v=>`<figure>${v.img?`<img src="${v.img}" alt="">`:''}<figcaption>${esc(v.t)}</figcaption></figure>`).join('')}</div>`):'')},
Plan(){let h='<h1>My plan</h1>'+tabs(['Tasks','Reminders','Goals','Vision'],sub.Plan,x=>sub.Plan=x);
 if(sub.Plan==='Tasks'){const names={d:'Daily',w:'Weekly',m:'Monthly'};h+=tabs(Object.values(names),names[per],x=>per=Object.keys(names).find(k=>names[k]===x))+card(names[per]+' to-do list',checks(D.todo[per],pkey(per),1)+btn('+ Add task',addItem(D.todo[per],names[per]+' task')))}
 if(sub.Plan==='Reminders'){const p='Notification'in window?Notification.permission:'unsupported';
  h+=card('Phone alerts',`<div class="m">For an alert when this app is closed, tap <b>Calendar</b> on a reminder and save it in Google Calendar. In-app alerts work only while the app is open.</div>`+(p==='default'?btn('Allow in-app alerts',()=>{Notification.requestPermission().then(draw)}):empty('In-app alerts: '+(p==='granted'?'on':'off'))))+
  card('Reminders',D.rem.map((r,i)=>`<div class="row"><span class="g">${esc(r.t)}<br><span class="m">${long(new Date(r.date+'T'+r.time))}, ${r.time} · ${r.rep}</span></span><a class="s" target="_blank" rel="noopener" href="${gcal(r)}">Calendar</a>${btn('✎',()=>remForm(r),'s')}${btn('✕',del(D.rem,i),'s')}</div>`).join('')||empty('No reminders yet.'))+btn('+ Add reminder',()=>remForm())}
 if(sub.Plan==='Goals'){h+=D.goals.map((g,gi)=>{const n=g.s.filter(x=>isDone(x.id,'goal')).length;return card(esc(g.t),bar(g.s.length?n/g.s.length*100:0)+checks(g.s,'goal',1)+btn('+ Step',addItem(g.s,'New step'),'s')+' '+btn('Rename',editItem(g),'s')+' '+btn('Delete goal',del(D.goals,gi),'s'))}).join('')+btn('+ Add goal',()=>form('New goal',[{k:'t',l:'Goal',req:1}],o=>{D.goals.push({id:uid(),t:o.t,s:[]});done()}))}
 if(sub.Plan==='Vision'){const vf=v=>form(v?'Edit card':'New vision card',[{k:'t',l:'Caption',v:v?.t,req:1},{k:'f',l:'Photo (optional)',type:'file'}],async o=>{let img=v?.img||'';if(o.f){try{img=await shrink(o.f)}catch(e){alert('Could not read that photo.')}}if(v)Object.assign(v,{t:o.t,img});else D.vision.push({t:o.t,img});done()});
  h+=btn('+ Add to vision board',()=>vf())+`<p></p><div class="grid">${D.vision.map((v,i)=>`<figure>${v.img?`<img src="${v.img}" alt="">`:''}<figcaption>${esc(v.t)}<br>${btn('✎',()=>vf(v),'s')} ${btn('✕',del(D.vision,i),'s')}</figcaption></figure>`).join('')}</div>`+(D.vision.length?'':empty('Add your bike, dream trip, home or fitness goal.'))}
 return h},
Money(){const rows=D.money.filter(x=>x.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));const sum=t=>rows.filter(x=>x.type===t).reduce((a,x)=>a+x.a,0);
 const inc=sum('Income'),ex=sum('Expense'),inv=sum('Investment'),sav=sum('Savings'),cats={};rows.filter(x=>x.type==='Expense').forEach(x=>cats[x.cat]=(cats[x.cat]||0)+x.a);Object.keys(D.budget).forEach(c=>cats[c]=cats[c]||0);
 const C=['Food','Travel','Rent and home','Bills','Shopping','Health','Fun','Family','Learning','Salary','Freelance','Other'];
 const mf=m=>form(m?'Edit entry':'New entry',[{k:'type',l:'Type',o:['Expense','Income','Savings','Investment'],v:m?.type||'Expense'},{k:'a',l:'Amount (₹)',type:'number',v:m?.a,req:1},{k:'cat',l:'Category',o:C,v:m?.cat||'Food'},{k:'date',l:'Date',type:'date',v:m?.date||iso(new Date()),req:1},{k:'n',l:'Note',v:m?.n}],o=>{o.a=+o.a;if(!(o.a>0))return;if(m)Object.assign(m,o);else D.money.push({id:uid(),...o});month=o.date.slice(0,7);done()});
 const allSaved=D.fund.saved+D.money.filter(x=>x.type==='Savings').reduce((a,x)=>a+x.a,0);
 return'<h1>Finance</h1>'+`<input type="month" value="${month}" ${chg(e=>{if(e.value)month=e.value})}>`+
 card('This month',[['Income',inc],['Expense',ex],['Savings',sav],['Investment',inv],['Left in hand',inc-ex-sav-inv]].map(r=>`<div class="row"><span class="g">${r[0]}</span><b>${rs(r[1])}</b></div>`).join(''))+btn('+ Add entry',()=>mf())+
 card('Spending and budgets',Object.entries(cats).map(([c,v])=>{const b=D.budget[c];return`<div class="row"><span class="g">${esc(c)}: ${rs(v)}${b?` of ${rs(b)}${v>b?' ⚠️ over':''}`:''}${b?(v>b?bar(100).replace("<i ","<i class=\"over\" "):bar(v/b*100)):''}</span></div>`}).join('')+btn('Set a budget',()=>form('Monthly budget',[{k:'c',l:'Category',o:C},{k:'a',l:'Limit (₹), 0 to remove',type:'number',req:1}],o=>{if(+o.a>0)D.budget[o.c]=+o.a;else delete D.budget[o.c];done()}),'s'))+
 card('Savings goal',(D.fund.t?`<div>${rs(allSaved)} of ${rs(+D.fund.t)}</div>${bar(allSaved/D.fund.t*100)}`:empty('No goal set.'))+btn('Edit goal',()=>form('Savings goal',[{k:'t',l:'Target (₹)',type:'number',v:D.fund.t},{k:'s',l:'Already saved before using this app (₹)',type:'number',v:D.fund.saved}],o=>{D.fund={t:+o.t||'',saved:+o.s||0};done()}),'s'))+
 card('Entries',rows.map(x=>`<div class="row"><span class="g">${esc(x.cat)} · ${esc(x.type)}<br><span class="m">${long(new Date(x.date+'T00:00'))} ${esc(x.n)}</span></span><b>${rs(x.a)}</b>${btn('✎',()=>mf(x),'s')}${btn('✕',del(D.money,D.money.indexOf(x)),'s')}</div>`).join('')||empty('No entries this month.'))},
Health(){const k=iso(new Date()),w=D.water[k]||0,wd=new Date().getDay();
 const bf=()=>form('Body log',[{k:'date',l:'Date',type:'date',v:k,req:1},{k:'w',l:'Weight (kg)',type:'number'},{k:'s',l:'Sleep (hours)',type:'number'},{k:'e',l:'Energy out of 10',type:'number'}],o=>{D.body=D.body.filter(b=>b.date!==o.date);D.body.push(o);D.body.sort((a,b)=>b.date.localeCompare(a.date));done()});
 return'<h1>Health and fitness</h1>'+card(`Water: ${(w/4).toFixed(2)} of 3 litres`,bar(w/12*100)+btn('+ 250 ml',()=>{D.water[k]=w+1})+btn('Undo',()=>{D.water[k]=Math.max(0,w-1)},'s'))+
 card(`Today's workout (${DAYS[wd]})`,checks(D.workout[wd],k,1)+btn('+ Exercise',addItem(D.workout[wd],'Exercise'),'s'))+
 card("Today's eating",checks(D.meals,k,1)+btn('+ Item',addItem(D.meals,'Meal or food'),'s'))+
 card('Body log',D.body.slice(0,14).map((b,i)=>`<div class="row"><span class="g">${long(new Date(b.date+'T00:00'))}<br><span class="m">${esc(b.w||'-')} kg · ${esc(b.s||'-')} h sleep · energy ${esc(b.e||'-')}</span></span>${btn('✕',del(D.body,i),'s')}</div>`).join('')+btn('+ Log today',bf,'s'))+
 card('Weekly workout plan',D.workout.map((l,d)=>`<details><summary>${DAYS[d]}</summary>${l.map((x,i)=>`<div class="row"><span class="g">${esc(x.t)}</span>${tools(l,i)}</div>`).join('')}${btn('+ Exercise',addItem(l,DAYS[d]+' exercise'),'s')}</details>`).join(''))},
More(){let h='<h1>More</h1>'+tabs(['Affirmations','Content','Review','Backup'],sub.More,x=>sub.More=x);
 if(sub.More==='Affirmations')h+=['m','n'].map(k=>card(k==='m'?'☀️ Morning':'🌙 Night',`<p style="white-space:pre-wrap">${esc(D.aff[k])}</p>`+btn('Edit',()=>form('Edit affirmation',[{k:'t',l:'One line per sentence',type:'area',v:D.aff[k]}],o=>{D.aff[k]=o.t;done()}),'s'))).join('');
 if(sub.More==='Content'){const vf=v=>form('Video',[{k:'t',l:'Idea',v:v?.t,req:1},{k:'s',l:'Status',o:['Idea','Scripted','Shot','Edited','Posted'],v:v?.s}],o=>{if(v)Object.assign(v,o);else D.videos.push(o);done()});
  h+=card('Channel name',`<input value="${esc(D.name)}" placeholder="Not chosen yet" ${chg(e=>D.name=e.value)}>`)+card('Videos',D.videos.map((v,i)=>`<div class="row"><span class="g">${esc(v.t)}<br><span class="m">${esc(v.s)}</span></span>${btn('✎',()=>vf(v),'s')}${btn('✕',del(D.videos,i),'s')}</div>`).join('')||empty('No videos yet.'))+btn('+ Add video',()=>vf())}
 if(sub.More==='Review'){const k=pkey('w'),r=D.reviews[k]||{};h+=card('This week',[['w','What went well?'],['h','What was hard?'],['n','One focus for next week']].map(q=>`<div class="m">${q[1]}</div><textarea rows="3" ${chg(e=>{(D.reviews[k]=D.reviews[k]||{})[q[0]]=e.value})}>${esc(r[q[0]]||'')}</textarea>`).join(''))}
 if(sub.More==='Backup')h+=card('Backup',`<div class="m">Your data stays only on this phone. Download a backup every Sunday and keep it private.</div>`+btn('Download backup',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='version2-backup-'+iso(new Date())+'.json';a.click()}))+card('Restore',`<input type="file" accept=".json,application/json" ${chg(restore)}>`);
 return h}
};
async function restore(e){try{const o=JSON.parse(await e.files[0].text());if(o.v!==2||!o.todo||!Array.isArray(o.money))throw 0;if(confirm('Replace all current data with this backup?')){D=Object.assign(fresh(),o);done()}}catch(x){alert('That is not a valid backup file.')}}
async function shrink(f){const b=await createImageBitmap(f),s=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}
function draw(){const y=scrollY,open=[...document.querySelectorAll('details')].map(d=>d.open);A=[];$('#app').innerHTML=V[tab]();
 $('#nav').innerHTML=['Today','Plan','Money','Health','More'].map(t=>btn(t,()=>{tab=t;setTimeout(()=>scrollTo(0,0))},t===tab?'on':'')).join('');
 document.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);scrollTo(0,y)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.preventDefault();A[b.dataset.a]();if(!$('#dlg').open)done()});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(!b)return;A[b.dataset.c](e.target);save();if(e.target.type!=='file'&&e.target.tagName!=='TEXTAREA')setTimeout(draw)});
(async()=>{try{db=await openDB();const s=await read();if(s)D=Object.assign(fresh(),s);else save()}catch(e){alert('This browser cannot save data. Open the app in Chrome, not in private mode.')}
 navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});draw();tick();setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})})();
