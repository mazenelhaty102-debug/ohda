'use strict';
(function(root){
const r2=n=>Math.round(n*100)/100;
const byDate=(a,b)=>a.date.localeCompare(b.date)||a.id-b.id;
const sum=(l,type)=>r2(l.reduce((s,x)=>s+(x.type===type?x.amount:0),0));

// Which advance paid each expense: oldest advance first, per project.
function allocate(tx){
  const exp=new Map(),adv=new Map(),open={},owed={};
  const take=(a,e,date)=>{
    const ea=exp.get(e.id),aa=adv.get(a.id),v=r2(Math.min(ea.uncovered,aa.left));
    ea.uncovered=r2(ea.uncovered-v);aa.left=r2(aa.left-v);aa.used=r2(aa.used+v);
    ea.parts.push({id:a.id,date:a.date,amount:v});
    if(!aa.left)aa.done=date;
  };
  [...tx].sort(byDate).forEach(x=>{
    const q=open[x.pid]||(open[x.pid]=[]),w=owed[x.pid]||(owed[x.pid]=[]);
    if(x.type==='in'){
      adv.set(x.id,{used:0,left:x.amount,done:''});
      while(w.length&&adv.get(x.id).left){take(x,w[0],x.date);if(!exp.get(w[0].id).uncovered)w.shift()}
      if(adv.get(x.id).left)q.push(x);
    }else{
      exp.set(x.id,{parts:[],uncovered:x.amount});
      while(q.length&&exp.get(x.id).uncovered){take(q[0],x,x.date);if(!adv.get(q[0].id).left)q.shift()}
      if(exp.get(x.id).uncovered)w.push(x);
    }
  });
  return {exp,adv};
}

// o: {pid:null for all, from, to}
function select(tx,o){
  const scope=tx.filter(x=>(o.pid===null||x.pid===o.pid)&&(!o.to||x.date<=o.to));
  const before=scope.filter(x=>o.from&&x.date<o.from),list=scope.filter(x=>!o.from||x.date>=o.from).sort(byDate);
  const opening=r2(sum(before,'in')-sum(before,'out')),got=sum(list,'in'),spent=sum(list,'out');
  const seen={},dupes=[];
  list.forEach(x=>{const k=[x.date,x.pid,x.type,x.cat,x.amount].join('|');if(seen[k])dupes.push(x);else seen[k]=1});
  return {scope,before,list,opening,got,spent,closing:r2(opening+got-spent),noNote:list.filter(x=>x.type==='out'&&!x.note.trim()),dupes};
}

const L={
ar:{summary:'الملخص',ledger:'كشف الحساب',expenses:'المصروفات',advances:'العهد',cats:'البنود',months:'شهري',check:'للمراجعة',
title:'تقرير العهدة',period:'الفترة',fromStart:'من البداية',toNow:'حتى الآن',from:'من',to:'إلى',made:'تاريخ استخراج التقرير',owner:'المسؤول',
project:'المشروع',all:'كل المشاريع',opening:'رصيد أول الفترة',got:'العهد المستلمة',spent:'المصروف',closing:'رصيد آخر الفترة',count:'عدد المصروفات',last:'آخر حركة',total:'الإجمالي',
n:'م',date:'التاريخ',day:'اليوم',type:'النوع',cat:'البند',note:'البيان',in:'عهدة',out:'مصروف',inCol:'وارد',outCol:'منصرف',bal:'الرصيد',
expDate:'تاريخ المصروف',amount:'المبلغ',advDate:'تاريخ استلام العهدة',pocket:'من الجيب (لسه متغطاش)',
recDate:'تاريخ الاستلام',advAmt:'مبلغ العهدة',used:'اتصرف منها',left:'المتبقي منها',done:'خلصت يوم',month:'الشهر',
issue:'الملاحظة',noNote:'مصروف من غير بيان',dupe:'ممكن يكون متسجل مرتين',none:'مفيش ملاحظات',
fifo:'تاريخ استلام العهدة محسوب على أساس إن الأقدم بيتصرف الأول، لكل مشروع لوحده. الرصيد بالسالب يعني اتصرف من الجيب.',
sign1:'توقيع المسؤول: ....................',sign2:'توقيع المراجع: ....................'},
en:{summary:'Summary',ledger:'Ledger',expenses:'Expenses',advances:'Advances',cats:'Categories',months:'Monthly',check:'To check',
title:'Site cash report',period:'Period',fromStart:'From the start',toNow:'until now',from:'From',to:'to',made:'Report date',owner:'Holder',
project:'Project',all:'All projects',opening:'Opening balance',got:'Advances received',spent:'Spent',closing:'Closing balance',count:'Expenses',last:'Last entry',total:'Total',
n:'#',date:'Date',day:'Day',type:'Type',cat:'Category',note:'Description',in:'Advance',out:'Expense',inCol:'In',outCol:'Out',bal:'Balance',
expDate:'Expense date',amount:'Amount',advDate:'Advance received on',pocket:'Own pocket (not yet covered)',
recDate:'Received on',advAmt:'Advance',used:'Spent from it',left:'Left of it',done:'Used up on',month:'Month',
issue:'Issue',noNote:'Expense with no description',dupe:'Possibly entered twice',none:'Nothing to check',
fifo:'The advance date assumes the oldest advance is spent first, per project. A negative balance was paid from your own pocket.',
sign1:'Holder signature: ....................',sign2:'Reviewer signature: ....................'}};

// Cell helpers. Styles are indexes into cellXfs in stylesXml.
const S_TITLE=1,S_HEAD=2,S_TEXT=3,S_NUM=4,S_DATE=5,S_TOT=6,S_TOTNUM=7,S_MUTED=8,S_INT=9,S_TOTINT=10;
const T_=v=>({v:String(v),s:S_TEXT}),N=(v,f)=>({v,f,s:S_NUM}),I=v=>({v,s:S_INT}),D=v=>v?{v:(Date.parse(v+'T00:00:00Z')-Date.UTC(1899,11,30))/864e5,s:S_DATE}:T_('');
const col=i=>(i>25?col(Math.floor(i/26)-1):'')+String.fromCharCode(65+i%26);
// cut on whole characters, within a UTF-16 length limit (Excel's)
const cut=(v,n)=>{let o='';for(const c of String(v)){if(o.length+c.length>n)break;o+=c}return o};

// A table with a title block, frozen header, filter and a SUM total row.
function table(name,title,sub,head,widths,rows,sumCols,totalLabel){
  const all=[[{v:title,s:S_TITLE}],[{v:sub,s:S_MUTED}],[],head.map(h=>({v:h,s:S_HEAD})),...rows];
  const first=5,last=4+rows.length;
  if(sumCols.length&&rows.length)all.push(head.map((_,i)=>sumCols.includes(i)?{f:`SUBTOTAL(9,${col(i)}${first}:${col(i)}${last})`,v:r2(rows.reduce((s,r)=>s+(Number(r[i].v)||0),0)),s:rows[0][i].s===S_INT?S_TOTINT:S_TOTNUM}:{v:i?'':totalLabel,s:S_TOT}));
  return {name,widths,rows:all,freeze:4,filter:`A4:${col(head.length-1)}${Math.max(4,last)}`};
}

// o: {pid, from, to, split, lang, owner, today, projects, cats, general, tx}
function build(o){
  const l=L[o.lang]||L.ar,ar=o.lang!=='en';
  const sel=select(o.tx,o),{list,scope}=sel,{exp,adv}=allocate(scope);
  const pn=id=>(o.projects.find(p=>p.id===id)||{}).name||o.general;
  const cn=i=>o.cats[i][ar?0:1];
  const dn=d=>new Date(d+'T12:00:00Z').toLocaleDateString(ar?'ar-EG':'en-GB',{weekday:'long',timeZone:'UTC'});
  const period=`${o.from?l.from+' '+o.from:l.fromStart} ${o.to?l.to+' '+o.to:l.toNow}`;
  const who=o.pid===null?l.all:pn(o.pid);
  const sub=`${l.project}: ${who} | ${l.period}: ${period}`;
  const pids=o.pid!==null?[o.pid]:[...o.projects.map(p=>p.id),0].filter(id=>scope.some(x=>x.pid===id));
  const sheets=[];

  const sumRows=pids.map((id,i)=>{
    const s=select(o.tx,{...o,pid:id}),row=5+i,lastX=s.scope.map(x=>x.date).sort().pop();
    return [T_(pn(id)),N(s.opening),N(s.got),N(s.spent),N(s.closing,`B${row}+C${row}-D${row}`),I(s.list.filter(x=>x.type==='out').length),D(lastX)];
  });
  const sm=table(l.summary,l.title,sub,[l.project,l.opening,l.got,l.spent,l.closing,l.count,l.last],[28,18,18,16,18,14,14],sumRows,[1,2,3,4,5],l.total);
  delete sm.filter;
  sm.rows.push([],[{v:`${l.made}: ${o.today}${o.owner?' | '+l.owner+': '+o.owner:''}`,s:S_MUTED}],[{v:l.fifo,s:S_MUTED}],[],[{v:l.sign1},null,null,{v:l.sign2}]);
  sheets.push(sm);

  const ledger=(name,items,opening,title)=>{
    let bal=opening;
    const start=[T_(''),D(o.from),T_(''),T_(''),T_(''),T_(''),T_(l.opening),T_(''),T_(''),N(opening)];
    const rows=items.map((x,i)=>{
      bal=r2(bal+(x.type==='in'?x.amount:-x.amount));const row=6+i;
      return [I(i+1),D(x.date),T_(dn(x.date)),T_(pn(x.pid)),T_(x.type==='in'?l.in:l.out),T_(x.type==='out'?cn(x.cat):''),T_(x.note),x.type==='in'?N(x.amount):T_(''),x.type==='out'?N(x.amount):T_(''),N(bal,`J${row-1}+N(H${row})-N(I${row})`)];
    });
    const t=table(name,title,sub,[l.n,l.date,l.day,l.project,l.type,l.cat,l.note,l.inCol,l.outCol,l.bal],[6,13,11,22,10,18,46,15,15,15],[start,...rows],[7,8],l.total);
    delete t.filter; // the running balance is only right unfiltered
    return t;
  };
  sheets.push(ledger(l.ledger,list,sel.opening,l.ledger));

  const spentRows=list.filter(x=>x.type==='out').map((x,i)=>{
    const a=exp.get(x.id),dates=[...new Set(a.parts.map(p=>p.date))];
    const from=dates.length===1&&!a.uncovered?D(dates[0]):T_(a.parts.map(p=>`${p.date} (${p.amount.toLocaleString('en')})`).join(' + '));
    return [I(i+1),D(x.date),T_(dn(x.date)),T_(pn(x.pid)),T_(cn(x.cat)),T_(x.note),N(x.amount),from,N(a.uncovered)];
  });
  sheets.push(table(l.expenses,l.expenses,sub,[l.n,l.expDate,l.day,l.project,l.cat,l.note,l.amount,l.advDate,l.pocket],[6,13,11,22,18,46,15,30,18],spentRows,[6,8],l.total));

  const inPeriod=new Set(list.map(x=>x.id)),feeding=new Set();
  list.forEach(x=>{if(x.type==='out')exp.get(x.id).parts.forEach(p=>feeding.add(p.id))});
  const advRows=scope.filter(x=>x.type==='in'&&(inPeriod.has(x.id)||feeding.has(x.id))).sort(byDate).map((x,i)=>{
    const a=adv.get(x.id);
    return [I(i+1),D(x.date),T_(pn(x.pid)),T_(x.note),N(x.amount),N(a.used),N(a.left),D(a.done)];
  });
  sheets.push(table(l.advances,l.advances,sub,[l.n,l.recDate,l.project,l.note,l.advAmt,l.used,l.left,l.done],[6,14,22,46,16,16,16,14],advRows,[4,5,6],l.total));

  const out=list.filter(x=>x.type==='out'),used=o.cats.map((_,i)=>i).filter(i=>out.some(x=>x.cat===i));
  if(used.length){
    const rows=used.map((c,i)=>{const row=5+i,cells=pids.map(id=>N(sum(out.filter(x=>x.pid===id&&x.cat===c),'out')));return [T_(cn(c)),...cells,N(sum(out.filter(x=>x.cat===c),'out'),`SUM(B${row}:${col(pids.length)}${row})`)]});
    {const t=table(l.cats,l.cats,sub,[l.cat,...pids.map(pn),l.total],[22,...pids.map(()=>18),18],rows,pids.map((_,i)=>i+1).concat(pids.length+1),l.total);delete t.filter;sheets.push(t)}
  }

  const months=[...new Set(list.map(x=>x.date.slice(0,7)))];
  if(months.length>1){
    let bal=sel.opening;
    const rows=months.map(m=>{const x=list.filter(y=>y.date.startsWith(m)),i=sum(x,'in'),s=sum(x,'out');bal=r2(bal+i-s);return [T_(m),N(i),N(s),N(bal)]});
    sheets.push(table(l.months,l.months,sub,[l.month,l.got,l.spent,l.closing],[14,18,18,18],rows,[1,2],l.total));
  }

  const issues=[...sel.noNote.map(x=>[x,l.noNote]),...sel.dupes.map(x=>[x,l.dupe])];
  if(issues.length)sheets.push(table(l.check,l.check,sub,[l.date,l.project,l.cat,l.amount,l.note,l.issue],[13,22,18,15,40,28],issues.map(([x,why])=>[D(x.date),T_(pn(x.pid)),T_(x.type==='out'?cn(x.cat):l.in),N(x.amount),T_(x.note),T_(why)]),[],l.total));

  if(o.split&&pids.length>1)pids.forEach(id=>{const s=select(o.tx,{...o,pid:id});sheets.push(ledger(pn(id),s.list,s.opening,pn(id)))});
  return sheets;
}

// ---- minimal .xlsx writer (stored zip, inline strings) ----
const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS='http://schemas.openxmlformats.org/';
function sheetNames(sheets){
  const seen=new Set();
  return sheets.map(s=>{
    const trim=v=>v.replace(/^['\s]+|['\s]+$/g,'');
    const clean=s.name.replace(/[\[\]:*?\/\\]/g,' '),base=trim(cut(trim(clean),31))||'Sheet';
    let n=base,i=2;while(seen.has(n.toLowerCase()))n=cut(base,27)+' '+i++;
    seen.add(n.toLowerCase());return n;
  });
}
function cell(c,ref){
  if(!c)return '';
  const s=c.s?` s="${c.s}"`:'';
  if(c.f)return `<c r="${ref}"${s}><f>${xml(c.f)}</f><v>${c.v}</v></c>`;
  if(typeof c.v==='number')return `<c r="${ref}"${s}><v>${c.v}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xml(cut(c.v,32767))}</t></is></c>`;
}
const sheetXml=(sh,rtl)=>`${HEAD}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${rtl?' rightToLeft="1"':''}><pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${sh.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${sh.rows.map((r,y)=>`<row r="${y+1}">${r.map((c,x)=>cell(c,col(x)+(y+1))).join('')}</row>`).join('')}</sheetData>${sh.filter?`<autoFilter ref="${sh.filter}"/>`:''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`;
const border='<border><left style="thin"><color rgb="FFC9D1DC"/></left><right style="thin"><color rgb="FFC9D1DC"/></right><top style="thin"><color rgb="FFC9D1DC"/></top><bottom style="thin"><color rgb="FFC9D1DC"/></bottom><diagonal/></border>';
const xf=(font,fill,b,fmt,align)=>`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"${align||''}/></xf>`;
const stylesXml=`${HEAD}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00;[Red]\\-#,##0.00"/><numFmt numFmtId="165" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="15"/><color rgb="FF14406B"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF66758C"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F5C94"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${border}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11">${[xf(0,0,0,0),xf(1,0,0,0),xf(2,2,1,0,' horizontal="center" wrapText="1"'),xf(0,0,1,0,' wrapText="1"'),xf(0,0,1,164),xf(0,0,1,165,' horizontal="center"'),xf(3,3,1,0),xf(3,3,1,164),xf(4,0,0,0),xf(0,0,1,1,' horizontal="center"'),xf(3,3,1,1,' horizontal="center"')].join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc32=b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0};
function zip(files){
  const enc=new TextEncoder(),parts=[],central=[];let offset=0;
  const head=(size,fields)=>{const b=new Uint8Array(size),v=new DataView(b.buffer);let p=0;fields.forEach(([n,val])=>{n===2?v.setUint16(p,val,true):v.setUint32(p,val,true);p+=n});return b};
  for(const [path,text] of files){
    const name=enc.encode(path),data=enc.encode(text),crc=crc32(data);
    const common=[[2,20],[2,0x800],[2,0],[2,0],[2,0x21],[4,crc],[4,data.length],[4,data.length],[2,name.length],[2,0]];
    parts.push(head(30,[[4,0x04034b50],...common]),name,data);
    central.push(head(46,[[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]]),name);
    offset+=30+name.length+data.length;
  }
  const size=central.reduce((s,b)=>s+b.length,0);
  const all=[...parts,...central,head(22,[[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,size],[4,offset],[2,0]])];
  const out=new Uint8Array(all.reduce((s,b)=>s+b.length,0));let p=0;
  all.forEach(b=>{out.set(b,p);p+=b.length});
  return out;
}
function xlsx(sheets,rtl){
  const names=sheetNames(sheets),ct='application/vnd.openxmlformats-officedocument.',rel=NS+'officeDocument/2006/relationships';
  return zip([
    ['[Content_Types].xml',`${HEAD}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${ct}spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`${HEAD}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${HEAD}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${rel}"><sheets>${names.map((n,i)=>`<sheet name="${xml(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${HEAD}<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',stylesXml],
    ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheetXml(s,rtl)])
  ]);
}
const api={allocate,select,build,xlsx};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Report=api;
})(typeof self!=='undefined'?self:this);
