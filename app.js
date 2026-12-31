'use strict';
const KEY='ohda.v1';
const CATS=[['يوميات وعمالة','Wages'],['خامات','Materials'],['مواصلات ونقل','Transport'],['أكل وشرب','Food'],['معدات وعدة','Equipment'],['إكراميات وتصاريح','Tips & permits'],['أخرى','Other']];
const T={
ar:{app:'العهدة',home:'الملخص',add:'تسجيل',more:'المزيد',general:'عام (من غير مشروع)',got:'استلمت',spent:'صرفت',left:'الباقي معاك',own:'صرفت من جيبك',newP:'مشروع جديد',pName:'اسم المشروع (مثلاً: فيلا التجمع)',create:'ضيف المشروع',noP:'ضيف أول مشروع عشان تبدأ',byCat:'المصاريف حسب النوع',voice:'سجّل بصوتك',hint:'مثال: استلمت عهدة 100 ألف لفيلا التجمع، يومية 5 عمال كل واحد 300، 10 شكاير أسمنت ب 2000، فطار 150',into:'المشروع (لو ما ذكرتش اسمه)',speak:'🎤 اتكلم',stop:'⏹ وقّف',convert:'حوّل لحركات',review:'راجع قبل الحفظ',saveAll:'سجّل الكل',remove:'شيل',none:'ملقتش أي مبلغ في الكلام',noSpeech:'ماسمعتش حاجة، جرّب تاني',micDenied:'المايك مقفول. افتح الإذن من الإعدادات أو استخدم مايك الكيبورد',kbMic:'دوس على المايك 🎤 اللي في الكيبورد واتكلم، وبعدين دوس "حوّل لحركات"',micPrivacy:'زرار اتكلم بيبعت الصوت لخدمة المتصفح (جوجل أو أبل)',manual:'أو سجّل بإيدك',in:'عهدة (استلمت)',out:'مصروف',type:'النوع',amount:'المبلغ',cat:'البند',project:'المشروع',date:'التاريخ',note:'البيان / ملاحظة',save:'سجّل',bad:'اكتب مبلغ أكبر من صفر',back:'رجوع',all:'الكل',edit:'تعديل',del:'مسح',sure:'دوس تاني للمسح',cancel:'إلغاء',empty:'لسه مفيش حركات',share:'ابعت كشف الحساب',csv:'نزّل شيت Excel',report:'تقرير Excel',period:'الفترة',pAll:'كل المشاريع',all_:'من البداية',today:'النهارده',week:'الأسبوع ده',month:'الشهر ده',prev:'الشهر اللي فات',year:'السنة دي',from:'من يوم',to:'لحد يوم',split:'ورقة منفصلة لكل مشروع',owner:'اسم المسؤول (يظهر في التقرير)',dl:'نزّل الملف',send:'ابعت الملف (واتساب / إيميل)',count:'حركة',openBal:'رصيد أول الفترة',closeBal:'رصيد آخر الفترة',noData:'مفيش حركات في الفترة دي',badRange:'تاريخ البداية بعد تاريخ النهاية',noNote:'مصروف من غير بيان',dupe:'ممكن يكون متسجل مرتين',shareNo:'المتصفح ده مش بيبعت ملفات، استخدم "نزّل الملف"',copied:'الكشف اتنسخ، الصقه في واتساب',rename:'تغيير الاسم',delP:'امسح المشروع',hasTx:'المشروع فيه حركات. امسحها أو انقلها الأول',dayTotal:'صرف اليوم',backup:'نسخة احتياطية',export:'حفظ نسخة',import:'استرجاع نسخة',replace:'استرجاع النسخة هيمسح البيانات الحالية. تكمل؟',badFile:'الملف ده مش نسخة صحيحة',privacy:'البيانات محفوظة على الموبايل ده بس. احفظ نسخة كل أسبوع',noSave:'الحفظ فشل، المساحة أو إعدادات المتصفح مانعة',saved:'اتسجل ✓',statement:'كشف حساب'},
en:{app:'Site Cash',home:'Overview',add:'Add',more:'More',general:'General (no project)',got:'Received',spent:'Spent',left:'Cash left',own:'Paid from your pocket',newP:'New project',pName:'Project name',create:'Add project',noP:'Add your first project to start',byCat:'Spending by type',voice:'Say it',hint:'Example: received 100 thousand for villa, lunch 150, cement 2000',into:'Project (if you do not name one)',speak:'🎤 Speak',stop:'⏹ Stop',convert:'Turn into entries',review:'Check before saving',saveAll:'Save all',remove:'Remove',none:'I found no amounts in that',noSpeech:'I heard nothing, try again',micDenied:'The mic is blocked. Allow it in Settings or use the keyboard mic',kbMic:'Tap the 🎤 on your keyboard, speak, then tap "Turn into entries"',micPrivacy:'Speak sends audio to the browser speech service (Google or Apple)',manual:'Or type it',in:'Advance (received)',out:'Expense',type:'Type',amount:'Amount',cat:'Category',project:'Project',date:'Date',note:'Note',save:'Save',bad:'Enter an amount above zero',back:'Back',all:'All',edit:'Edit',del:'Delete',sure:'Tap again to delete',cancel:'Cancel',empty:'No entries yet',share:'Send statement',csv:'Excel report',report:'Excel report',period:'Period',pAll:'All projects',all_:'All time',today:'Today',week:'This week',month:'This month',prev:'Last month',year:'This year',from:'From',to:'To',split:'A separate sheet per project',owner:'Your name (shown in the report)',dl:'Download file',send:'Send file (WhatsApp / email)',count:'entries',openBal:'Opening balance',closeBal:'Closing balance',noData:'No entries in this period',badRange:'Start date is after end date',noNote:'expenses with no description',dupe:'possibly entered twice',shareNo:'This browser cannot send files, use "Download file"',copied:'Statement copied',rename:'Rename',delP:'Delete project',hasTx:'This project has entries. Delete or move them first',dayTotal:'Spent that day',backup:'Backup',export:'Save a backup',import:'Restore a backup',replace:'Restoring replaces your current data. Continue?',badFile:'This file is not a valid backup',privacy:'Data stays on this phone only. Save a backup weekly',noSave:'Saving failed: storage is full or blocked',saved:'Saved ✓',statement:'Statement'}};
const blank=()=>({lang:'ar',owner:'',projects:[],tx:[],learn:{}});
const latin=v=>String(v??'').trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/٫/g,'.').replace(/[,٬،\s]/g,'');
const num=v=>{const n=Number(latin(v));return Number.isFinite(n)&&n>0?n:0};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function clean(d){
  if(!d||!Array.isArray(d.tx)||!Array.isArray(d.projects))throw new Error('bad');
  const o=blank();o.lang=d.lang==='en'?'en':'ar';o.owner=String(d.owner||'');
  o.projects=d.projects.filter(p=>p&&Number(p.id)).map(p=>({id:Number(p.id),name:String(p.name||'')}));
  o.tx=d.tx.filter(x=>x&&['in','out'].includes(x.type)&&/^\d{4}-\d\d-\d\d$/.test(x.date)).map(x=>({id:Number(x.id)||0,pid:o.projects.some(p=>p.id===Number(x.pid))?Number(x.pid):0,type:x.type,amount:num(x.amount),cat:CATS[x.cat]?Number(x.cat):6,date:x.date,note:String(x.note||'')}));
  Object.entries(d.learn||{}).forEach(([k,v])=>{if(CATS[v])o.learn[k]=Number(v)});
  return o;
}
let S=blank();
try{const raw=localStorage.getItem(KEY);if(raw)S=clean(JSON.parse(raw))}catch(e){try{localStorage.setItem(KEY+'.broken',localStorage.getItem(KEY))}catch(_){}}
let tab='home',open=null,filter=-1,edit=0,armed=0,said='',drafts=[],rec=null,msg='',current=0,type='out';
const rep={pid:null,preset:'all_',from:'',to:'',split:true};
const t=k=>T[S.lang][k],nm=a=>a[S.lang==='ar'?0:1];
const fmt=n=>(Math.round(n*100)/100).toLocaleString('en');
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dayBack=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};
const dayName=x=>new Date(x+'T12:00:00Z').toLocaleDateString(S.lang==='ar'?'ar-EG-u-nu-latn':'en-GB',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
const newId=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){alert(t('noSave'));return false}};
const of=pid=>pid===null?S.tx:S.tx.filter(x=>x.pid===pid);
const total=(list,type)=>Math.round(list.reduce((s,x)=>s+(x.type===type?x.amount:0),0)*100)/100;
const pName=id=>(S.projects.find(p=>p.id===id)||{}).name||t('general');
const projectList=()=>[...S.projects,{id:0,name:t('general')}];
const pOptions=v=>projectList().map(p=>`<option value="${p.id}" ${p.id===v?'selected':''}>${esc(p.name)}</option>`).join('');
const cOptions=v=>CATS.map((c,i)=>`<option value="${i}" ${i===v?'selected':''}>${nm(c)}</option>`).join('');
const tOptions=v=>['out','in'].map(k=>`<option value="${k}" ${k===v?'selected':''}>${t(k)}</option>`).join('');
const figures=list=>{const i=total(list,'in'),o=total(list,'out'),l=Math.round((i-o)*100)/100;return `<div class="tri"><div><span class="m">${t('got')}</span><b class="good">${fmt(i)}</b></div><div><span class="m">${t('spent')}</span><b class="bad">${fmt(o)}</b></div><div><span class="m">${l<0?t('own'):t('left')}</span><b class="${l<0?'bad':'gold'}">${fmt(Math.abs(l))}</b></div></div>${i?`<div class="bar"><i style="width:${Math.min(100,100*o/i)}%"></i></div>`:''}`};
const byCat=list=>{const by=CATS.map((c,i)=>({i,v:total(list.filter(x=>x.cat===i),'out')})).filter(c=>c.v).sort((a,b)=>b.v-a.v);return by.length?`<div class="card"><h2>${t('byCat')}</h2>${by.map(c=>`<div class="item"><div class="row"><span>${nm(CATS[c.i])}</span><b>${fmt(c.v)}</b></div><div class="bar"><i style="width:${100*c.v/by[0].v}%"></i></div></div>`).join('')}</div>`:''};
const newProject=()=>`<form class="card" data-form="project" novalidate><label>${t('newP')}<input name="name" placeholder="${t('pName')}"></label><button class="p">${t('create')}</button></form>`;
function homeView(){
  const general=of(0);
  return `<div class="card">${figures(S.tx)}</div>${S.projects.length?'':`<div class="m">${t('noP')}</div>`}
  ${projectList().filter(p=>p.id||general.length).map(p=>`<button type="button" class="link" data-open="${p.id}"><div class="row"><b>${esc(p.name)}</b><span>${S.lang==='ar'?'‹':'›'}</span></div>${figures(of(p.id))}</button>`).join('')}
  ${newProject()}${byCat(S.tx)}`;
}
function row(x){
  if(edit===x.id)return `<form class="item" data-form="edit" data-id="${x.id}" novalidate><div class="grid"><label>${t('type')}<select name="type">${tOptions(x.type)}</select></label><label>${t('amount')}<input name="amount" inputmode="decimal" value="${x.amount}"></label><label>${t('cat')}<select name="cat">${cOptions(x.cat)}</select></label><label>${t('project')}<select name="pid">${pOptions(x.pid)}</select></label></div><label>${t('date')}<input type="date" name="date" value="${x.date}"></label><label>${t('note')}<textarea name="note" rows="2">${esc(x.note)}</textarea></label><div class="seg"><button>${t('save')}</button><button type="button" data-cancel>${t('cancel')}</button><button type="button" class="bad" data-del="${x.id}">${armed===x.id?t('sure'):t('del')}</button></div></form>`;
  return `<div class="item"><div class="row"><span>${x.type==='in'?t('in'):nm(CATS[x.cat])}</span><bdi class="${x.type==='in'?'good':'bad'}">${x.type==='in'?'+':'-'}${fmt(x.amount)}</bdi></div><div class="row m"><span style="white-space:pre-wrap">${esc(x.note)}</span><button type="button" class="s" data-edit="${x.id}">${t('edit')}</button></div></div>`;
}
function projectView(){
  const list=of(open),shownList=filter<0?list:list.filter(x=>x.type==='out'&&x.cat===filter);
  const dates=[...new Set(shownList.map(x=>x.date))].sort().reverse();
  return `<div class="row" style="margin-bottom:10px"><button type="button" data-back>${t('back')}</button><b>${esc(pName(open))}</b></div><div class="card">${figures(list)}<div class="seg" style="margin:10px 0 0"><button type="button" data-addto="${open}">${t('add')}</button><button type="button" data-share>${t('share')}</button><button type="button" data-csv>${t('csv')}</button></div><div role="status" class="m">${msg}</div></div>
  <div class="seg">${[-1,...CATS.map((_,i)=>i).filter(i=>list.some(x=>x.type==='out'&&x.cat===i))].map(i=>`<button type="button" data-filter="${i}" aria-pressed="${filter===i}">${i<0?t('all'):nm(CATS[i])}</button>`).join('')}</div>
  ${dates.length?dates.map(d=>{const l=shownList.filter(x=>x.date===d);return `<div class="card"><div class="row m"><b>${dayName(d)}</b><span>${t('dayTotal')}: ${fmt(total(l,'out'))}</span></div>${l.map(row).join('')}</div>`}).join(''):`<div class="card m">${t('empty')}</div>`}
  ${byCat(list)}${open?`<form class="card" data-form="rename" novalidate><label>${t('rename')}<input name="name" value="${esc(pName(open))}"></label><div class="seg"><button>${t('save')}</button><button type="button" class="bad" data-delp>${armed===open?t('sure'):t('delP')}</button></div></form>`:''}`;
}
function addView(){
  return `<div class="card"><h2>${t('voice')}</h2><label>${t('into')}<select id="current">${pOptions(current)}</select></label><textarea id="said" rows="4" placeholder="${t('hint')}">${esc(said)}</textarea>
  <div class="seg"><button type="button" data-mic>${rec?t('stop'):t('speak')}</button><button type="button" data-convert>${t('convert')}</button></div><div class="m">${t('micPrivacy')}</div><div role="alert">${msg}</div>
  ${drafts.length?`<h2>${t('review')}</h2>${drafts.map((d,n)=>`<div class="item" data-row="${n}"><div class="grid"><select data-d="type" aria-label="${t('type')}">${tOptions(d.type)}</select><input data-d="amount" inputmode="decimal" value="${d.amount}" aria-label="${t('amount')}" style="min-width:0"><select data-d="pid" aria-label="${t('project')}">${pOptions(d.pid)}</select>${d.type==='out'?`<select data-d="cat" aria-label="${t('cat')}">${cOptions(d.cat)}</select>`:''}</div><textarea data-d="note" rows="2" aria-label="${t('note')}" placeholder="${t('note')}">${esc(d.note)}</textarea><div class="row m"><span>${dayName(d.date)}</span><button type="button" class="s" data-drop="${n}">${t('remove')}</button></div></div>`).join('')}<button type="button" class="p" data-saveall>${t('saveAll')}</button>`:''}</div>
  <form class="card" data-form="tx" novalidate><h2>${t('manual')}</h2><div class="seg">${['out','in'].map(k=>`<button type="button" data-type="${k}" aria-pressed="${type===k}">${t(k)}</button>`).join('')}</div>
  <label>${t('amount')}<input name="amount" inputmode="decimal"></label><label>${t('project')}<select name="pid">${pOptions(current)}</select></label>${type==='out'?`<label>${t('cat')}<select name="cat">${cOptions(0)}</select></label>`:''}<label>${t('date')}<input type="date" name="date" value="${dayBack(0)}"></label><label>${t('note')}<textarea name="note" rows="2"></textarea></label><div role="alert"></div><button class="p">${t('save')}</button></form>`;
}
const PRESETS=['all_','today','week','month','prev','year'];
function setPreset(k){
  const d=new Date(),y=d.getFullYear(),m=d.getMonth();rep.preset=k;rep.to=k==='all_'?'':dayBack(0);
  rep.from=k==='all_'?'':k==='today'?dayBack(0):k==='week'?dayBack((d.getDay()+1)%7):k==='month'?iso(new Date(y,m,1)):k==='prev'?iso(new Date(y,m-1,1)):iso(new Date(y,0,1));
  if(k==='prev')rep.to=iso(new Date(y,m,0));
}
const badRange=()=>rep.from&&rep.to&&rep.from>rep.to;
function preview(){
  if(badRange())return `<div role="alert">${t('badRange')}</div>`;
  const s=Report.select(S.tx,rep);
  if(!s.scope.length)return `<p class="m">${t('noData')}</p>`;
  return `<p class="m">${s.list.length} ${t('count')} | ${t('openBal')}: <bdi>${fmt(s.opening)}</bdi></p><div class="tri"><div><span class="m">${t('got')}</span><b class="good">${fmt(s.got)}</b></div><div><span class="m">${t('spent')}</span><b class="bad">${fmt(s.spent)}</b></div><div><span class="m">${t('closeBal')}</span><b class="${s.closing<0?'bad':'gold'}"><bdi>${fmt(s.closing)}</bdi></b></div></div>${s.noNote.length?`<p class="gold">⚠ ${s.noNote.length} ${t('noNote')}</p>`:''}${s.dupes.length?`<p class="gold">⚠ ${s.dupes.length} ${t('dupe')}</p>`:''}`;
}
function moreView(){
  return `<div class="card"><h2>${t('report')}</h2><label>${t('project')}<select data-r="pid"><option value="all">${t('pAll')}</option>${projectList().map(p=>`<option value="${p.id}" ${p.id===rep.pid?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
  <div class="seg">${PRESETS.map(k=>`<button type="button" class="s" data-preset="${k}" aria-pressed="${rep.preset===k}">${t(k)}</button>`).join('')}</div>
  <div class="grid"><label>${t('from')}<input type="date" data-r="from" value="${rep.from}"></label><label>${t('to')}<input type="date" data-r="to" value="${rep.to}"></label></div>
  <label>${t('owner')}<input data-r="owner" value="${esc(S.owner)}"></label>
  ${rep.pid===null?`<label class="check"><input type="checkbox" data-r="split" ${rep.split?'checked':''}> ${t('split')}</label>`:''}
  <div id="preview">${preview()}</div>
  <button type="button" class="p" data-xlsx="save">${t('dl')}</button><button type="button" class="wide" data-xlsx="send">${t('send')}</button><div role="status" class="m">${msg}</div></div>
  <div class="card"><h2>${t('backup')}</h2><p class="m">${t('privacy')}</p><button type="button" class="p" data-export>${t('export')}</button><label>${t('import')}<input type="file" id="file" accept=".json,application/json"></label></div>`;
}
async function excel(send){
  msg='';
  if(badRange())return render();
  if(!Report.select(S.tx,rep).scope.length){msg=t('noData');return render()}
  const sheets=Report.build({...rep,lang:S.lang,owner:S.owner,today:dayBack(0),projects:S.projects,cats:CATS,general:t('general'),tx:S.tx});
  const who=(rep.pid===null?t('pAll'):pName(rep.pid)).replace(/[\\/:*?"<>|]/g,' ').trim();
  const name=`${t('app')} - ${who} - ${rep.from?rep.from+' _ ':''}${rep.to||dayBack(0)}.xlsx`;
  const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',data=Report.xlsx(sheets,S.lang==='ar');
  if(!send)return download(name,data,mime);
  const files=[new File([data],name,{type:mime})];
  if(!navigator.canShare||!navigator.canShare({files})){msg=t('shareNo');return render()}
  try{await navigator.share({files})}catch(e){if(e.name!=='AbortError'){msg=t('shareNo');render()}}
}
function render(){
  document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
  document.getElementById('title').textContent=t('app');document.getElementById('lang').textContent=S.lang==='ar'?'English':'عربي';
  document.getElementById('view').innerHTML=tab==='add'?addView():tab==='more'?moreView():open===null?homeView():projectView();
  document.getElementById('nav').innerHTML=['home','add','more'].map(k=>`<button type="button" data-tab="${k}" ${k===tab?'aria-current="page"':''}>${t(k)}</button>`).join('');
}
const stopMic=()=>{if(rec){rec.onend=rec.onresult=rec.onerror=null;rec.stop();rec=null}};
function mic(){
  if(rec){rec.stop();return false}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!SR||(ios&&navigator.standalone)){msg=t('kbMic');return true}
  rec=new SR();rec.lang=S.lang==='ar'?'ar-EG':'en-US';rec.continuous=!ios;rec.interimResults=ios;
  const before=said;
  rec.onresult=e=>{if(ios)said=(before+' '+Array.from(e.results,r=>r[0].transcript).join(' ')).trim();else for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)said=(said+' '+e.results[i][0].transcript).trim();const box=document.getElementById('said');if(box)box.value=said};
  rec.onerror=e=>{msg=t(e.error==='no-speech'?'noSpeech':/not-allowed/.test(e.error)?'micDenied':'kbMic');rec=null;render()};
  rec.onend=()=>{rec=null;render()};
  try{rec.start()}catch(_){rec=null;msg=t('kbMic');return true}
  return false;
}
// remember the category picked for a word
const learnKeys=note=>String(note).split(/\s+/).map(w=>norm(w).replace(/^و?(ال)?/,'')).filter(w=>w.length>2&&!/^\d/.test(w)&&!UNITS.test(w)&&!has(w,CATS_W.join('|')));
function convert(){
  drafts=parseSpeech(said,S.projects,current).map(d=>{const k=d.type==='out'&&learnKeys(d.note).find(w=>Object.prototype.hasOwnProperty.call(S.learn,w));return {...d,cat:k?S.learn[k]:d.cat,date:dayBack(d.day)}});
  msg=drafts.length?'':t('none');
}
function saveDrafts(){
  if(drafts.some(d=>!num(d.amount))){msg=t('bad');return}
  drafts.forEach(d=>{if(d.fixed&&d.type==='out')learnKeys(d.note).forEach(w=>S.learn[w]=d.cat);S.tx.push({id:newId(),pid:d.pid,type:d.type,amount:num(d.amount),cat:d.type==='in'?6:d.cat,date:d.date,note:d.note.trim()})});
  if(!persist()){S.tx.splice(S.tx.length-drafts.length);msg=t('noSave');return}
  drafts=[];said='';msg=t('saved');
}
const sorted=list=>[...list].sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id);
function statement(){
  const list=of(open),i=total(list,'in'),o=total(list,'out');
  return `${t('statement')}: ${pName(open)}\n${t('got')}: ${fmt(i)}\n${t('spent')}: ${fmt(o)}\n${i<o?t('own'):t('left')}: ${fmt(Math.abs(i-o))}\n\n`+sorted(list).map(x=>`${x.date} | ${x.type==='in'?'+':'-'}${fmt(x.amount)} | ${x.type==='in'?t('in'):nm(CATS[x.cat])}${x.note?' | '+x.note:''}`).join('\n');
}
const download=(name,text,mime)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;let focus=false;
  if(b.id==='lang'){S.lang=S.lang==='ar'?'en':'ar';persist()}
  else if(d.tab){stopMic();tab=d.tab;open=null;edit=armed=0;msg=''}
  else if(d.open!==undefined){open=Number(d.open);filter=-1;edit=armed=0;msg='';scrollTo(0,0)}
  else if(d.back!==undefined){open=null;msg=''}
  else if(d.addto!==undefined){current=Number(d.addto);tab='add';open=null;msg=''}
  else if(d.filter!==undefined)filter=Number(d.filter);
  else if(d.edit){edit=Number(d.edit);armed=0}
  else if(d.cancel!==undefined){edit=armed=0}
  else if(d.del){const id=Number(d.del);if(armed!==id)armed=id;else{S.tx=S.tx.filter(x=>x.id!==id);edit=armed=0;persist()}}
  else if(d.delp!==undefined){if(of(open).length)msg=t('hasTx');else if(armed!==open)armed=open;else{if(rep.pid===open)rep.pid=null;S.projects=S.projects.filter(p=>p.id!==open);if(current===open)current=0;drafts.forEach(x=>{if(x.pid===open)x.pid=0});open=null;armed=0;persist()}}
  else if(d.type){const f=b.form,keep=Object.fromEntries(new FormData(f));type=d.type;msg='';render();const n=document.querySelector('[data-form=tx]');for(const k in keep)if(n.elements[k])n.elements[k].value=keep[k];return}
  else if(d.mic!==undefined){msg='';focus=mic()}
  else if(d.convert!==undefined){if(rec){rec.onend=()=>{rec=null;convert();render()};rec.stop()}else convert()}
  else if(d.drop!==undefined){drafts.splice(Number(d.drop),1);msg=''}
  else if(d.saveall!==undefined)saveDrafts();
  else if(d.share!==undefined){const text=statement();try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);msg=t('copied')}}catch(_){}}
  else if(d.csv!==undefined){rep.pid=open;setPreset('all_');tab='more';open=null;msg='';scrollTo(0,0)}
  else if(d.preset){setPreset(d.preset);msg=''}
  else if(d.xlsx){excel(d.xlsx==='send');return}
  else if(d.export!==undefined){download('ohda-backup-'+dayBack(0)+'.json',JSON.stringify(S),'application/json');return}
  else return;
  render();
  if(focus)document.getElementById('said')?.focus();
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),kind=f.dataset.form;
  if(kind==='project'){const name=v.name.trim();if(!name)return;const p={id:newId(),name};S.projects.push(p);current=p.id}
  else if(kind==='rename'){const p=S.projects.find(x=>x.id===open);if(p&&v.name.trim())p.name=v.name.trim()}
  else if(!num(v.amount)||!v.date){alert(t('bad'));return}
  else{
    const data={type:kind==='tx'?type:v.type,amount:num(v.amount),pid:Number(v.pid),date:v.date,note:v.note.trim()};
    data.cat=data.type==='in'?6:Number(v.cat??6);
    if(kind==='tx'){S.tx.push({id:newId(),...data});current=data.pid;msg=t('saved')}
    else{Object.assign(S.tx.find(x=>x.id===Number(f.dataset.id)),data);edit=0}
  }
  persist();render();
});
document.addEventListener('input',e=>{
  if(e.target.id==='said'){said=e.target.value;return}
  if(e.target.id==='current'){current=Number(e.target.value);return}
  const r=e.target.dataset.r;
  if(r){
    const v=e.target.value;
    if(r==='owner'){S.owner=v;persist();return}
    if(r==='split'){rep.split=e.target.checked;return}
    if(r==='pid'){rep.pid=v==='all'?null:Number(v);msg='';render();return}
    rep[r]=v;rep.preset='';document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));document.getElementById('preview').innerHTML=preview();return;
  }
  const k=e.target.dataset.d;if(!k)return;const d=drafts[Number(e.target.closest('[data-row]').dataset.row)];
  d[k]=k==='cat'||k==='pid'?Number(e.target.value):e.target.value;
  if(k==='cat')d.fixed=true;
  if(k==='type')render();
});
document.addEventListener('change',async e=>{
  if(e.target.id!=='file'||!e.target.files[0])return;
  try{const data=clean(JSON.parse(await e.target.files[0].text()));if(!confirm(t('replace')))return;S=data;msg='';current=0;rep.pid=null;persist()}catch(_){msg=t('badFile')}
  render();
});
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{S=clean(JSON.parse(e.newValue));render()}catch(_){}}});
render();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
