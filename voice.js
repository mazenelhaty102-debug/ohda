'use strict';
// number reading shared with the Tank app
const NUM={'واحد':1,'اتنين':2,'اثنين':2,'تلاته':3,'ثلاثه':3,'تلت':3,'اربعه':4,'خمسه':5,'سته':6,'سبعه':7,'تمانيه':8,'ثمانيه':8,'تسعه':9,'عشره':10,'حداشر':11,'اتناشر':12,'تلتاشر':13,'اربعتاشر':14,'خمستاشر':15,'ستاشر':16,'سبعتاشر':17,'تمنتاشر':18,'تسعتاشر':19,
'عشرين':20,'تلاتين':30,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'تمانين':80,'ثمانين':80,'تسعين':90,
'ميه':100,'مايه':100,'مئه':100,'مائه':100,'ميت':100,'ميتين':200,'تلتميه':300,'ربعميه':400,'خمسميه':500,'ستميه':600,'سبعميه':700,'تمنميه':800,'تسعميه':900,'تلتميت':300,'ربعميت':400,'خمسميت':500,'ستميت':600,'سبعميت':700,'تمنميت':800,'تسعميت':900,'مليون':1000000,million:1000000,'الف':1000,'الفين':2000,'تلاف':1000,'الاف':1000,
one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000};
// every way dictation spells the hundreds: مئتين, تلتمية, ثلاثمائة, خمسميت ...
const STEMS={'تلت':3,'تلات':3,'ثلاث':3,'ثلث':3,'ربع':4,'اربع':4,'خمس':5,'ست':6,'سبع':7,'تمن':8,'تمان':8,'ثمن':8,'ثمان':8,'تسع':9};
const HUNDRED=['ميه','مايه','مئه','مائه','ميت','مئت'];
for(const k in STEMS)for(const h of HUNDRED)NUM[k+h]=STEMS[k]*100;
for(const k of ['ميتين','مئتين','مائتين','ميتان','مئتان','مائتان'])NUM[k]=200;
NUM['جنيهين']=2;
['عشرون','ثلاثون','اربعون','خمسون','ستون','سبعون','ثمانون','تسعون'].forEach((w,i)=>NUM[w]=(i+2)*10);
const norm=s=>s.toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/٫/g,'.');
const has=(seg,list)=>new RegExp('(^|\\s)(و|ف)?(ب|ل|لل|ال|بال|وال|علي ال|ع ال)?('+list+')','i').test(seg);
const THOUSANDS={'تلات':3,'ثلاث':3,'اربع':4,'أربع':4,'خمس':5,'ست':6,'سبع':7,'تمن':8,'تمان':8,'تسع':9,'عشر':10,'تلت':3};
function tokens(text){
  const raw=String(text).replace(/(تلات|تلت|ثلاث|اربع|أربع|خمس|ست|سبع|تمان|تمن|تسع|عشر)[تة]?\s*(تلاف|آلاف|الاف)/g,(m,a)=>String(THOUSANDS[a]*1000))
    .replace(/(نص|ربع)\s+(ال)?[أا]لف/g,(m,a)=>a==='نص'?'500':'250').replace(/(\d|[٠-٩])[,٬](?=\d|[٠-٩])/g,'$1').replace(/[،,؛;!?؟\n]|\.(?!\d|[٠-٩])/g,' | ');
  const out=[];
  raw.split(/\s+/).filter(Boolean).forEach(w=>{const n=norm(w);const m=n.match(/^(و|ب)?(\d+(?:\.\d+)?)(k?)(.*)$/);
    if(m){if(m[1])out.push({w:m[1],n:m[1]});out.push({w:m[2],n:m[2],v:Number(m[2])*(m[3]?1000:1)});if(m[4])out.push({w:m[4],n:m[4]});return}
    let v=NUM[n],and=false;
    if(v===undefined&&/^(و|ب)/.test(n)&&NUM[n.slice(1)]!==undefined){v=NUM[n.slice(1)];and=n[0]==='و'}
    out.push({w,n,v,and})});
  // iPhone dictation writes "خمستاشر" as "خمسة 10" or "خمسة وعشر": join them back into 15
  for(let i=0;i<out.length-1;i++){
    const u=out[i];if(!(u.v>=1&&u.v<=9&&Number.isInteger(u.v))||/[a-z]/.test(u.n))continue;
    const j=out[i+1].n==='و'?i+2:i+1;
    if(out[j]&&/^و?(10|عشر|عشره)$/.test(out[j].n))out.splice(i,j-i+1,{w:String(10+u.v),n:String(10+u.v),v:10+u.v,and:u.and});
  }
  const bare=x=>x.n.replace(/^(و|ب)/,'');
  for(let i=0;i<out.length;i++){
    const x=out[i],prev=out[i-1],next=out[i+1];
    // "بثلاث 100" or "خمس مية" is one number: 300, 500
    const unit=Object.prototype.hasOwnProperty.call(STEMS,bare(x))&&x.n!=='وربع'?STEMS[bare(x)]:x.v>=3&&x.v<=9&&Number.isInteger(x.v)?x.v:0;
    if(unit&&next&&!next.and&&(next.n==='100'||HUNDRED.includes(next.n))&&!(out[i+2]&&out[i+2].n==='معدنيه')){out.splice(i,2,{w:String(unit*100),n:String(unit*100),v:unit*100,and:x.n[0]==='و'});continue}
    // "مية بعشرة" and "ازازة مية" are water, not a hundred
    if((x.n==='ميه'||x.n==='مايه')&&(/^(ازازه|قزازه|زجاجه|كرتونه|ازايز)$/.test(prev?prev.n:'')||(next&&(next.n==='معدنيه'||next.n==='ب'||(next.v!==undefined&&next.n[0]==='ب')))))delete x.v;
    if((x.n==='ميه'||x.n==='مايه')&&prev&&/^(ال)?فاتوره$/.test(prev.n)&&next&&next.v!==undefined)delete x.v;
    if(x.n==='بجنيه'&&!(prev&&prev.v!==undefined))x.v=1;
  }
  return out;
}
function amounts(tk){
  const found=[];
  for(let i=0;i<tk.length;i++){
    if(tk[i].v===undefined)continue;
    let total=0,cur=tk[i].v,last=cur,j=i+1;
    if(cur>=1000){total=cur;cur=0}
    for(;j<tk.length;j++){
      let k=j,and=tk[k].and;
      if(tk[k].n==='و'||tk[k].n==='and'){and=true;k++}
      const x=tk[k];if(!x)break;
      const c=/^جنيه/.test(x.n)&&tk[k+1]&&/^و(نص|ربع)$/.test(tk[k+1].n)?k+1:k,part=tk[c].n.match(/^(و)?(نص|ربع)$/);
      if(part&&(part[1]||and||c>k)){cur+=(last>=1000?last:last>=100?100:1)*(part[2]==='نص'?.5:.25);j=c+1;break}
      if(x.v===undefined)break;
      if(x.v>=1000&&!and){total=x.v>1000?(total+(cur||1))*x.v:total+(cur||1)*x.v;cur=0}
      else if(x.v===100&&!and&&cur<100){cur*=100}
      else if((last>=100&&x.v<last&&(and||/[a-z]/.test(x.n)))||(and&&last<10&&x.v>=20&&x.v<100)||(!and&&last>=20&&last<100&&x.v<10&&/[a-z]/.test(x.n))){cur+=x.v}
      else break;
      last=x.v;j=k;
    }
    const value=total+cur,next=tk[j]?tk[j].n:'',prev=tk[i-1]?tk[i-1].n:'';
    const counted=value<=10&&tk[j+1]&&/^(ب|for)$/.test(tk[j+1].n)&&tk[j+2]&&tk[j+2].v!==undefined;
    if(value<=10&&/^(كيلو|لتر|متر|علب|كرتون|ازاز|كيس|طبق|قطع)/.test(next)){i=j-1;continue}
    if(value<=10&&next==='ميه'&&tk[j+1]&&tk[j+1].n==='معدنيه'){i=j-1;continue}
    if(prev==='يوم'||/^(شهر|شهور|اشهر|يوم|ايام|month|day)(?![\u0621-\u064A])/.test(next)){i=j-1;continue}
    if(counted||/^(جرام|غرام|جم$|gram)/.test(next))found.push({s:i,e:j,v:value,grams:true});
    else if(/^(دولار|dollar)/.test(next)&&tk[j+1]&&/^(ب|for|at)$/.test(tk[j+1].n))found.push({s:i,e:j,v:value,grams:true});
    else if(prev!=='عيار'&&!/^(karat|carat)/.test(next))found.push({s:i,e:j,v:value});
    i=j-1;
  }
  return found;
}

