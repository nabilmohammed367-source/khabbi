/* Statement import, learning, insights, subscriptions, pay-later tracker, deal radar */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;

/* ---------- reading files ---------- */
function cells(text){
 var rows=[],row=[],field='',quoted=false;text=text.replace(/^\uFEFF/,'');
 var sep=(text.split('\n')[0].match(/;/g)||[]).length>(text.split('\n')[0].match(/,/g)||[]).length?';':(text.indexOf('\t')>-1&&text.split('\n')[0].indexOf(',')<0?'\t':',');
 for(var i=0;i<text.length;i++){var c=text[i];
  if(quoted){if(c!=='"')field+=c;else if(text[i+1]==='"'){field+='"';i++}else quoted=false;continue}
  if(c==='"'&&!field.trim()){quoted=true;field='';continue}
  if(c===sep){row.push(field);field='';continue}
  if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(function(v){return v.trim()}))rows.push(row);row=[];field='';continue}
  field+=c}
 row.push(field);if(row.some(function(v){return v.trim()}))rows.push(row);return rows;
}
var MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,sept:8,oct:9,nov:10,dec:11};
function pdate(s){
 s=String(s==null?'':s).trim();if(!s)return null;var m,y,mo,d;
 if(s instanceof Date)return s;
 if((m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))){y=+m[1];mo=+m[2]-1;d=+m[3]}
 else if((m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))){d=+m[1];mo=+m[2]-1;y=+m[3]}
 else if((m=s.match(/^(\d{1,2})[\s\-\/]*([A-Za-z]{3,9})[\s\-\/,]*(\d{2,4})/))){d=+m[1];mo=MON[m[2].slice(0,4).toLowerCase()];if(mo==null)mo=MON[m[2].slice(0,3).toLowerCase()];y=+m[3]}
 else if((m=s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})/))){mo=MON[m[1].slice(0,3).toLowerCase()];d=+m[2];y=+m[3]}
 else return null;
 if(y<100)y+=2000;if(mo==null||mo<0||mo>11||d<1||d>31||y<2000||y>2100)return null;
 var dt=new Date(y,mo,d,12);return isNaN(dt)?null:dt;
}
function pamt(s){
 s=String(s==null?'':s).trim();if(!s)return NaN;var neg=false;
 if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1)}
 if(/\bdr\b|debit/i.test(s))neg=true;var cr=/\bcr\b|credit/i.test(s);
 s=s.replace(/aed|dhs?|cr|dr|debit|credit/gi,'').replace(/[\s,]/g,'');
 if(/^-/.test(s)){neg=true;s=s.slice(1)}if(/-$/.test(s)){neg=true;s=s.slice(0,-1)}
 if(!/^\+?\d+(\.\d{1,3})?$/.test(s))return NaN;var n=parseFloat(s);
 return neg&&!cr?-n:n;
}
function clean(desc){
 return String(desc||'').replace(/AE\d{2}[\s\d]{15,30}/gi,' ').replace(/\+?971[\s\-]?\d{1,2}[\s\-]?\d{3}[\s\-]?\d{4}/g,'').replace(/\b0?5\d[\s\-]?\d{3}[\s\-]?\d{4}\b/g,'').replace(/\+971\b/g,'').replace(/[Xx*•]{2,}[\s-]?\d{2,}/g,' ').replace(/\b\d{6,}\b/g,' ').replace(/card\s*(no|number|ending)?\s*[:#]?\s*\d+/gi,'card').replace(/\s+/g,' ').trim().slice(0,90);
}
var H={date:/^(transaction\s*date|txn\s*date|date|posting\s*date|value\s*date|booking\s*date|trans\.?\s*date)$/,desc:/(description|details|narration|merchant|particulars|transaction\s*details|remarks|payee|name|memo)/,amount:/^(amount|amount\s*\(aed\)|transaction\s*amount|amount\s*aed|aed\s*amount|value)$/,debit:/\b(debit|debits|withdrawals?|money\s*out|paid\s*out|dr)\b/,credit:/\b(credit|credits|deposits?|money\s*in|paid\s*in|cr)\b/,balance:/balance/,type:/^(type|dr\/cr|cr\/dr|transaction\s*type|indicator)$/};
function fromRows(rows){
 var hi=-1,map=null;
 for(var r=0;r<Math.min(rows.length,20);r++){
  var h=rows[r].map(function(x){return String(x).trim().toLowerCase()}),m={};
  h.forEach(function(x,i){if(m.date==null&&H.date.test(x))m.date=i;else if(m.balance==null&&H.balance.test(x))m.balance=i;else if(m.amount==null&&H.amount.test(x))m.amount=i;else if(m.debit==null&&H.debit.test(x)&&!/date/.test(x))m.debit=i;else if(m.credit==null&&H.credit.test(x)&&!/date|card/.test(x))m.credit=i;else if(m.type==null&&H.type.test(x))m.type=i;else if(m.desc==null&&H.desc.test(x))m.desc=i});
  if(m.date!=null&&(m.amount!=null||m.debit!=null||m.credit!=null)){hi=r;map=m;break}
 }
 if(!map){ // guess by content
  var sample=rows.slice(0,30);map={};
  var ncol=Math.max.apply(null,sample.map(function(r){return r.length}));
  for(var c=0;c<ncol;c++){var ds=0,as=0,ts=0;sample.forEach(function(r){var v=r[c];if(pdate(v))ds++;else if(isFinite(pamt(v)))as++;else if(v&&String(v).trim().length>3)ts++});
   if(map.date==null&&ds>=sample.length*.6)map.date=c;else if(as>=sample.length*.6){if(map.amount==null)map.amount=c;else map.balance=c}else if(map.desc==null&&ts>=sample.length*.5)map.desc=c}
  if(map.date==null||map.amount==null)throw Error(t('I couldn\'t find the date and amount columns. Export the statement as CSV from your bank app and try again.'));
 }
 var out=[],allPos=true;
 rows.slice(hi+1).forEach(function(r){
  var d=pdate(r[map.date]);if(!d)return;var amt;
  if(map.debit!=null||map.credit!=null){var db=map.debit!=null?Math.abs(pamt(r[map.debit]))||0:0,cr=map.credit!=null?Math.abs(pamt(r[map.credit]))||0:0;if(!db&&!cr&&map.amount!=null)amt=pamt(r[map.amount]);else amt=cr-db}
  else amt=pamt(r[map.amount]);
  if(!isFinite(amt)||amt===0)return;
  if(map.type!=null){var ty=String(r[map.type]||'').toLowerCase();if(/^d|debit|dr/.test(ty))amt=-Math.abs(amt);else if(/^c|credit|cr/.test(ty))amt=Math.abs(amt)}
  if(amt<0)allPos=false;
  var desc=map.desc!=null?r[map.desc]:r.filter(function(x,i){return i!==map.date&&i!==map.amount&&i!==map.balance}).join(' ');
  out.push({d:d,desc:clean(desc),amt:amt,bal:map.balance!=null?pamt(r[map.balance]):NaN});
 });
 if(allPos&&map.debit==null&&map.type==null)out.forEach(function(x){if(!RX.income.test(x.desc.toLowerCase())&&!/refund|reversal|cashback/i.test(x.desc))x.amt=-x.amt});
 return out;
}
function fromLines(lines){ // PDF text lines
 var MONEY=/\(?-?\d{1,3}(?:,\d{3})*\.\d{2}\)?(?:\s?(?:CR|DR|Cr|Dr))?/g,out=[],cur=null;
 lines.forEach(function(L){
  var line=L.replace(/\s+/g,' ').trim(),dm=line.match(/^(\d{1,2}[\-\/.]\d{1,2}[\-\/.]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}[\s\-]?[A-Za-z]{3,9}[\s\-,]?\d{2,4})/);
  var d=dm?pdate(dm[1]):null;
  if(d){
   var rest=line.slice(dm[1].length).replace(/^\s*(\d{1,2}[\-\/.]\d{1,2}[\-\/.]\d{2,4}|\d{1,2}[\s\-]?[A-Za-z]{3}[\s\-]?\d{2,4})\s*/,'');
   var ms=rest.match(MONEY)||[];if(!ms.length){cur=null;return}
   var amtS=ms.length>=2?ms[ms.length-2]:ms[0],balS=ms.length>=2?ms[ms.length-1]:null;
   var desc=rest;ms.forEach(function(m){desc=desc.replace(m,' ')});
   cur={d:d,desc:clean(desc),amt:pamt(amtS),bal:balS?pamt(balS):NaN,marked:/cr|dr|\(|-/i.test(amtS)};out.push(cur);
  }else if(cur&&line.length<60&&!/balance|page|statement|total/i.test(line)&&!(line.match(MONEY)||[]).length&&cur.desc.length<60){cur.desc=clean(cur.desc+' '+line)}
 });
 // sign from balance changes when we have them
 for(var i=0;i<out.length;i++){var x=out[i],prev=out[i-1],next=out[i+1];
  if(isFinite(x.bal)){var ref=prev&&isFinite(prev.bal)?prev.bal:null;
   if(ref!=null){var diff=r2(x.bal-ref);if(Math.abs(Math.abs(diff)-Math.abs(x.amt))<0.02){x.amt=diff;continue}
    if(next&&isFinite(next.bal)){var diff2=r2(ref-x.bal);if(Math.abs(Math.abs(diff2)-Math.abs(x.amt))<0.02){x.amt=-diff2;continue}}}}
  if(!x.marked){var low=x.desc.toLowerCase();x.amt=(RX.income.test(low)||/refund|reversal|cashback|credit|deposit|received/.test(low))?Math.abs(x.amt):-Math.abs(x.amt)}
 }
 return out.filter(function(x){return isFinite(x.amt)&&x.amt!==0});
}
function fromItems(pages){ // PDF words with positions: works for stacked cells (date above time, wrapped names)
 var MON=/^\(?[-+]?(?:AED)?\d{1,3}(?:,\d{3})*\.\d{2}\)?$/i,DT=/^(\d{1,2}[\-\/.]\d{1,2}[\-\/.]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}[\s\-][A-Za-z]{3,9}[\s\-,]*\d{2,4})$/,TM=/^\d{1,2}:\d{2}(:\d{2})?(\s?[AP]M)?$/i,SKIP=/opening|closing|statement|balance:|total|brought forward|carried forward|page \d|available/i;
 var out=[];
 pages.forEach(function(items){
  var words=[];items.forEach(function(it){var s=String(it.str||'').trim();if(!s)return;
   if(DT.test(s)||TM.test(s)){words.push({s:s,x:it.x,y:it.y});return}
   var parts=s.split(/\s+/),x=it.x,w=(it.w||s.length*5)/Math.max(1,s.length);parts.forEach(function(p){words.push({s:p,x:x,y:it.y});x+=w*(p.length+1)})});
  var lines={};words.forEach(function(w){var k=Math.round(w.y/2.5);(lines[k]=lines[k]||[]).push(w)});
  var rows=Object.keys(lines).map(function(k){var ws=lines[k].sort(function(a,b){return a.x-b.x});return{y:ws[0].y,ws:ws,text:ws.map(function(w){return w.s}).join(' ')}});
  var tx=rows.filter(function(r){return r.ws.filter(function(w){return MON.test(w.s.replace(/(CR|DR)$/i,''))}).length&&!SKIP.test(r.text)});
  var dates=words.filter(function(w){return DT.test(w.s)&&pdate(w.s)});if(!tx.length||!dates.length)return;
  var ys=tx.map(function(r){return r.y}).sort(function(a,b){return b-a}),gaps=[];for(var i=1;i<ys.length;i++)gaps.push(ys[i-1]-ys[i]);gaps.sort(function(a,b){return a-b});
  var gap=gaps.length?gaps[Math.floor(gaps.length/2)]:20,near=Math.max(8,gap*.65);
  var minDX=Math.min.apply(null,dates.map(function(d){return d.x}));
  tx.forEach(function(r){r.date=null;var best=null;dates.forEach(function(d){if(d.x>minDX+40)return;var dd=Math.abs(d.y-r.y);if(dd<=near&&(!best||dd<best.dd))best={d:d,dd:dd}});if(best)r.date=pdate(best.d.s);r.desc=[]});
  var real=tx.filter(function(r){return r.date});if(!real.length)return;
  words.forEach(function(w){if(DT.test(w.s)||TM.test(w.s)||MON.test(w.s.replace(/(CR|DR)$/i,'')))return;var best=null;real.forEach(function(r){var dd=Math.abs(w.y-r.y);if(dd<=near&&(!best||dd<best.dd))best={r:r,dd:dd}});if(best)best.r.desc.push(w)});
  real.sort(function(a,b){return b.y-a.y}).forEach(function(r){
   var ms=r.ws.filter(function(w){return MON.test(w.s.replace(/(CR|DR)$/i,''))}).map(function(w){return w.s});
   var amtS=ms.length>=2?ms[ms.length-2]:ms[0],balS=ms.length>=2?ms[ms.length-1]:null;
   var desc=r.desc.sort(function(a,b){return Math.abs(a.y-b.y)<2?a.x-b.x:b.y-a.y}).map(function(w){return w.s}).join(' ');
   var tm=null,bt=null;words.forEach(function(w){if(!TM.test(w.s))return;var dd=Math.abs(w.y-r.y);if(dd<=near&&(!bt||dd<bt)){bt=dd;tm=w.s}});
   var dt=new Date(r.date),ht=false;if(tm){var mm=tm.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s?([AP]M)?/i);if(mm){var hh=+mm[1];if(mm[3]){if(/pm/i.test(mm[3])&&hh<12)hh+=12;if(/am/i.test(mm[3])&&hh===12)hh=0}dt.setHours(hh,+mm[2],0,0);ht=true}}
   out.push({d:dt,desc:clean(desc),amt:pamt(amtS),bal:balS?pamt(balS):NaN,marked:/cr|dr|\(|-/i.test(amtS),time:ht});
  });
 });
 return signFix(out);
}
function signFix(out){
 for(var i=0;i<out.length;i++){var x=out[i],prev=out[i-1],next=out[i+1];
  if(isFinite(x.bal)){var ref=prev&&isFinite(prev.bal)?prev.bal:null;
   if(ref!=null){var diff=r2(x.bal-ref);if(Math.abs(Math.abs(diff)-Math.abs(x.amt))<0.02){x.amt=diff;continue}}
   else if(next&&isFinite(next.bal)){var dn=r2(next.bal-x.bal);/* first row: trust its own sign */}}
  if(!x.marked){var low=x.desc.toLowerCase();x.amt=(RX.income.test(low)||/refund|reversal|cashback|credit|deposit|received|salary/.test(low))?Math.abs(x.amt):-Math.abs(x.amt)}
 }
 return out.filter(function(x){return isFinite(x.amt)&&x.amt!==0});
}
var pdfLib=null;
function readPdf(file){
 return (pdfLib?Promise.resolve(pdfLib):import('./pdf.mjs').then(function(m){m.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',location.href).href;pdfLib=m;return m})).then(function(pdf){
  var task;return file.arrayBuffer().then(function(buf){task=pdf.getDocument({data:new Uint8Array(buf),isEvalSupported:false,useSystemFonts:true});return task.promise}).then(function(doc){
   if(doc.numPages>60)throw Error(t('Choose a PDF with at most 60 pages.'));
   var lines=[],pagesItems=[],chain=Promise.resolve(),anyText=false;
   for(var p=1;p<=doc.numPages;p++)(function(p){chain=chain.then(function(){return doc.getPage(p).then(function(pg){return pg.getTextContent()}).then(function(tc){
    var rows={};pagesItems.push(tc.items.filter(function(it){return it.str&&it.str.trim()}).map(function(it){return{str:it.str,x:it.transform[4],y:it.transform[5],w:it.width}}));tc.items.forEach(function(it){if(!it.str||!it.str.trim())return;anyText=true;var y=Math.round(it.transform[5]/3)*3;(rows[y]=rows[y]||[]).push(it)});
    Object.keys(rows).map(Number).sort(function(a,b){return b-a}).forEach(function(y){lines.push(rows[y].sort(function(a,b){return a.transform[4]-b.transform[4]}).map(function(i){return i.str}).join(' '))});
   })})})(p);
   return chain.then(function(){try{task.destroy()}catch(e){}if(!anyText){var er=Error(t('This PDF is a scanned picture, so I can\'t read its text on your phone.'));er.scanned=true;throw er}var a1=fromItems(pagesItems),a2=fromLines(lines);return a1.length>=a2.length?a1:a2});
  });
 });
}
function readXlsx(file){
 return new Promise(function(res,rej){if(window.ExcelJS)return res();var s=document.createElement('script');s.src='./exceljs.min.js';s.onload=res;s.onerror=function(){rej(Error(t('The spreadsheet reader didn\'t load. Try a CSV instead.')))};document.head.appendChild(s)}).then(function(){
  var wb=new window.ExcelJS.Workbook();return file.arrayBuffer().then(function(b){return wb.xlsx.load(b)}).then(function(){
   var best=null;wb.worksheets.forEach(function(ws){if(!best||ws.actualRowCount>best.actualRowCount)best=ws});
   var rows=[];best.eachRow(function(row){rows.push(row.values.slice(1).map(function(v){if(v instanceof Date)return v.getDate()+'/'+(v.getMonth()+1)+'/'+v.getFullYear();if(v&&typeof v==='object')return v.text!=null?v.text:(v.result!=null?v.result:'');return v==null?'':String(v)}))});
   return fromRows(rows);
  });
 });
}
function readFile(file){
 if(file.size>15*1024*1024)return Promise.reject(Error(t('Choose a file smaller than 15 MB.')));
 var ext=(file.name.split('.').pop()||'').toLowerCase();
 if(ext==='pdf')return readPdf(file);
 if(ext==='xlsx')return readXlsx(file);
 if(['csv','txt','tsv'].indexOf(ext)>-1)return file.text().then(function(tx){return fromRows(cells(tx))});
 if(/^image\//.test(file.type)||['jpg','jpeg','png','webp','heic','heif'].indexOf(ext)>-1){var e1=Error(t('That\'s a photo, so I can\'t read it on your phone.'));e1.scanned=true;return Promise.reject(e1)}
 if(ext==='xls')return Promise.reject(Error(t('That\'s an old Excel file. Open it and save it as .xlsx or CSV, or download the PDF instead.')));
 return Promise.reject(Error(t('Use a PDF, CSV, Excel file or a photo of your statement.')));
}

/* ---------- learning: merchants and categories ---------- */
var RX={income:/salary|payroll|\bwps\b|allowance|stipend|pocket money|monthly transfer from/};
var RULES=[
 ['income',RX.income],
 ['groceries',/instashop|kibsons|noon minutes|carrefour|lulu|spinneys|waitrose|choithram|union co|coop|viva supermarket|grandiose|al maya|west zone|nesto|aswaaq|geant|supermarket|hypermarket|grocery|baqala|mini mart/],
 ['delivery',/talabat|deliveroo|careem\s*food|noon\s*food|zomato|keeta|smiles\s*food|uber\s*eats/],
 ['bnpl',/tabby|tamara|postpay|cashew|spotii/],
 ['subs',/anthropic|claude\.ai|claude sub|netflix|shahid|osn|spotify|anghami|apple\.com|itunes|icloud|google\s*(one|storage|play)|youtube|disney|amazon\s*prime|prime\s*video|starzplay|playstation|\bpsn\b|xbox|steam|chatgpt|openai|adobe|canva|microsoft|duolingo|tinder|bumble|snapchat|patreon|twitch|crunchyroll|tod tv/],
 ['bills',/\bdu\b|etisalat|\be&|virgin\s*mobile|dewa|sewa|addc|aadc|fewa|empower|tabreed|internet|\brent\b|ejari|insurance|takaful/],
 ['transport',/careem|uber|\brta\b|\bnol\b|salik|metro|\bhala\b|taxi|enoc|adnoc|emarat|eppco|parkin|mawaqif|bolt|yango|petrol|fuel/],
 ['eat',/starbucks|costa|tim\s*hortons|arabica|caribou|dunkin|mcdonald|\bkfc\b|burger|shake\s*shack|five\s*guys|subway|pizza|domino|papa\s*john|hardee|nando|cafe|café|coffee|restaurant|grill|shawarma|karak|bakery|kitchen|eatery|sushi|chai|dine|bistro/],
 ['fun',/\bvox\b|reel cinema|novo|roxy|cinema|bowling|platinumlist|ticket|dubai\s*parks|\bimg\b|ski\s*dubai|aquaventure|wild\s*wadi|arcade|karting|escape room|museum/],
 ['health',/pharmacy|aster|life\s*pharm|clinic|hospital|dental|\bgym\b|fitness|gymnation|gold'?s|crossfit|yoga|padel/],
 ['edu',/university|college|school|tuition|kinokuniya|magrudy|coursera|udemy|bookstore|books/],
 ['shop',/noon|amazon|namshi|shein|h&m|zara|centrepoint|\bmax\b|ikea|sharaf|megastore|jumbo|apple\s*store|nike|adidas|sephora|faces|bath|boots|ounass|6thstreet|aliexpress|temu|mall|fashion|store|shop/],
 ['fees',/\bfee\b|fees|charge|commission|late payment|interest|fx mark|overdraft/],
 ['cash',/\batm\b|cash withdrawal|transfer|\btrf\b|remittance|western union|exchange|\bipp\b|aani|send money|fund transfer/],
 ['eat',/food and drink|food & drink|restaurants?\b|dining/],['transport',/\btravel\b|petrol|\bfuel\b|transportation/],['fun',/entertainment|leisure/],['shop',/other retailers|retail|clothing|electronics/],['subs',/mail\/telephone|digital services|app services/]
];
var STOP=/\b(pos|purchase|card|debit|credit|transaction|apple pay|google pay|samsung pay|payment|txn|ref|refno|dubai|abu dhabi|sharjah|ajman|ras al khaimah|fujairah|umm al quwain|ae|are|uae|llc|l\.l\.c|fze|fz|fzco|fzllc|trading|co|the|www|com|ae\.|int|intl|international|online|branch|retail|ltd|limited|aed|dhs)\b/g;
function mkey(desc){var s=String(desc||'').toLowerCase().replace(/[^a-z& ]/g,' ').replace(STOP,' ').replace(/\s+/g,' ').trim();return s.split(' ').slice(0,3).join(' ')||'unknown'}
function mname(desc){var k=mkey(desc);return k.split(' ').slice(0,3).map(function(w){return w.charAt(0).toUpperCase()+w.slice(1)}).join(' ')}
function guessCat(desc,amt,a){
 var key=mkey(desc);if(a&&a.rules&&a.rules[key])return a.rules[key];
 var low=String(desc||'').toLowerCase();
 if(amt>0)return /refund|reversal|cashback/.test(low)?'income':'income';
 for(var i=1;i<RULES.length;i++)if(RULES[i][1].test(low))return RULES[i][0];
 return 'other';
}
K.mkey=mkey;K.mname=mname;K.guessCat=guessCat;

/* ---------- analysis ---------- */
function stmtEntries(a){return(a.entries||[]).filter(function(e){return e.src==='stmt'})}
function windowed(a,days){
 var sp=(a.entries||[]).filter(function(e){return e.type==='spend'});if(!sp.length)return{list:[],from:0,to:0,months:1};
 var to=Math.max.apply(null,sp.map(function(e){return e.ts})),from=to-(days||30)*DAY;
 var list=sp.filter(function(e){return e.ts>from});
 var first=Math.min.apply(null,list.map(function(e){return e.ts}));
 return{list:list,from:first,to:to,months:Math.max(1,(to-first)/DAY/30)};
}
function analyze(a){
 var w=windowed(a,31),all=(a.entries||[]),st=stmtEntries(a);
 var byCat={},byMerch={};
 w.list.forEach(function(e){var k=K.catKey(e.cat);byCat[k]=(byCat[k]||0)+e.amount;var m=e.mkey||mkey(e.label);(byMerch[m]=byMerch[m]||{n:e.mname||mname(e.label),total:0,count:0,cat:k}).total+=e.amount;byMerch[m].count++});
 var total=sum(w.list.map(function(e){return e.amount}));
 // recurring over the whole statement history
 var groups={};st.concat(all.filter(function(e){return e.src!=='stmt'&&e.type==='spend'})).forEach(function(e){if(e.type!=='spend')return;var m=e.mkey||mkey(e.label);(groups[m]=groups[m]||[]).push(e)});
 var subs=[],bnpl={};
 Object.keys(groups).forEach(function(m){var g=groups[m],c=K.catKey(g[0].cat),amts=g.map(function(e){return e.amount}),avg=sum(amts)/amts.length;
  var months={};g.forEach(function(e){var d=new Date(e.ts);months[d.getFullYear()+'-'+d.getMonth()]=1});var nm=Object.keys(months).length;
  var steady=amts.every(function(x){return Math.abs(x-avg)<=Math.max(2,avg*.2)});
  if(c==='bnpl'){bnpl[m]={n:g[0].mname||mname(g[0].label),count:g.length,amount:r2(avg),last:Math.max.apply(null,g.map(function(e){return e.ts}))};return}
  if(c==='subs'||c==='bills'||(c==='health'&&/gym|fitness|gymnation|gold|crossfit|padel|yoga/i.test(g[0].label||''))||(nm>=2&&steady&&(c==='edu'||c==='other'))){
   var last=Math.max.apply(null,g.map(function(e){return e.ts}));
   subs.push({key:m,n:g[0].mname||mname(g[0].label),amount:r2(nm>=2?avg:amts[amts.length-1]),cat:c,last:last,next:new Date(new Date(last).setMonth(new Date(last).getMonth()+1))});
  }
 });
 // money in, payday
 var ins=st.filter(function(e){return e.type==='income'&&!/refund|reversal|cashback|returned/i.test(e.label||'')});
 var sal=ins.filter(function(e){return RX.income.test((e.label||'').toLowerCase())});
 if(!sal.length)sal=ins.filter(function(e){return /received|transfer from|\bfrom\b|deposit|credit transfer|inward/i.test(e.label||'')});
 if(!sal.length&&ins.length){var big=ins.slice().sort(function(x,y){return y.amount-x.amount})[0];if(big.amount>=300)sal=[big]}
 var income=sal.length?r2(sum(sal.map(function(e){return e.amount}))/Math.max(1,Object.keys(sal.reduce(function(o,e){var d=new Date(e.ts);o[d.getFullYear()+'-'+d.getMonth()]=1;return o},{})).length)):0;
 var payday=sal.length?Math.min(28,new Date(sal.slice().sort(function(x,y){return y.amount-x.amount})[0].ts).getDate()):0;
 // leaks and habits
 var del=w.list.filter(function(e){return K.catKey(e.cat)==='delivery'}),coffee=w.list.filter(function(e){return /coffee|cafe|café|starbucks|costa|tim hortons|arabica|caribou|dunkin|karak|chai/i.test(e.label||'')}),tiny=w.list.filter(function(e){return e.amount<20}),fees=w.list.filter(function(e){return K.catKey(e.cat)==='fees'});
 var wd=[0,0,0,0,0,0,0],wdn=[0,0,0,0,0,0,0];w.list.forEach(function(e){wd[new Date(e.ts).getDay()]+=e.amount});
 var daysSpan=Math.max(7,Math.round((w.to-w.from)/DAY)+1);for(var i=0;i<daysSpan;i++){wdn[new Date(w.from+i*DAY).getDay()]++}
 var wavg=wd.map(function(x,i){return wdn[i]?x/wdn[i]:0}),peak=wavg.indexOf(Math.max.apply(null,wavg)),avgDay=total/daysSpan;
 var streaming=subs.filter(function(s){return /netflix|shahid|osn|disney|prime|starz|youtube|tod|crunchyroll/i.test(s.n)});
 return{w:w,total:total,avgDay:avgDay,byCat:byCat,byMerch:byMerch,subs:subs,bnpl:bnpl,income:income,payday:payday,ins:ins,
  del:{n:del.length,total:sum(del.map(function(e){return e.amount}))},coffee:{n:coffee.length,total:sum(coffee.map(function(e){return e.amount}))},tiny:{n:tiny.length,total:sum(tiny.map(function(e){return e.amount}))},fees:sum(fees.map(function(e){return e.amount})),
  peak:peak,peakAvg:wavg[peak],wavg:wavg,streaming:streaming,hasData:w.list.length>0};
}
K.analyze=analyze;
function catStats(a,cat){var w=windowed(a,30),l=w.list.filter(function(e){return K.catKey(e.cat)===cat});return{n:l.length,total:sum(l.map(function(e){return e.amount}))}}
K.catStats=catStats;
var WD=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];

/* ---------- ways to pay less (used by Home and Deals) ---------- */
function tips(a,an){
 var out=[];if(!an.hasData)return out;var m=an.w.months;
 if(an.del.total/m>120)out.push({icon:'delivery',title:t('Delivery')+': AED '+fmt0(an.del.total/m)+' '+t('a month'),body:t('You ordered')+' '+an.del.n+' '+t('times. Compare the full checkout price across apps before you order (Better prices, below), and check if a delivery subscription pays off for you.'),save:r2(an.del.total/m*.15),act:'deal-compare'});
 if(an.coffee.n>=6)out.push({icon:'eat',title:an.coffee.n+' '+t('coffees')+' · AED '+fmt0(an.coffee.total),body:t('Making half of them at home would keep about')+' AED '+fmt0(an.coffee.total/m/2)+' '+t('a month in your pocket.'),save:r2(an.coffee.total/m/2)});
 if(an.streaming.length>=2)out.push({icon:'subs',title:an.streaming.length+' '+t('streaming services'),body:t('You pay for')+' '+an.streaming.map(function(s){return esc(s.n)}).join(', ')+': AED '+fmt0(sum(an.streaming.map(function(s){return s.amount}))*12)+' '+t('a year. Keep one, rotate the rest month by month.'),save:r2(sum(an.streaming.map(function(s){return s.amount}))-Math.max.apply(null,an.streaming.map(function(s){return s.amount}))),act:'seg-bills'});
 if(an.fees>0)out.push({icon:'fees',title:t('Bank fees')+': AED '+fmt(an.fees),body:t('Fees and charges leave your account for nothing. Ask your bank which fees you can avoid, or look at a no-fee account.'),save:r2(an.fees/m)});
 if(an.tiny.n>=12)out.push({icon:'other',title:an.tiny.n+' '+t('small spends under AED 20'),body:t('They added up to')+' AED '+fmt0(an.tiny.total)+'. '+t('Tiny spends are where money disappears. Try the 24-hour rule for anything you didn\'t plan.')});
 if((an.byCat.transport||0)/m>250)out.push({icon:'transport',title:t('Transport')+': AED '+fmt0((an.byCat.transport||0)/m)+' '+t('a month'),body:t('For regular trips, compare a Nol card on metro and bus with ride-hailing. Even two trips a week add up.')});
 out.push({icon:'edu',title:t('Student discounts'),body:t('Always ask for a student price, and check student discount apps such as SmartPocket for verified UAE offers before you pay full price.')});
 return out;
}
K.tips=tips;

/* ---------- import screen (also used in setup) ---------- */
K.V.importScreen=function(a,setup){
 var im=ui.imp||{status:'idle'},body='';
 if(im.status==='reading')body='<div class="card" style="margin-top:18px;text-align:center"><div style="display:flex;justify-content:center">'+K.sanam('wink',40,110,'bob')+'</div><p style="font-weight:700;margin-top:10px">'+t('Reading your statement…')+'</p><p class="mut" style="font-size:13px;margin-top:4px">'+(im.ai?t('Sanam is reading it with AI. This can take up to a minute.'):t('This happens on your phone.'))+'</p></div>';
 else if(im.status==='done'){
  var rows=im.rows,out=rows.filter(function(r){return r.amt<0}),inn=rows.filter(function(r){return r.amt>0});
  var from=Math.min.apply(null,rows.map(function(r){return +r.d})),to=Math.max.apply(null,rows.map(function(r){return +r.d}));
  body='<div class="card" style="margin-top:18px"><div style="display:flex;gap:12px;align-items:center">'+K.sanam('celebrate',55,80)+'<div><p style="font-weight:700;font-size:17px">'+rows.length+' '+t('transactions found')+'</p><p class="mut" style="font-size:13px;margin-top:2px">'+K.dshort(from)+' – '+K.dshort(to)+(im.name?' · '+esc(im.name):'')+'</p></div></div>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px"><div class="card" style="background:var(--s2);border:0;padding:12px"><p class="mut" style="font-size:12px">'+t('Money out')+'</p><p class="num" style="font-size:20px;color:#FF6B6B">AED '+fmt0(-sum(out.map(function(r){return r.amt})))+'</p></div><div class="card" style="background:var(--s2);border:0;padding:12px"><p class="mut" style="font-size:12px">'+t('Money in')+'</p><p class="num" style="font-size:20px;color:#3DDC97">AED '+fmt0(sum(inn.map(function(r){return r.amt})))+'</p></div></div>'+
  '<div style="margin-top:12px">'+rows.slice(0,5).map(function(r){return '<div class="row"><span class="ico">'+ic(K.cat(r.cat).i,K.cat(r.cat).c,18)+'</span><div class="grow"><p style="font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(mname(r.desc))+'</p><p class="mut" style="font-size:12px">'+K.dshort(r.d)+' · '+t(K.cat(r.cat).n)+'</p></div><span class="num" style="color:'+(r.amt<0?'#FF6B6B':'#3DDC97')+'">'+(r.amt<0?'−':'+')+fmt(Math.abs(r.amt))+'</span></div>'}).join('')+(rows.length>5?'<p class="mut" style="font-size:12px;margin-top:6px">+ '+(rows.length-5)+' '+t('more')+'</p>':'')+'</div>'+
  '<p class="mut" style="font-size:12px;margin-top:10px;line-height:1.4">'+(im.ai?t('Sanam read this with AI, so please check the numbers. Account, card and phone numbers were removed.'):t('Account, card and phone numbers were removed. Nothing left your phone.'))+'</p></div>'+
  '<button class="btn" style="margin-top:14px" data-a="imp-save">'+(setup?t('Build my plan from this'):t('Add to Khabbi'))+'</button><button class="btn2" style="margin-top:10px" data-a="imp-reset">'+t('Choose another file')+'</button>';
 }else{
  body=(im.status==='error'?'<div class="card" style="margin-top:16px;border-color:#5A2A2C;background:#1E1214"><p style="color:#FF9C9C;font-size:14px;line-height:1.45">'+esc(im.error)+'</p>'+(im.scanned&&ui.impFile?'<p class="tx2" style="font-size:13px;line-height:1.45;margin-top:10px">'+t('Sanam can read it with AI instead. The picture of your statement is sent to Claude to read it, so it can see what\'s on it. Khabbi still removes account, card and phone numbers before saving.')+'</p><button class="btn" style="margin-top:12px" data-a="imp-ai">'+ic(I.bolt,'#0B0E11',18)+t('Let Sanam read it with AI')+'</button>':'')+'</div>':'')+
  '<label class="drop" style="margin-top:18px"><input type="file" id="stmt-file" accept=".pdf,.csv,.xlsx,.xls,.txt,.tsv,image/*" class="sr">'+ic(I.upload,'#FFC83D',30)+'<b>'+t('Choose your statement')+'</b><span>'+t('PDF, CSV, Excel or a photo, from any UAE bank or wallet')+'</span></label>'+
  '<button class="btn2" style="margin-top:12px" data-a="imp-sample">'+ic(I.bolt,'#EAECEF',18)+'&nbsp;'+t('Try a sample statement (made-up numbers)')+'</button>'+
  '<div class="card" style="margin-top:16px"><p style="font-weight:700;font-size:14px">'+t('How to get it')+'</p><p class="tx2" style="font-size:13px;line-height:1.5;margin-top:6px">'+t('In your bank or wallet app (e& money, Wio, Liv, ENBD, ADCB, FAB and others), open "Statements", pick last month and download it. The PDF they give you works. A screenshot works too.')+'</p></div>'+
  '<p class="mut" style="font-size:12px;margin-top:12px;line-height:1.45">'+ic(I.shield,'#8B949E',14)+' '+t('Your statement is read on your phone. Khabbi removes account and card numbers and never asks for your bank login.')+'</p>';
 }
 var top='<div class="top">'+(setup?'<span></span>':K.backBtn('imp-close'))+'<span class="mut" style="font-size:13px;font-weight:600">'+(setup?t('Fastest setup'):'')+'</span></div>';
 return '<div class="pad" style="padding-bottom:30px">'+top+(im.status==='done'?'':K.talk('happy',t('Give me last month\'s statement and I\'ll learn your habits: your payday, bills, subscriptions, pay-later plans and money leaks. Then I\'ll build your plan for you.'),45,86))+
 '<h1 style="font-size:26px;margin-top:20px">'+t('Add last month\'s statement')+'</h1>'+body+
 (setup&&im.status!=='done'?'<div style="text-align:center;margin-top:10px"><button class="link" data-a="imp-skip">'+t('Skip, I\'ll type it in myself')+'</button></div>':'')+'</div>';
};
function sampleRows(){
 var now=new Date(),y=now.getFullYear(),m=now.getMonth()-1,rows=[],d=function(day){return new Date(y,m,day,12)};
 var add=function(day,desc,amt){rows.push({d:d(day),desc:desc,amt:amt,bal:NaN})};
 add(1,'SALARY CREDIT ACME TRADING',3200);add(1,'DU MOBILE POSTPAID',-125);add(2,'NETFLIX.COM',-39);add(2,'SHAHID VIP',-30);add(3,'TALABAT DUBAI',-48.5);add(3,'STARBUCKS MALL OF EMIRATES',-22);
 add(4,'CAREEM RIDE',-27);add(5,'CARREFOUR CITY CENTRE',-186.3);add(5,'TABBY PAYMENT',-112.5);add(6,'TIM HORTONS',-14);add(7,'DELIVEROO',-61);add(8,'GYMNATION',-99);add(8,'NOL TOP UP RTA',-50);
 add(9,'TALABAT DUBAI',-39);add(10,'ZARA DUBAI MALL',-219);add(11,'STARBUCKS',-24);add(12,'VOX CINEMAS',-55);add(12,'ANGHAMI PLUS',-22);add(13,'TALABAT DUBAI',-72);add(14,'ENOC PETROL',-80);
 add(15,'SPOTIFY',-21.99);add(15,'TAMARA PAYMENT',-95);add(16,'KARAK HOUSE',-6);add(16,'COSTA COFFEE',-19);add(17,'NOON.COM',-143);add(18,'CAREEM RIDE',-33);add(18,'SERVICE FEE',-26.25);
 add(19,'LULU HYPERMARKET',-142.6);add(20,'TALABAT DUBAI',-44);add(21,'ATM CASH WITHDRAWAL',-200);add(21,'STARBUCKS',-23);add(22,'SHAWARMA STATION',-18);add(23,'DELIVEROO',-57.5);
 add(24,'APPLE.COM/BILL',-10.99);add(25,'CAREEM RIDE',-41);add(26,'TALABAT DUBAI',-52);add(27,'TIM HORTONS',-15);add(27,'PHARMACY LIFE',-38);add(28,'REFUND NOON.COM',43);
 return rows;
}
var TAGS=/\b(food and drink|other retailers|entertainment|petrol|travel|services|mail\/telephone\/preauth)\b/ig;
function tidy(d){var had=/mail\/telephone/i.test(d);d=d.replace(TAGS,' ');if(had)d=d.replace(/\border\b/i,' ');var mt=d.match(/money transfer/ig);if(mt&&mt.length>1){var i=d.toLowerCase().lastIndexOf('money transfer');d=d.slice(0,i)+d.slice(i+14)}return d.replace(/\s+-\s+/g,' - ').replace(/\s+/g,' ').trim()}
function prepare(rows){var a=K.acct();return rows.filter(function(r){return r.d&&isFinite(r.amt)}).sort(function(x,y){return x.d-y.d}).map(function(r){r.cat=guessCat(r.desc,r.amt,a);r.desc=tidy(r.desc)||r.desc;return r})}
K.changes.push(function(el){
 if(el.id==='stmt-file'&&el.files&&el.files[0]){var f=el.files[0];ui.imp={status:'reading'};K.render();
  readFile(f).then(function(rows){rows=prepare(rows);if(!rows.length)throw Error(t('I couldn\'t find any transactions in that file. Try the CSV or Excel version from your bank app.'));ui.imp={status:'done',rows:rows,name:f.name};K.render()})
  .catch(function(e){console.error(e);ui.impFile=e&&e.scanned?f:null;ui.imp={status:'error',error:e&&e.message?e.message:String(e),scanned:!!(e&&e.scanned)};K.render()});}
});
var A=K.A;
function toJpeg(src,max){return new Promise(function(res,rej){var img=new Image();img.onload=function(){var sc=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cv.toBlob(function(b){b?res(b):rej(Error('image'))},'image/jpeg',.85)};img.onerror=function(){rej(Error(t('I couldn\'t open that picture. Try a JPG or PNG screenshot.')))};img.src=URL.createObjectURL(src)})}
function pdfImages(file){return(pdfLib?Promise.resolve(pdfLib):import('./pdf.mjs').then(function(m){m.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',location.href).href;pdfLib=m;return m})).then(function(pdf){return file.arrayBuffer().then(function(b){return pdf.getDocument({data:new Uint8Array(b),isEvalSupported:false}).promise}).then(function(doc){var out=[],n=Math.min(doc.numPages,5),chain=Promise.resolve();for(var p=1;p<=n;p++)(function(p){chain=chain.then(function(){return doc.getPage(p).then(function(pg){var vp=pg.getViewport({scale:1}),sc=Math.min(2,1600/Math.max(vp.width,vp.height)),v2=pg.getViewport({scale:sc}),cv=document.createElement('canvas');cv.width=Math.round(v2.width);cv.height=Math.round(v2.height);return pg.render({canvasContext:cv.getContext('2d'),viewport:v2}).promise.then(function(){return new Promise(function(r){cv.toBlob(function(b){out.push(b);r()},'image/jpeg',.85)})})})})})(p);return chain.then(function(){return out})})})}
A['imp-ai']=function(){var f=ui.impFile;if(!f)return;ui.imp={status:'reading',ai:true};K.render();
 var useS=(window.claude&&window.claude.use?Promise.resolve(window.claude.use('sample')):Promise.resolve(null)).catch(function(){return null});
 useS.then(function(sample){if(!sample)throw Error(t('AI reading isn\'t available here. Download a text PDF, CSV or Excel file from your bank app instead.'));
  return Promise.resolve(sample.limits?sample.limits():{images:true}).then(function(lim){if(lim&&lim.images===false)throw Error(t('AI reading isn\'t available here. Download a text PDF, CSV or Excel file from your bank app instead.'));
   var isPdf=/pdf$/i.test(f.name)||f.type==='application/pdf';return(isPdf?pdfImages(f):toJpeg(f,1800).then(function(b){return[b]})).then(function(imgs){
    var prompt='These images are pages of a bank or wallet statement from the UAE. Read every transaction row in the transactions table. Return JSON only: {"transactions":[{"date":"YYYY-MM-DD","description":"merchant or transfer text","amount":number}]}. amount is negative for money out (purchases, transfers out, fees) and positive for money in (salary, money received, refunds, reversals). Use the amount column, not the balance or rewards column. Skip opening/closing balance, totals and headers. Never include account numbers, IBANs, card numbers or phone numbers in descriptions. Dates in the UAE are usually day/month/year.';
    return sample.json(prompt,{images:imgs,modelTier:'default'});
   });
  });
 }).then(function(v){var list=(v&&v.transactions)||(Array.isArray(v)?v:[]);var rows=list.map(function(x){var d=pdate(x.date)||pdate(String(x.date||'').split('-').reverse().join('/'));return{d:d,desc:clean(x.description||''),amt:+x.amount,bal:NaN}}).filter(function(r){return r.d&&isFinite(r.amt)&&r.amt!==0});
  rows=prepare(rows);if(!rows.length)throw Error(t('I couldn\'t find any transactions in that file. Try the CSV or Excel version from your bank app.'));ui.imp={status:'done',rows:rows,name:f.name,ai:true};ui.impFile=null;K.render()})
 .catch(function(e){console.warn(e);ui.imp={status:'error',error:e&&e.message?e.message:t('Sanam couldn\'t read it. Try again, or use a text PDF, CSV or Excel file.')};K.render()})};
A['imp-sample']=function(){ui.imp={status:'done',rows:prepare(sampleRows()),name:t('Sample statement')};K.render()};
A['imp-reset']=function(){ui.imp={status:'idle'};K.render()};
A['imp-skip']=function(){ui.imp=null;K.go(function(){ui.step=1})};
A['imp-close']=function(){ui.imp=null;K.go(function(){ui.sheet=null;ui.importing=false})};
A['open-import']=function(){ui.imp={status:'idle'};K.go(function(){ui.importing=true})};
A['imp-save']=function(){
 var a=K.acct(),rows=ui.imp.rows,have={};(a.entries||[]).forEach(function(e){if(e.hash)have[e.hash]=1});var added=0,manual=(a.entries||[]).filter(function(e){return e.src!=='stmt'&&!e.hash&&(e.type==='spend'||e.type==='income')});
 rows.forEach(function(r){var hash=+r.d+'|'+r.amt+'|'+r.desc.slice(0,20);if(have[hash])return;have[hash]=1;
  var twin=manual.filter(function(e){return !e.hash&&e.type===(r.amt<0?'spend':'income')&&Math.abs(e.amount-Math.abs(r.amt))<0.01&&Math.abs(e.ts-(+r.d))<3*DAY})[0];if(twin){twin.hash=hash;return} // already added by hand
  added++;
  K.addEntry({type:r.amt<0?'spend':'income',amount:r2(Math.abs(r.amt)),cat:r.cat,label:r.desc,mkey:mkey(r.desc),mname:mname(r.desc),src:'stmt',hash:hash,ts:+r.d,time:!!r.time})});
 a.imports=(a.imports||[]).concat([{at:Date.now(),name:ui.imp.name||'',n:added}]);K.save();
 var an=analyze(a);
 if(!a.plan){ // fill the setup from what we learned
  var o=K.obDraft(a);o.fromStatement=true;if(an.income)o.income=String(Math.round(an.income));if(an.payday)o.payday=String(an.payday);
  var bills=[];an.subs.forEach(function(s){bills.push({name:s.n,amount:String(s.amount),paid:false})});
  if(bills.length)o.bills=bills;
  ui.imp=null;K.celebrate(t('I learned a lot from that! I filled in your plan. Check it\'s right.'));K.go(function(){ui.step=1});return;
 }
 ui.imp=null;ui.importing=false;ui.tab='money';ui.moneySeg='insights';K.celebrate(t('Got it! I learned from')+' '+added+' '+t('transactions. Here\'s what I found.'));K.go(function(){});
};

/* ---------- Money tab ---------- */
K.V.tab_money=function(a,c){
 if(ui.importing)return K.V.importScreen(a,false);
 var s=ui.moneySeg;
 return '<div class="top"><h1 style="font-size:24px">'+t('Money')+'</h1><button class="chip" data-a="open-import">'+ic(I.upload,'#B7BDC6',14)+t('Statement')+'</button></div>'+
 '<div style="margin-top:14px;overflow-x:auto">'+K.seg('moneySeg',s,[['feed','Feed'],['insights','Insights'],['bills','Bills'],['deals','Deals']])+'</div>'+
 ({feed:K.V.feed,insights:vInsights,bills:vBills,deals:vDeals})[s](a,c);
};
function catBars(an){
 var keys=Object.keys(an.byCat).sort(function(x,y){return an.byCat[y]-an.byCat[x]}),max=an.byCat[keys[0]]||1;
 return keys.slice(0,7).map(function(k){var cc=K.cat(k);return '<button class="row" data-a="cat-filter" data-c="'+k+'" style="width:100%;background:none;border-left:0;border-right:0;border-bottom:0;color:inherit;cursor:pointer;text-align:left"><span class="ico">'+ic(cc.i,cc.c,18)+'</span><div class="grow"><div style="display:flex;justify-content:space-between"><span style="font-weight:600;font-size:14px">'+t(cc.n)+'</span><span class="num" style="font-size:14px">AED '+fmt0(an.byCat[k])+'</span></div><div class="bar" style="margin-top:6px;height:6px"><i style="width:'+Math.round(an.byCat[k]/max*100)+'%;background:'+cc.c+'"></i></div></div></button>'}).join('');
}
function vInsights(a,c){
 var an=analyze(a);
 if(!an.hasData)return '<div class="card" style="margin-top:16px;text-align:center"><div style="display:flex;justify-content:center">'+K.sanam('wink',40,120)+'</div><p style="font-weight:700;margin-top:10px">'+t('Nothing to learn from yet')+'</p><p class="tx2" style="font-size:14px;margin-top:6px;line-height:1.45">'+t('Add last month\'s statement and I\'ll show you where your money goes, your subscriptions and your money leaks.')+'</p><button class="btn" style="margin-top:14px" data-a="open-import">'+ic(I.upload,'#0B0E11',18)+t('Add statement')+'</button></div>';
 var merch=Object.keys(an.byMerch).map(function(k){return an.byMerch[k]}).filter(function(m){return m.cat!=='jamiya'}).sort(function(x,y){return y.total-x.total}).slice(0,5);
 var learned=[];
 if(an.payday)learned.push(t('Your money usually comes in on the')+' <b>'+K.nth(an.payday)+'</b>.');
 learned.push(t('You spend about')+' <b>AED '+fmt0(an.avgDay)+' '+t('a day')+'</b>; '+t('most on')+' <b>'+t(WD[an.peak])+'</b> (AED '+fmt0(an.peakAvg)+').');
 if(an.subs.length)learned.push(t('I found')+' <b>'+an.subs.length+' '+t('repeating payments')+'</b> '+t('worth')+' AED '+fmt0(sum(an.subs.map(function(s){return s.amount})))+' '+t('a month.'));
 if(Object.keys(an.bnpl).length)learned.push(t('You\'re paying back')+' <b>'+Object.keys(an.bnpl).length+' '+t('pay-later plan(s)')+'</b>.');
 var tp=tips(a,an).slice(0,3);
 return '<div class="card" style="margin-top:16px"><p class="mut" style="font-size:12px">'+t('Money X-ray')+' · '+K.dshort(an.w.from)+' – '+K.dshort(an.w.to)+'</p><p class="num" style="font-size:30px;margin-top:4px">AED '+fmt0(an.total)+'</p><p class="mut" style="font-size:13px">'+t('spent in')+' '+an.w.list.length+' '+t('payments')+'</p>'+
 '<div style="margin-top:10px">'+catBars(an)+'</div></div>'+
 (K.patternInsights?K.patternInsights(a,c,an):'')+'<h2 style="font-size:18px;margin-top:20px">'+t('What Sanam learned')+'</h2>'+K.talk('wink',learned.join('<br>'),K.hump(c),70)+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Top places')+'</h2><div class="card" style="margin-top:10px;padding:4px 16px">'+merch.map(function(m){var cc=K.cat(m.cat);return '<div class="row"><span class="ico">'+ic(cc.i,cc.c,18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+esc(m.n)+'</p><p class="mut" style="font-size:12px">'+m.count+' '+t('times')+'</p></div><span class="num">AED '+fmt0(m.total)+'</span></div>'}).join('')+'</div>'+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Money leaks')+'</h2><button class="link" data-a="seg" data-n="moneySeg" data-v="deals">'+t('All tips')+'</button></div>'+tp.map(tipCard).join('')+
 '<p class="mut" style="font-size:12px;margin-top:14px;line-height:1.4">'+t('Wrong category? Tap a payment in Feed to fix it. I\'ll remember for next time.')+'</p>';
}
function tipCard(x){var cc=K.cat(x.icon);return '<div class="card" style="margin-top:10px;display:flex;gap:12px"><span class="ico">'+ic(cc.i,cc.c,18)+'</span><div class="grow"><p style="font-weight:700;font-size:15px">'+x.title+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:4px">'+x.body+'</p>'+(x.save?'<p style="margin-top:8px"><span class="pill up">'+t('Could keep')+' ~AED '+fmt0(x.save)+'/'+t('mo')+'</span></p>':'')+(x.act==='deal-compare'?'<button class="link" data-a="deal-compare" style="padding:8px 0 0">'+t('Compare prices')+' →</button>':'')+'</div></div>'}
K.tipCard=tipCard;

/* ---------- Bills: subscriptions, trials, pay-later ---------- */
function subsList(a){
 var an=analyze(a),saved=a.subs||{},list=an.subs.map(function(s){var st=saved[s.key]||{};return Object.assign({},s,st,{key:s.key})});
 Object.keys(saved).forEach(function(k){if(saved[k].manual&&!list.some(function(s){return s.key===k}))list.push(Object.assign({key:k},saved[k]))});
 return list;
}
K.subsList=subsList;
function vBills(a,c){
 var subs=subsList(a),active=subs.filter(function(s){return s.status!=='cancel'}),cancelled=subs.filter(function(s){return s.status==='cancel'});
 var monthly=sum(active.map(function(s){return s.amount})),savedYr=sum(cancelled.map(function(s){return s.amount}))*12;
 var plans=(a.bnpl||[]),open=plans.filter(function(b){return b.paid<b.count}),left=sum(open.map(function(b){return(b.count-b.paid)*b.total/b.count}));
 var trials=(a.trials||[]).filter(function(x){return !x.done});
 var found=Object.keys(analyze(a).bnpl).map(function(k){return analyze(a).bnpl[k]}).filter(function(b){return !plans.some(function(p){return p.provider.toLowerCase().indexOf(b.n.toLowerCase().split(' ')[0])>-1})});
 var foundHtml=found.map(function(b){return '<div class="card" style="margin-top:10px;border-color:#4A2A55"><p style="font-weight:700">'+t('Found')+' '+esc(b.n)+' '+t('payments')+'</p><p class="mut" style="font-size:13px;margin-top:4px">'+b.count+' × AED '+fmt(b.amount)+' '+t('in your statement. Add the plan so I can keep money aside for the next ones.')+'</p><button class="btn2" style="margin-top:10px;min-height:42px;font-size:14px" data-a="bnpl-found" data-p="'+esc(b.n.split(' ')[0])+'" data-amt="'+b.amount+'" data-last="'+b.last+'" data-n="'+b.count+'">'+t('Add this plan')+'</button></div>'}).join('');
 var bnplHtml=open.length?open.map(function(b){var next=+b.start+b.paid*(b.every||30)*DAY,per=r2(b.total/b.count),soon=next-Date.now()<3*DAY;return '<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px"><div><p style="font-weight:700">'+esc(b.provider)+' · '+esc(b.item)+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+t('Payment')+' '+(b.paid+1)+' '+t('of')+' '+b.count+' · '+t('due')+' '+K.dshort(next)+'</p></div><span class="num" style="font-weight:700'+(soon?';color:#FFC83D':'')+'">AED '+fmt(per)+'</span></div>'+
  '<div style="margin-top:10px">'+K.bar(b.paid/b.count,'#F5A3FF')+'</div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="min-height:42px;font-size:14px" data-a="bnpl-pay" data-id="'+b.id+'">'+t('I paid this one')+'</button><button class="btn2" style="min-height:42px;width:auto;padding:0 14px;font-size:14px" data-a="bnpl-del" data-id="'+b.id+'" aria-label="'+t('Remove plan')+'">'+ic(I.x,'#8B949E',16)+'</button></div></div>'}).join(''):'<p class="mut" style="font-size:14px;margin-top:8px">'+t('No pay-later plans. Nice.')+'</p>';
 return '<div class="card" style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><p class="mut" style="font-size:12px">'+t('Subscriptions')+'</p><p class="num" style="font-size:22px">AED '+fmt0(monthly)+'<span class="mut" style="font-size:13px">/'+t('mo')+'</span></p><p class="mut" style="font-size:12px">AED '+fmt0(monthly*12)+' '+t('a year')+'</p></div><div><p class="mut" style="font-size:12px">'+t('Pay later left')+'</p><p class="num" style="font-size:22px;color:'+(open.length>=3?'#FF6B6B':'#EAECEF')+'">AED '+fmt0(left)+'</p><p class="mut" style="font-size:12px">'+open.length+' '+t('plans')+'</p></div></div>'+
 (open.length>=3?K.talk('worried',t('That\'s')+' '+open.length+' '+t('pay-later plans at once. Stacking them is how people get stuck. Let\'s finish these before starting a new one.'),K.hump(c),70):'')+
 (savedYr>0?'<p style="margin-top:12px"><span class="pill up">'+ic(I.check,'#3DDC97',14)+'&nbsp;'+t('Cancelling saves you')+' AED '+fmt0(savedYr)+' '+t('a year')+'</span></p>':'')+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Subscriptions')+'</h2><button class="link" data-a="sheet" data-s="sub-add">+ '+t('Add')+'</button></div>'+
 (subs.length?'<div class="card" style="margin-top:10px;padding:4px 16px">'+subs.map(function(s){var cc=K.cat(s.cat||'subs'),off=s.status==='cancel';return '<div class="row" style="opacity:'+(off?.55:1)+'"><span class="ico">'+ic(cc.i,cc.c,18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px'+(off?';text-decoration:line-through':'')+'">'+esc(s.n)+'</p><p class="mut" style="font-size:12px">AED '+fmt(s.amount)+'/'+t('mo')+(s.next&&!off?' · '+t('next')+' ~'+K.dshort(s.next):'')+'</p></div><button class="chip'+(off?' on':'')+'" data-a="sub-toggle" data-k="'+esc(s.key)+'" aria-pressed="'+off+'">'+(off?t('Cancelled'):t('Cancel it'))+'</button></div>'}).join('')+'</div>':'<p class="mut" style="font-size:14px;margin-top:8px">'+t('Add a statement and I\'ll find them for you.')+'</p>')+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Free trials')+'</h2><button class="link" data-a="sheet" data-s="trial-add">+ '+t('Add')+'</button></div>'+
 (trials.length?trials.map(function(x){var dl=Math.ceil((x.end-Date.now())/DAY);return '<div class="card" style="margin-top:10px;display:flex;gap:10px;align-items:center"><span class="ico">'+ic(I.clock,dl<=2?'#FFC83D':'#B7BDC6',18)+'</span><div class="grow"><p style="font-weight:600">'+esc(x.name)+'</p><p class="mut" style="font-size:12px">'+(dl>0?t('Starts charging in')+' '+dl+' '+t('days'):t('Charging now'))+(x.price?' · AED '+fmt(x.price):'')+'</p></div><button class="chip" data-a="trial-done" data-id="'+x.id+'">'+t('Done')+'</button></div>'}).join(''):'<p class="mut" style="font-size:14px;margin-top:8px">'+t('Add a free trial and I\'ll remind you 2 days before it charges.')+'</p>')+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Pay later (Tabby, Tamara…)')+'</h2><button class="link" data-a="sheet" data-s="bnpl-add">+ '+t('Add')+'</button></div>'+foundHtml+bnplHtml+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Monthly bills')+'</h2><button class="link" data-a="sheet" data-s="bills">'+t('Update')+'</button></div><div class="card" style="margin-top:10px;padding:4px 16px">'+a.plan.bills.map(function(b){return '<div class="row"><span class="ico">'+ic(K.isPaid(b,c)?I.check:I.bill,K.isPaid(b,c)?'#3DDC97':'#B7BDC6',18)+'</span><p class="grow" style="font-weight:600;font-size:14px">'+esc(b.name)+'</p><span class="num">AED '+fmt(b.amount)+'</span></div>'}).join('')+(a.plan.bills.length?'':'<p class="mut" style="padding:12px 0;font-size:14px">'+t('No bills in your plan.')+'</p>')+'</div>';
}

/* ---------- Deals ---------- */
function vDeals(a,c){
 var an=analyze(a),tp=tips(a,an),deals=(a.deals||[]).slice().sort(function(x,y){return(x.expires||9e15)-(y.expires||9e15)}),savedTotal=r2(sum((a.dealLog||[]).map(function(x){return x.saved})));
 var cmp=ui.cmp||(ui.cmp={item:'',rows:[{n:'Talabat',p:'',f:'',v:''},{n:'Deliveroo',p:'',f:'',v:''},{n:'Careem',p:'',f:'',v:''}]});
 return finder(a,an)+'<div class="card" style="margin-top:16px;display:flex;gap:12px;align-items:center">'+K.sanam(savedTotal>0?'celebrate':'wink',K.hump(c),70)+'<div><p class="mut" style="font-size:12px">'+t('Saved with Deal radar')+'</p><p class="num" style="font-size:26px;color:#3DDC97">AED '+fmt(savedTotal)+'</p></div></div>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Better prices')+'</h2><p class="mut" style="font-size:13px;margin-top:4px;line-height:1.4">'+t('Same order, different apps. Type what each checkout shows, fees and vouchers included.')+'</p>'+
 '<div class="card" style="margin-top:10px" id="cmp"><label class="field" style="margin-top:0"><span>'+t('What are you ordering?')+'</span><input class="inp" data-cmp="item" maxlength="40" placeholder="'+t('e.g. Burger meal')+'" value="'+esc(cmp.item)+'"></label>'+
 cmp.rows.map(function(r,i){return '<div style="margin-top:12px"><input class="inp" data-cmpr="'+i+'" data-k="n" value="'+esc(r.n)+'" aria-label="'+t('App name')+'" style="height:40px;font-weight:700;background:transparent;border:0;padding:0"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px"><input class="inp num" data-cmpr="'+i+'" data-k="p" inputmode="decimal" placeholder="'+t('Items')+'" aria-label="'+t('Items price')+' '+esc(r.n)+'" value="'+esc(r.p)+'" style="height:44px"><input class="inp num" data-cmpr="'+i+'" data-k="f" inputmode="decimal" placeholder="'+t('Fees')+'" aria-label="'+t('Delivery and service fees')+' '+esc(r.n)+'" value="'+esc(r.f)+'" style="height:44px"><input class="inp num" data-cmpr="'+i+'" data-k="v" inputmode="decimal" placeholder="'+t('Voucher')+'" aria-label="'+t('Voucher or discount')+' '+esc(r.n)+'" value="'+esc(r.v)+'" style="height:44px"></div></div>'}).join('')+
 '<div id="cmp-out" style="margin-top:14px">'+cmpOut()+'</div></div>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Ways you could pay less')+'</h2>'+(an.hasData?'':'<p class="mut" style="font-size:13px;margin-top:4px">'+t('Add a statement for tips based on your own spending.')+'</p>')+tp.map(tipCard).join('')+
 '<div class="card" style="margin-top:10px"><p style="font-weight:700;font-size:15px">'+t('Is a delivery subscription worth it?')+'</p><p class="tx2" style="font-size:13px;margin-top:4px">'+t('Type the plan price from the app and the delivery fee you usually pay.')+'</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><input class="inp num" id="be-price" inputmode="decimal" placeholder="'+t('Plan / month')+'" aria-label="'+t('Plan price per month')+'" style="height:44px"><input class="inp num" id="be-fee" inputmode="decimal" placeholder="'+t('Usual fee')+'" aria-label="'+t('Usual delivery fee')+'" style="height:44px"></div><p id="be-out" class="tx2" style="font-size:13px;margin-top:10px;line-height:1.45">'+(an.del.n?t('You ordered')+' '+an.del.n+' '+t('times last month.'):'')+'</p></div>'+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('My deals')+'</h2><button class="link" data-a="sheet" data-s="deal-add">+ '+t('Save a deal')+'</button></div>'+
 (deals.length?deals.map(function(d){var dl=d.expires?Math.ceil((d.expires-Date.now())/DAY):null;return '<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:10px"><div class="grow"><p style="font-weight:700">'+esc(d.title)+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+esc(d.where||'')+(dl!=null?' · '+(dl>0?t('ends in')+' '+dl+' '+t('days'):t('ended')):'')+' · '+t('saved')+' '+K.dshort(d.at)+'</p></div>'+(d.saving?'<span class="pill up">−AED '+fmt0(d.saving)+'</span>':'')+'</div>'+(d.link?'<a href="'+esc(d.link)+'" target="_blank" rel="noopener noreferrer" style="font-size:13px;display:inline-block;margin-top:8px">'+t('Open deal')+' ↗</a>':'')+'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="min-height:42px;font-size:14px" data-a="deal-use" data-id="'+d.id+'">'+t('I used it')+'</button><button class="btn2" style="min-height:42px;width:auto;padding:0 14px" data-a="deal-del" data-id="'+d.id+'" aria-label="'+t('Delete deal')+'">'+ic(I.x,'#8B949E',16)+'</button></div></div>'}).join(''):'<p class="mut" style="font-size:14px;margin-top:8px;line-height:1.45">'+t('Seen a good offer on Smiles, Careem, The Entertainer or a student app? Save it here and I\'ll remind you before it ends.')+'</p>')+
 '<p class="mut" style="font-size:12px;margin-top:14px;line-height:1.4">'+t('Khabbi doesn\'t invent prices. Every number here is one you typed or one from your own statement.')+'</p>';
}
function topPlaces(an){return Object.keys(an.byMerch).map(function(k){return an.byMerch[k]}).filter(function(m){return ['cash','income','fees','bills','jamiya'].indexOf(m.cat)<0&&!/transfer|received|atm|refund/i.test(m.n)}).sort(function(x,y){return y.total-x.total}).slice(0,4)}
function finder(a,an){
 var f=ui.dealFind||{},tops=topPlaces(an);if(!an.hasData||!tops.length)return '';
 if(!(window.claude&&window.claude.use)){var month=new Date().toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  return '<div class="card prize" style="margin-top:16px"><div style="display:flex;gap:10px;align-items:center">'+ic(I.search,'#7FD3FF',20)+'<p style="font-weight:700">'+t('Find deals for my top places')+'</p></div><p class="tx2" style="font-size:13px;margin-top:6px;line-height:1.45">'+t('Tap a place to see this month\'s promo codes, card offers and student discounts for it.')+'</p>'+
  tops.map(function(m){var q=m.n+' promo code offer UAE '+month;return '<a class="row" style="text-decoration:none;color:inherit" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?tbs=qdr:m&q='+encodeURIComponent(q)+'"><span class="ico">'+ic(K.cat(m.cat).i,K.cat(m.cat).c,18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+esc(m.n)+'</p><p class="mut" style="font-size:12px">AED '+fmt0(m.total)+' '+t('spent')+'</p></div><span style="color:#7FD3FF;font-size:13px;font-weight:600">'+t('Search')+' ↗</span></a>'}).join('')+
  '<p class="mut" style="font-size:11px;margin-top:8px;line-height:1.4">'+t('Opens a web search limited to the last month. Only the shop name is searched, never your amounts. Found a good one? Save it in My deals below and I\'ll remind you before it ends.')+'</p></div>'}
 var body='';
 if(f.busy)body='<p class="tx2" style="font-size:13px;margin-top:10px">'+t('Sanam is searching the web for current offers…')+'</p>';
 else if(f.error)body='<p style="font-size:13px;margin-top:10px;color:#FF9C9C">'+esc(f.error)+'</p>';
 else if(f.items)body=(f.items.length?f.items.map(function(d,i){var link=/^https:\/\//i.test(d.source_url||'')?d.source_url:'';return '<div class="card" style="margin-top:10px;background:var(--s2);border:0"><p style="font-weight:700;font-size:14px">'+esc(d.merchant||'')+'</p><p class="tx2" style="font-size:13px;margin-top:4px;line-height:1.45">'+esc(d.deal||'')+(d.how?' · '+esc(d.how):'')+'</p><p class="mut" style="font-size:11px;margin-top:6px">'+(d.valid_until?t('Ends')+' '+esc(d.valid_until)+' · ':'')+(link?'<a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">'+esc(d.source_title||t('Source'))+' ↗</a>':'')+'</p><button class="link" style="padding:8px 0 0;font-size:13px" data-a="deal-keep" data-i="'+i+'">+ '+t('Save to my deals')+'</button></div>'}).join(''):'<p class="tx2" style="font-size:13px;margin-top:10px">'+t('No current offers found for your places right now. Try again in a few days.')+'</p>')+'<p class="mut" style="font-size:11px;margin-top:8px">'+t('Found on')+' '+K.dlabel(f.at)+'. '+t('Offers change fast, so check the link before you go.')+'</p>';
 return '<div class="card prize" style="margin-top:16px"><div style="display:flex;gap:10px;align-items:center">'+ic(I.search,'#7FD3FF',20)+'<p style="font-weight:700">'+t('Find deals for my top places')+'</p></div><p class="mut" style="font-size:12px;margin-top:6px">'+tops.map(function(m){return esc(m.n)}).join(' · ')+'</p>'+body+
 (f.busy?'':'<button class="btn" style="margin-top:12px;background:#7FD3FF" data-a="deal-find">'+(f.items?t('Search again'):t('Find deals now'))+'</button>')+
 '<p class="mut" style="font-size:11px;margin-top:8px;line-height:1.4">'+t('Sanam searches the web with Claude. Only the shop names are sent, never your amounts.')+'</p></div>';
}
A['deal-find']=function(){var a=K.acct(),tops=topPlaces(analyze(a));ui.dealFind={busy:true};K.render();
 var useS=(window.claude&&window.claude.use?Promise.resolve(window.claude.use('sample')):Promise.resolve(null)).catch(function(){return null});
 useS.then(function(sample){if(!sample)throw Error(t('Deal search needs the Claude version of Khabbi. On this website, save deals you find yourself below.'));
  return Promise.resolve(sample.limits?sample.limits():{}).then(function(l){if(l&&l.webSearch===false)throw Error(t('Web search isn\'t available here right now.'));
   var today=new Date().toISOString().slice(0,10);
   return sample.json('Today is '+today+'. Find current, real promotions in the UAE (Dubai) for these places: '+tops.map(function(m){return m.n}).join(', ')+'. Include delivery app promo codes, bank card offers, student discounts and loyalty deals only if they are live now. Return JSON only: {"deals":[{"merchant":"","deal":"short description","how":"how to get it, e.g. code or card","valid_until":"date or empty","source_url":"https://...","source_title":""}]}. Max 6 deals. Only include deals you found in search results with their URL. Never invent a deal.',{webSearch:true,modelTier:'default'});
  });
 }).then(function(v){var items=((v&&v.deals)||[]).filter(function(d){return d&&d.deal}).slice(0,6);ui.dealFind={items:items,at:Date.now()};K.render()})
 .catch(function(e){ui.dealFind={error:e&&e.message?e.message:t('Search failed. Try again later.')};K.render()})};
A['deal-keep']=function(el){var d=(ui.dealFind&&ui.dealFind.items||[])[+el.dataset.i];if(!d)return;var a=K.acct(),link=/^https:\/\//i.test(d.source_url||'')?d.source_url:'';(a.deals=a.deals||[]).push({id:K.uid(),title:String(d.deal).slice(0,60),where:String(d.merchant||'').slice(0,40),saving:0,link:link,expires:null,at:Date.now()});K.save();K.toast(t('Saved to my deals'))};
function cmpCalc(){var cmp=ui.cmp,rows=cmp.rows.map(function(r){var p=num(r.p),f=num(r.f)||0,v=num(r.v)||0;return{n:r.n,total:p>0?r2(Math.max(0,p+f-v)):NaN}}).filter(function(r){return isFinite(r.total)}).sort(function(x,y){return x.total-y.total});return rows}
function cmpOut(){var rows=cmpCalc();if(rows.length<2)return '<p class="mut" style="font-size:13px">'+t('Fill in at least two apps to compare.')+'</p>';var best=rows[0],worst=rows[rows.length-1],save=r2(worst.total-best.total);
 return '<div style="display:flex;justify-content:space-between;align-items:center"><div><p style="font-weight:700;color:#3DDC97">'+esc(best.n)+' '+t('is cheapest')+'</p><p class="mut" style="font-size:13px">AED '+fmt(best.total)+(save>0?' · '+t('saves')+' AED '+fmt(save)+' '+t('vs')+' '+esc(worst.n):'')+'</p></div></div><button class="btn" style="margin-top:12px" data-a="cmp-order">'+t('I ordered from')+' '+esc(best.n)+'</button>'}
K.inputs.push(function(el){
 if(el.dataset.cmp){ui.cmp[el.dataset.cmp]=el.value}
 if(el.dataset.cmpr!=null){ui.cmp.rows[+el.dataset.cmpr][el.dataset.k]=el.value;var o=document.getElementById('cmp-out');if(o)o.innerHTML=cmpOut()}
 if(el.id==='be-price'||el.id==='be-fee'){var p=num(document.getElementById('be-price').value),f=num(document.getElementById('be-fee').value),o2=document.getElementById('be-out'),an=analyze(K.acct());
  if(p>0&&f>0){var n=Math.ceil(p/f);o2.innerHTML=t('It pays off if you order')+' <b style="color:#EAECEF">'+n+'+ '+t('times a month')+'</b>. '+(an.del.n?t('You ordered')+' '+an.del.n+' '+t('times last month')+', '+(an.del.n>=n?'<b style="color:#3DDC97">'+t('so it\'s worth it.')+'</b>':'<b style="color:#FF6B6B">'+t('so it isn\'t worth it.')+'</b>'):'')}}
});
A['cmp-order']=function(){var rows=cmpCalc();if(rows.length<2)return;var a=K.acct(),best=rows[0],save=r2(rows[rows.length-1].total-best.total);
 K.addEntry({type:'spend',amount:best.total,cat:'delivery',label:(ui.cmp.item||t('Order'))+' · '+best.n});a.dealLog=(a.dealLog||[]).concat([{at:Date.now(),saved:save,what:best.n}]);K.save();
 ui.cmp=null;if(save>0){K.celebrate(t('Smart! You paid')+' <b>AED '+fmt(save)+'</b> '+t('less than the priciest app.'));K.toast(t('Saved')+' AED '+fmt(save)+'. '+t('Stash it?'),t('Stash it'),function(){K.addEntry({type:'stash',amount:save,label:t('Deal saving')});K.celebrate('<b>AED '+fmt(save)+'</b> '+t('in my hump!'))})}else K.toast(t('Order logged'));K.render()};
A['deal-compare']=function(){K.go(function(){ui.tab='money';ui.moneySeg='deals'})};
A['deal-use']=function(el){var a=K.acct(),d=(a.deals||[]).filter(function(x){return x.id===el.dataset.id})[0];if(!d)return;a.deals=a.deals.filter(function(x){return x.id!==d.id});if(d.saving){a.dealLog=(a.dealLog||[]).concat([{at:Date.now(),saved:d.saving,what:d.title}]);K.celebrate(t('Deal used! You kept')+' <b>AED '+fmt(d.saving)+'</b>.')}K.save();K.render()};
A['deal-del']=function(el){var a=K.acct();a.deals=(a.deals||[]).filter(function(x){return x.id!==el.dataset.id});K.save();K.render()};
A['sub-toggle']=function(el){var a=K.acct(),k=el.dataset.k,s=(a.subs=a.subs||{});var cur=s[k]||{};var list=subsList(a).filter(function(x){return x.key===k})[0]||{};cur.status=cur.status==='cancel'?'keep':'cancel';s[k]=Object.assign(cur,cur.manual?{}:{});K.save();if(cur.status==='cancel'){K.celebrate(t('Cancelling')+' '+esc(list.n||'')+' '+t('keeps')+' <b>AED '+fmt0((list.amount||0)*12)+'</b> '+t('a year with you. Remember to cancel it in the app too!'))}K.render()};
A['trial-done']=function(el){var a=K.acct();(a.trials||[]).forEach(function(x){if(x.id===el.dataset.id)x.done=true});K.save();K.render()};
A['bnpl-pay']=function(el){var a=K.acct(),b=(a.bnpl||[]).filter(function(x){return x.id===el.dataset.id})[0];if(!b)return;var per=r2(b.total/b.count);b.paid++;K.addEntry({type:'spend',amount:per,cat:'bnpl',label:b.provider+' · '+b.item});K.save();if(b.paid>=b.count)K.celebrate(esc(b.provider)+' '+t('plan finished! One less thing to pay.'));else K.toast(t('Payment logged'));K.render()};
A['bnpl-found']=function(el){var n=Math.min(+el.dataset.n,3);K.openSheet('bnpl-add',{provider:el.dataset.p,total:String(K.r2(+el.dataset.amt*4)),paidN:n,start:+el.dataset.last-(n-1)*30*DAY,nofocus:true})};
A['bnpl-del']=function(el){var a=K.acct();a.bnpl=(a.bnpl||[]).filter(function(x){return x.id!==el.dataset.id});K.save();K.render()};
A['cat-filter']=function(el){K.go(function(){ui.moneySeg='feed';ui.filter='cat:'+el.dataset.c})};
var F=K.F;
F['sub-add']=function(f){var n=f.name.value.trim(),amt=num(f.amount.value);if(!n||!(amt>0)){ui.err=t('Add a name and a monthly price.');return K.render()}var a=K.acct();(a.subs=a.subs||{})['m-'+K.uid()]={manual:true,n:n,amount:r2(amt),cat:'subs',status:'keep'};K.save();ui.sheet=null;K.render()};
F['trial-add']=function(f){var n=f.name.value.trim(),d=f.end.value?new Date(f.end.value+'T12:00'):null;if(!n||!d||isNaN(d)){ui.err=t('Add the name and the date it starts charging.');return K.render()}var a=K.acct();(a.trials=a.trials||[]).push({id:K.uid(),name:n,end:+d,price:num(f.price.value)>0?r2(num(f.price.value)):0});K.save();ui.sheet=null;K.toast(t('I\'ll remind you 2 days before'));K.render()};
F['bnpl-add']=function(f){var tot=num(f.total.value),cnt=parseInt(f.count.value,10)||4,paid=parseInt(f.paid.value,10)||0,d=f.start.value?new Date(f.start.value+'T12:00'):new Date();if(!(tot>0)||paid>=cnt){ui.err=t('Check the total and how many payments are left.');return K.render()}var a=K.acct();(a.bnpl=a.bnpl||[]).push({id:K.uid(),provider:f.provider.value,item:f.item.value.trim()||t('Purchase'),total:r2(tot),count:cnt,paid:paid,every:30,start:+d});K.save();ui.sheet=null;K.render()};
F['deal-add']=function(f){var title=f.title.value.trim();if(!title){ui.err=t('Give the deal a name.');return K.render()}var link=f.link.value.trim();if(link&&!/^https:\/\//i.test(link)){ui.err=t('Links must start with https://');return K.render()}var a=K.acct(),e=f.expires.value?new Date(f.expires.value+'T23:59'):null;(a.deals=a.deals||[]).push({id:K.uid(),title:title,where:f.where.value.trim(),saving:num(f.saving.value)>0?r2(num(f.saving.value)):0,link:link,expires:e&&!isNaN(e)?+e:null,at:Date.now()});K.save();ui.sheet=null;K.render()};
K.sheets=K.sheets||{};
K.sheets['sub-add']=function(){return '<h2 style="font-size:22px">'+t('Add a subscription')+'</h2><form data-f="sub-add" novalidate><label class="field"><span>'+t('Name')+'</span><input class="inp" name="name" maxlength="40"></label><label class="field"><span>'+t('Price per month (AED)')+'</span><input class="inp num" name="amount" inputmode="decimal"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Add')+'</button></form>'};
K.sheets['trial-add']=function(){return '<h2 style="font-size:22px">'+t('Add a free trial')+'</h2><form data-f="trial-add" novalidate><label class="field"><span>'+t('Name')+'</span><input class="inp" name="name" maxlength="40"></label><label class="field"><span>'+t('Starts charging on')+'</span><input class="inp" name="end" type="date"></label><label class="field"><span>'+t('Price after the trial (AED, optional)')+'</span><input class="inp num" name="price" inputmode="decimal"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Remind me')+'</button></form>'};
K.sheets['bnpl-add']=function(){var s=ui.sheet,pv=s.provider||'Tabby',dv=s.start?new Date(s.start).toISOString().slice(0,10):'';return '<h2 style="font-size:22px">'+t('Add a pay-later plan')+'</h2><form data-f="bnpl-add" novalidate><label class="field"><span>'+t('Provider')+'</span><select class="inp" name="provider">'+['Tabby','Tamara','Postpay','Cashew','Other'].map(function(x){return '<option value="'+x+'"'+(pv.toLowerCase()===x.toLowerCase()?' selected':'')+'>'+t(x)+'</option>'}).join('')+'</select></label><label class="field"><span>'+t('What did you buy?')+'</span><input class="inp" name="item" maxlength="40"></label><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px"><label class="field"><span>'+t('Total (AED)')+'</span><input class="inp num" name="total" inputmode="decimal" value="'+esc(s.total||'')+'"></label><label class="field"><span>'+t('Payments')+'</span><input class="inp num" name="count" inputmode="numeric" value="4"></label><label class="field"><span>'+t('Already paid')+'</span><input class="inp num" name="paid" inputmode="numeric" value="'+(s.paidN||1)+'"></label></div><label class="field"><span>'+t('First payment date')+'</span><input class="inp" name="start" type="date" value="'+dv+'"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Add plan')+'</button></form>'};
K.sheets['deal-add']=function(){return '<h2 style="font-size:22px">'+t('Save a deal')+'</h2><form data-f="deal-add" novalidate><label class="field"><span>'+t('Deal')+'</span><input class="inp" name="title" maxlength="60" placeholder="'+t('e.g. 2-for-1 burgers')+'"></label><label class="field"><span>'+t('Where (app or shop)')+'</span><input class="inp" name="where" maxlength="40"></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label class="field"><span>'+t('You save (AED)')+'</span><input class="inp num" name="saving" inputmode="decimal"></label><label class="field"><span>'+t('Ends on')+'</span><input class="inp" name="expires" type="date"></label></div><label class="field"><span>'+t('Link (optional)')+'</span><input class="inp" name="link" inputmode="url" placeholder="https://"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Save deal')+'</button></form>'};
K.sheets['recat']=function(a){var e=(a.entries||[]).filter(function(x){return x.id===ui.sheet.id})[0];if(!e)return '';return '<h2 style="font-size:22px">'+t('Change category')+'</h2><p class="mut" style="font-size:14px;margin-top:4px">'+esc(e.mname||e.label||'')+' · AED '+fmt(e.amount)+'</p><div class="chips" style="margin-top:14px">'+Object.keys(K.CATS).filter(function(k){return k!=='income'}).map(function(k){return '<button class="chip'+(K.catKey(e.cat)===k?' on':'')+'" data-a="recat" data-c="'+k+'">'+t(K.CATS[k].n)+'</button>'}).join('')+'</div><p class="mut" style="font-size:12px;margin-top:12px">'+t('I\'ll remember this for every payment from this place.')+'</p>'};
A.recat=function(el){var a=K.acct(),e=(a.entries||[]).filter(function(x){return x.id===ui.sheet.id})[0];if(!e)return;var key=e.mkey||mkey(e.label);a.rules=a.rules||{};a.rules[key]=el.dataset.c;var n=0;a.entries.forEach(function(x){if((x.mkey||mkey(x.label))===key&&x.type==='spend'){x.cat=el.dataset.c;n++}});K.save();ui.sheet=null;K.toast(t('Learned')+': '+t(K.CATS[el.dataset.c].n)+' ('+n+')');K.render()};
K.readFile=readFile;K.fromItems=fromItems;K.fromRows=fromRows;K.cells=cells;K.fromLines=fromLines;
})(K);