// construction-site parsing
const CATS_W=[
  'يوميه|يوميات|انفار|نفر|عمال|عامل|صنايعي|صنايعيه|اسطي|الاسطي|نجار|حداد|سباك|كهربائي|مبلط|نقاش|محاره|خرسانه عماله|اجره العمال|قبض العمال|مقاول|باطن|worker|labou?r|wage',
  'خامه|خامات|خمات|اسمنت|رمل|زلط|طوب|حديد|خشب|جبس|دهان|بويه|سيراميك|رخام|بلاط|مواسير|ماسوره|سلك|اسلاك|كابل|مسامير|غرا|عزل|خرسانه|سن|بضاعه|منتجات|لمبه|مفاتيح|حنفيه|ابواب|شبابيك|الوميتال|زجاج|cement|sand|brick|steel|wood|paint|tile',
  'مواصلات|نقل|نقله|عربيه|تاكسي|توكتوك|اوبر|ميكروباص|مشوار|بنزين|سولار|تروسيكل|ونش|تحميل|تعتيق|مشال|transport|taxi|truck|fuel',
  'اكل|فطار|افطار|فطور|غدا|غداء|عشا|سحور|وجبه|وجبات|شاي|قهوه|سكر|عيش|فول|طعميه|كشري|سندوتش|ساندوتش|ميه|مياه|عصير|تلج|مشروبات|سجاير|food|lunch|breakfast|tea|water',
  'معدات|معده|عده|ايجار|سقاله|خلاطه|شنيور|صاروخ|هيلتي|مولد|عربيه يد|كوريك|جاروف|صيانه|تصليح|equipment|tool|rent',
  'اكراميه|بقشيش|تصريح|رخصه|حي|كهربا(?!ئي)|غاز|نت|رصيد|شحن|دكتور|دوا|اسعاف|permit|tip'];
const UNITS=/^(ال)?(عمال|عامل|انفار|نفر|صنايعيه|صنايعي|شكاره|شكاير|شيكاره|شكارات|طن|اطنان|متر|امتار|طوبه|طوب|نقله|نقلات|لوح|الواح|سيخ|اسياخ|كيس|اكياس|علبه|علب|وجبه|وجبات|سندوتش|ساندوتشات|سندوتشات|كرتونه|كراتين|جردل|جرادل|بستله|بساتل|لفه|لفات|قطعه|قطع|حته|حتت|ماسوره|مواسير|كيلو|لتر|شخص|افراد|فرد|يوم|ايام|دور|شقه|bags?|workers?|tons?|meters?|days?)$/;
const EACH=/^(و)?(كل واحد|للواحد|الواحد|الواحده|للواحده|الشكاره|للشكاره|الطن|للطن|المتر|للمتر|النقله|الوجبه|العامل|للعامل|each)$/;
const RECEIVED='استلمت|قبضت|جالي|وصلني|اداني|ادالي|ادوني|بعتلي|حولي|حوللي|عهده|سلفه من|received';
const SKIP=/^(و)?(دفعت|صرفت|جبت|اشتريت|اديت|حاسبت|استلمت|قبضت|جالي|وصلني|اداني|ادالي|بعتلي|حولي|حوللي|خدت|اخدت|جنيه|جنيها|egp|pounds?|و|ب|في|علي|ل|and|for|paid|got|received|امبارح|البارح|النهارده|انهارده|اول|yesterday|today|بعدين|وبعدين|وكمان|كمان|مشروع|لمشروع|بمشروع)$/;
const bare=n=>n.replace(/^(و)?(لل|ل|ب|في )?(ال)?/,'');
const GENERIC=/^(مشروع|موقع|عماره|العماره|فيلا|الفيلا|شقه|شقة|برج|محل|كمبوند)$/;
// where a project name appears: match its distinctive words, with any attached prefix
function findProjects(tk,projects){
  const hits=[];
  projects.forEach(p=>{
    const all=norm(p.name).split(/\s+/).filter(Boolean),own=all.filter(w=>!GENERIC.test(w)),words=(own.length?own:all).map(bare);
    for(let i=0;i<tk.length;i++){
      if(words.every((w,k)=>tk[i+k]&&(bare(tk[i+k].n)===w||tk[i+k].n==='لل'+w))){
        let s=i;while(s>0&&(GENERIC.test(bare(tk[s-1].n))||GENERIC.test(tk[s-1].n)||/^(ل|ب)?(مشروع|موقع)$/.test(tk[s-1].n)||/^ل(ل)?(عماره|فيلا|برج|محل|شقه)$/.test(tk[s-1].n)))s--;
        hits.push({s,e:i+words.length,id:p.id});
      }
    }
  });
  return hits.sort((a,b)=>a.s-b.s);
}
const fmtN=n=>String(Math.round(n*100)/100);
function parseSpeech(text,projects=[],current=0){
  // "300 و10 شكاير" is two things, not 310
  const split=String(text).replace(/\sو\s?(?=[0-9٠-٩]+\s+(\S+))/g,(m,w)=>UNITS.test(norm(w))?' | ':m);
  const tk=tokens(split.replace(/(^|\s)(و)?(كل|لكل) واحد(?=\s|$)/g,'$1$2للواحد')),all=amounts(tk),hits=findProjects(tk,projects);
  const inName=a=>hits.some(h=>a.s>=h.s&&a.s<h.e);
  const unitAt=i=>tk[i]&&UNITS.test(tk[i].n);
  const eachBefore=i=>{const one=tk[i-1]?tk[i-1].n.replace(/^ب/,''):'',two=tk[i-2]?tk[i-2].n+' '+one:'';
    const i1=tk[i-1]&&tk[i-1].n==='ب'?i-1:i,o1=tk[i1-1]?tk[i1-1].n:'',o2=tk[i1-2]?tk[i1-2].n+' '+o1:'';return EACH.test(o1)||EACH.test(o2)};
  const priced=a=>(tk[a.s-1]&&tk[a.s-1].n==='ب')||/^ب/.test(tk[a.s].n);
  const isCount=a=>{const p=tk[a.s-1]?tk[a.s-1].n:'';return a.v<=30&&(/^(و)?كانوا$/.test(p)||(/^(و)?(عمال|انفار)$/.test(p)&&tk[a.e]&&/^(ال)?يوميه$/.test(tk[a.e].n)))};
  const counts=all.filter(a=>!inName(a)&&isCount(a));
  const qtys=all.filter(a=>!inName(a)&&!counts.includes(a)&&unitAt(a.e)&&!priced(a));
  const money=all.filter(a=>!inName(a)&&!qtys.includes(a)&&!counts.includes(a)&&!(tk[a.s-1]&&/^(دور|رقم|شقه|عماره|فيلا)$/.test(tk[a.s-1].n)));
  const text_=(a,b)=>tk.slice(a,b).map(x=>x.n).join(' ');
  const cat=seg=>[1,2,3,4,5,0].find(i=>has(seg,CATS_W[i]))??-1; // "فطار العمال" is food, not wages
  const VERBS='دفعت|صرفت|جبت|اشتريت|اديت|حاسبت|استلمت|قبضت|جالي|خدت|اخدت|وصلني|اداني|ادالي|بعتلي|paid|bought|got|received';
  const isBreak=i=>{const n=tk[i].n;return n==='|'||/^(and|then|also|و|بعدين|وبعدين|وكمان|كمان)$/.test(n)||(n[0]==='و'&&(tk[i].v!==undefined||has(n,VERBS+'|'+CATS_W.join('|'))))||has(n,VERBS)};
  const cuts=[0];
  for(let k=1;k<money.length;k++){
    const from=money[k-1].e,to=money[k].s;let cut=-1;
    const newPart=hits.find(h=>h.s>=from&&h.s<=to&&tk[h.s].n[0]==='و');
    let dated=-1;for(let i=from;i<=to&&i<tk.length;i++)if(/^و(النهارده|انهارده|امبارح)$/.test(tk[i].n)){dated=i;break}
    if(newPart)cut=newPart.s;else if(dated>=0)cut=dated;
    else for(let i=from;i<=to&&i<tk.length;i++)if(isBreak(i)){cut=i;break}
    if(cut<0){const prevLed=cat(text_(cuts[k-1],money[k-1].s))>=0||qtys.some(q=>q.s>=cuts[k-1]&&q.s<money[k-1].s);cut=prevLed?from:to;
      // money received: what follows belongs to the next item, except "من فلان" and the project name
      if(has(text_(cuts[k-1],money[k-1].s),RECEIVED)){cut=from;for(;;){const h=hits.find(x=>x.s===cut);if(h)cut=h.e;else if(tk[cut]&&tk[cut].n==='من'&&cut+2<=to)cut+=2;else break}}
    }
    cuts.push(cut);
  }
  cuts.push(tk.length);
  let day=0,pid=current;
  // a project named before the first amount, or only once at the end, covers the whole sentence
  const ids=[...new Set(hits.map(h=>h.id))];
  if(ids.length===1)pid=ids[0];
  return money.map((a,k)=>{
    const s=cuts[k],e=cuts[k+1],seg=text_(s,e).replace(/\|/g,' ').trim();
    if(has(seg,'(اول|اولت) (امبارح|البارح)|day before yesterday'))day=2;else if(has(seg,'امبارح|البارح|yesterday'))day=1;else if(has(seg,'النهارده|انهارده|today'))day=0;
    const hit=hits.find(h=>h.s>=s&&h.s<e);if(hit)pid=hit.id;
    let amount=a.v;
    const q=qtys.find(x=>x.s>=s&&x.s<e&&x!==a);
    let times=0;
    if(q&&eachBefore(a.s))times=1;
    if(q&&tk[a.e]&&/^للواحد$/.test(tk[a.e].n))times=1;
    const n=counts.find(x=>x.s>=s&&x.s<e);
    if(times)amount=Math.round(q.v*a.v*100)/100;
    else if(q&&q.e<a.s&&a.s-q.e===2&&/^(في|x)$/.test(tk[q.e+1].n)&&/^(ال)?(عمال|عامل|انفار|صنايعيه)$/.test(tk[q.e].n))amount=q.v*a.v,times=1;
    if(n&&has(seg,'يوميه')){amount=Math.round(n.v*a.v*100)/100;times=1}
    const c=cat(seg);
    const got=has(seg,RECEIVED)&&!has(seg,'من (ال)?عهده')&&(c<0||has(seg,'عهده'))||has(seg,'(خدت|اخدت|قبضت|استلمت|جالي|وصلني) من (ال)?(مالك|مهندس|باشمهندس|حاج|معلم|صاحب|شركه|مدير|استاذ)');
    const note=tk.slice(s,e).filter((x,i)=>{const at=s+i;return x.w!=='|'&&!(at>=a.s&&at<a.e)&&!SKIP.test(x.n)&&!hits.some(h=>at>=h.s&&at<h.e)}).map(x=>x.w).join(' ').replace(/^و(?=..)/,'').replace(/(^| )(منهم|منها)(?= |$)/g,'').replace(/( (في|للواحد|كل|الشكاره|للشكاره|الطن|للطن))+( \d+)?$/,'').trim()+(times?' × '+fmtN(a.v):'');
    return {type:got?'in':'out',amount,cat:got||c<0?6:c,pid,note,day};
  });
}
if(typeof module!=='undefined')module.exports={parseSpeech,norm};
