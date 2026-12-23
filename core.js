/* Khabbi core: state, helpers, Sanam, money maths, render loop. Feature files add views (K.V), actions (K.A), forms (K.F). */
window.K=(function(){
"use strict";
var KEY='khabbi-app-v1';
var db=load();
function load(){try{var r=localStorage.getItem(KEY);if(r){var d=JSON.parse(r);if(d&&d.accounts)return d}}catch(e){}return{accounts:{},session:null,lang:'en'}}
var hooks=[];function save(){db.savedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}hooks.forEach(function(f){try{f()}catch(e){}})}
function replaceDb(d){Object.keys(db).forEach(function(k){delete db[k]});Object.assign(db,d);try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
function acct(){return db.session?db.accounts[db.session]||null:null}
var ui={auth:'welcome',tab:'home',step:1,ob:null,ck:{cat:'eat',label:'',price:''},sheet:null,toast:null,cel:null,filter:'all',moneySeg:'feed',growSeg:'jamiya',confirmDel:false,chat:null};

/* ---------- helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var NF=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function fmt(n){return NF.format(Math.round((n||0)*100)/100)}
function fmt0(n){return NF.format(Math.round(n||0)).replace(/\.00$/,'')}
function num(v){var n=parseFloat(String(v==null?'':v).replace(/,/g,'').replace(/^AED\s*/i,''));return isFinite(n)?n:NaN}
function r2(n){return Math.round(n*100)/100}
function sum(a){return a.reduce(function(s,x){return s+(x||0)},0)}
function sod(d){var x=new Date(d);x.setHours(0,0,0,0);return x}
var DAY=864e5;
function dlabel(d){return new Date(d).toLocaleDateString(db.lang==='ar'?'ar-AE':'en-GB',{weekday:'short',day:'numeric',month:'short'})}
function dshort(d){return new Date(d).toLocaleDateString(db.lang==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short'})}
function uid(){return Math.random().toString(36).slice(2,10)}
function first(a){return esc(((a&&a.name)||'').split(' ')[0])}
function nth(d){return d+(d===1||d===21?'st':d===2||d===22?'nd':d===3||d===23?'rd':'th')}
var L={};function t(s){return db.lang==='ar'&&L[s]?L[s]:s}

/* ---------- Sanam ---------- */
var G='#FFC83D',D='#D9A21F',S='#FFE39A',Kk='#1A1410',H='#7A5A12',M='#3DDC97',B='#FF9F6B';
function sEyes(x){
 if(x==='celebrate')return '<path d="M47 62 Q58 50 69 62" fill="none" stroke="'+Kk+'" stroke-width="4" stroke-linecap="round"/><path d="M75 60 Q83 51 91 60" fill="none" stroke="'+Kk+'" stroke-width="3.5" stroke-linecap="round"/>';
 if(x==='sleepy')return '<path d="M47 60 Q58 68 69 60" fill="none" stroke="'+Kk+'" stroke-width="4" stroke-linecap="round"/><path d="M75 58 Q83 65 91 58" fill="none" stroke="'+Kk+'" stroke-width="3.5" stroke-linecap="round"/>';
 var py=x==='worried'?-2:x==='sad'?4:0;
 var o='<circle cx="58" cy="60" r="12" fill="#fff"/><circle cx="55" cy="'+(61+py)+'" r="7" fill="'+Kk+'"/><circle cx="52.5" cy="'+(58+py)+'" r="2.4" fill="#fff"/>';
 if(x==='wink')o+='<path d="M75 59 Q83 51 91 59" fill="none" stroke="'+Kk+'" stroke-width="3.5" stroke-linecap="round"/>';
 else o+='<circle cx="83" cy="58" r="9.5" fill="#fff"/><circle cx="81" cy="'+(59+py)+'" r="5.6" fill="'+Kk+'"/><circle cx="79" cy="'+(56.5+py)+'" r="1.9" fill="#fff"/>';
 if(x==='sad')o+='<path d="M45 58 Q58 44 71 58 Z" fill="'+G+'"/><path d="M45 58 H71" stroke="'+Kk+'" stroke-width="2.5" stroke-linecap="round"/><path d="M73 56 Q83 45 93 56 Z" fill="'+G+'"/><path d="M73 56 H93" stroke="'+Kk+'" stroke-width="2.2" stroke-linecap="round"/>';
 if(x==='worried')o+='<path d="M46 44 L66 40" stroke="'+Kk+'" stroke-width="3.5" stroke-linecap="round"/><path d="M76 39 L90 43" stroke="'+Kk+'" stroke-width="3" stroke-linecap="round"/>';
 return o;
}
function sMouth(x){
 if(x==='celebrate')return '<path d="M27 86 Q40 106 53 86 Z" fill="'+Kk+'"/><path d="M33 94 Q40 100 47 94 Q40 104 33 94Z" fill="#FF6B6B"/>';
 if(x==='worried')return '<path d="M29 91 q5.5 -5 11 0 q5.5 5 11 0" fill="none" stroke="'+Kk+'" stroke-width="3" stroke-linecap="round"/>';
 if(x==='sad')return '<path d="M30 94 Q40 85 50 94" fill="none" stroke="'+Kk+'" stroke-width="3" stroke-linecap="round"/>';
 if(x==='sleepy')return '<ellipse cx="40" cy="91" rx="4" ry="5" fill="'+Kk+'"/>';
 return '<path d="M29 87 Q40 98 51 87" fill="none" stroke="'+Kk+'" stroke-width="3.2" stroke-linecap="round"/>';
}
function coin(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#FFD970" stroke="#B8860B" stroke-width="2.5"/><circle cx="'+x+'" cy="'+y+'" r="'+(r*.55).toFixed(1)+'" fill="none" stroke="#B8860B" stroke-width="1.8"/>'}
function camel(x,hump,extras){
 var pc=112-hump,pk=118-.75*(6+hump),p='';
 p+='<path d="M192 128 q16 4 11 24" fill="none" stroke="'+D+'" stroke-width="6" stroke-linecap="round"/><circle cx="203" cy="154" r="6" fill="'+H+'"/>';
 [98,162].forEach(function(a){p+='<rect x="'+a+'" y="148" width="15" height="52" rx="7.5" fill="'+D+'"/><ellipse cx="'+(a+7.5)+'" cy="200" rx="10" ry="5" fill="'+H+'"/>'});
 p+='<path d="M90 122 C94 '+pc+', 162 '+pc+', 170 122 Z" fill="'+G+'"/>';
 if(hump>=30){p+='<rect x="121" y="'+(pk+7).toFixed(1)+'" width="18" height="5" rx="2.5" fill="'+Kk+'" opacity="0.85"/><ellipse cx="112" cy="'+(pk+18).toFixed(1)+'" rx="9" ry="5" fill="#fff" opacity="0.35" transform="rotate(-25 112 '+(pk+18).toFixed(1)+')"/>'}
 p+='<ellipse cx="130" cy="138" rx="66" ry="38" fill="'+G+'"/><ellipse cx="136" cy="152" rx="44" ry="14" fill="'+S+'" opacity="0.6"/>';
 [82,146].forEach(function(a){p+='<rect x="'+a+'" y="150" width="16" height="52" rx="8" fill="'+G+'"/><ellipse cx="'+(a+8)+'" cy="202" rx="11" ry="5.5" fill="'+H+'"/>'});
 p+='<path d="M70 142 C57 122, 53 104, 56 86 L86 88 C81 104, 87 120, 102 134 Z" fill="'+G+'"/>';
 p+='<path d="M54 110 Q72 120 90 112 L94 126 Q73 136 57 126 Z" fill="'+M+'"/><path d="M86 120 L104 140 L91 142 Z" fill="#2BB97C"/>';
 p+='<ellipse cx="90" cy="38" rx="7" ry="13" fill="'+D+'" transform="rotate(30 90 38)"/><ellipse cx="74" cy="32" rx="7" ry="13" fill="'+G+'" transform="rotate(12 74 32)"/><ellipse cx="74" cy="33" rx="3.5" ry="8" fill="'+B+'" transform="rotate(12 74 33)"/>';
 p+='<ellipse cx="66" cy="64" rx="37" ry="33" fill="'+G+'"/><circle cx="54" cy="35" r="7" fill="'+D+'"/><circle cx="63" cy="31" r="7.5" fill="'+D+'"/><circle cx="72" cy="35" r="6" fill="'+D+'"/>';
 p+='<ellipse cx="40" cy="82" rx="25" ry="19" fill="'+S+'"/><ellipse cx="25" cy="77" rx="2.6" ry="3.8" fill="'+H+'"/><ellipse cx="35" cy="76" rx="2.4" ry="3.4" fill="'+H+'"/><circle cx="74" cy="82" r="6.5" fill="'+B+'" opacity="0.55"/>';
 p+=sEyes(x)+sMouth(x);
 if(extras){
  if(x==='celebrate'){p+=coin(150,pk-30,11);[[112,30,M,20],[188,40,'#FF6B6B',-30],[200,80,'#7FA7FF',15],[20,30,'#FF6B6B',40],[118,8,'#7FA7FF',-10],[172,10,M,35]].forEach(function(c){p+='<rect x="'+c[0]+'" y="'+c[1]+'" width="9" height="5" rx="1.5" fill="'+c[2]+'" transform="rotate('+c[3]+' '+c[0]+' '+c[1]+')"/>'})}
  if(x==='worried')p+='<path d="M108 34 q-7 11 0 15 q7 -4 0 -15z" fill="#7FD3FF"/>';
  if(x==='sleepy')p+='<text x="104" y="40" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="18" fill="#B7BDC6">z</text><text x="118" y="24" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="13" fill="#8B949E">z</text>';
  if(x==='wink')p+='<path d="M110 28 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="'+G+'"/>';
 }
 return p;
}
var MOODWORD={happy:'happy',celebrate:'celebrating',worried:'worried',sad:'sad',sleepy:'sleepy',wink:'winking'};
function sanam(x,hump,w,cls){var h=Math.round(w*215/230);return '<svg class="'+(cls||'')+'" width="'+w+'" height="'+h+'" viewBox="0 0 230 215" role="img" aria-label="Sanam the camel, '+MOODWORD[x]+'" style="display:block;overflow:visible;flex:none">'+camel(x,hump,true)+'</svg>'}
function sanamRaw(x,hump){return '<svg xmlns="http://www.w3.org/2000/svg" width="460" height="430" viewBox="-10 -20 250 240">'+camel(x,hump,true)+'</svg>'}
function head(w){return '<svg width="'+w+'" height="'+w+'" viewBox="8 18 104 94" aria-hidden="true" style="display:block;overflow:hidden">'+camel('happy',0,false)+'</svg>'}

/* ---------- icons and categories ---------- */
function ic(path,color,size,sw){return '<svg width="'+(size||20)+'" height="'+(size||20)+'" viewBox="0 0 24 24" fill="none" stroke="'+(color||'currentColor')+'" stroke-width="'+(sw||2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'}
var I={home:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',list:'<path d="M4 7h16M4 12h16M4 17h10"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',jar:'<rect x="6" y="8" width="12" height="12" rx="4"/><path d="M9 4h6"/>',stashin:'<rect x="6" y="8" width="12" height="12" rx="4"/><path d="M9 4h6M12 11v5M9.5 13.5L12 16l2.5-2.5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',back:'<path d="M15 5l-7 7 7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',flame:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z"/>',check:'<path d="M5 12l5 5 9-10"/>',shield:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',bill:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6M9 12h6"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',skip:'<circle cx="12" cy="12" r="8"/><path d="M8 8l8 8"/>',grow:'<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>',upload:'<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',share:'<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',repeat:'<path d="M4 9a5 5 0 0 1 5-5h9l-3-3M20 15a5 5 0 0 1-5 5H6l3 3"/>'};
var CATS={
 eat:{n:'Food & coffee',c:'#FFC83D',i:'<path d="M4 11h16M5 15h14a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3zM6 11a6 4 0 0 1 12 0"/>'},
 delivery:{n:'Delivery',c:'#FF9F6B',i:'<rect x="3" y="8" width="11" height="8" rx="1"/><path d="M14 11h4l3 3v2h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'},
 groceries:{n:'Groceries',c:'#3DDC97',i:'<path d="M4 5h2l2 10h10l2-7H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'},
 transport:{n:'Transport',c:'#7FD3FF',i:'<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 21l1-4M16 21l-1-4"/>'},
 shop:{n:'Shopping',c:'#7FA7FF',i:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>'},
 fun:{n:'Going out',c:'#C792FF',i:'<path d="M8 21h8M12 15v6M6 3h12l-1 7a5 5 0 0 1-10 0z"/>'},
 subs:{n:'Subscriptions',c:'#FF6B9A',i:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10 9l5 2-5 2z"/>'},
 bills:{n:'Bills',c:'#B7BDC6',i:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6M9 12h6"/>'},
 bnpl:{n:'Pay later',c:'#F5A3FF',i:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h3M3 10h18"/>'},
 health:{n:'Health & gym',c:'#5EE6C8',i:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'},
 edu:{n:'Uni & books',c:'#A5B4FC',i:'<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>'},
 fees:{n:'Bank fees',c:'#FF6B6B',i:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>'},
 cash:{n:'Cash & transfers',c:'#8B949E',i:'<path d="M4 9a5 5 0 0 1 5-5h9l-3-3M20 15a5 5 0 0 1-5 5H6l3 3"/>'},
 jamiya:{n:'Jam\'iya',c:'#7FD3FF',i:'<circle cx="12" cy="12" r="8"/><path d="M12 4v4M20 12h-4M12 20v-4M4 12h4"/>'},
 income:{n:'Money in',c:'#3DDC97',i:'<path d="M12 19V5M5 12l7-7 7 7"/>'},
 other:{n:'Other',c:'#B7BDC6',i:'<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>'}
};
var ALIAS={food:'eat',out:'fun',move:'transport'};
function cat(k){return CATS[ALIAS[k]||k]||CATS.other}
function catKey(k){return CATS[ALIAS[k]||k]?(ALIAS[k]||k):'other'}
var QUICK=['eat','delivery','groceries','transport','shop','fun','other'];

/* ---------- money maths ---------- */
function period(plan,now){
 now=now||new Date();var t0=sod(now),d=plan.payday;
 var next=new Date(t0.getFullYear(),t0.getMonth(),d);if(next<=t0)next=new Date(t0.getFullYear(),t0.getMonth()+1,d);
 var prev=new Date(next.getFullYear(),next.getMonth()-1,d);
 var days=Math.round((next-prev)/DAY),left=Math.max(1,Math.round((next-t0)/DAY));
 return{prev:prev,next:next,days:days,left:left,today:t0};
}
function isOut(e){return e.type==='spend'||e.type==='stash'||e.type==='invest'}
function bnplDue(a,p){ // installments due before next payday that are not paid yet
 var out=[];(a.bnpl||[]).forEach(function(b){
  for(var k=b.paid;k<b.count;k++){var due=+b.start+k*(b.every||14)*DAY;if(due<+p.next)out.push({plan:b,k:k,due:due,amount:r2(b.total/b.count)});else break}
 });return out;
}
function calc(a){
 var plan=a.plan,p=period(plan),es=a.entries||[];
 var st=plan.start&&plan.start.cycle===+p.prev?plan.start:null;
 var s0=st?new Date(st.day):p.prev,L2=Math.max(1,Math.round((p.next-s0)/DAY));
 var from=Math.max(+s0,a.planAt||0);
 var inP=function(e){return e.ts>=+s0&&(e.src!=='stmt'||e.ts>=from)};
 var bills=sum(plan.bills.map(function(b){return b.amount}));
 var budget=st?st.balance-st.reserved-plan.cushion:plan.income-bills-plan.cushion;
 var spent=sum(es.filter(function(e){return e.type==='spend'&&inP(e)}).map(function(e){return e.amount}));
 var stashedP=sum(es.filter(function(e){return(e.type==='stash'||e.type==='invest')&&inP(e)}).map(function(e){return e.amount}));
 var due=bnplDue(a,p),dueSum=sum(due.map(function(d){return d.amount}));
 var xd=K.extraDue?K.extraDue(a,p,s0):0;
 var free=budget-spent-stashedP-dueSum-xd;
 var daily=budget/L2,elapsed=Math.round((p.today-s0)/DAY);
 var expected=budget-daily*(elapsed+1);
 var stashTotal=Math.max(0,sum(es.filter(function(e){return e.type==='stash'}).map(function(e){return e.amount})));
 var investTotal=Math.max(0,sum(es.filter(function(e){return e.type==='invest'}).map(function(e){return e.amount})));
 var goal=plan.goal>0?plan.goal:0,prog=goal?Math.min(1,stashTotal/goal):0,perDay=free/p.left;
 var spendOn=function(dayStart){var e1=+dayStart+DAY;return sum(es.filter(function(e){return e.type==='spend'&&e.ts>=+dayStart&&e.ts<e1&&(e.src!=='stmt'||e.ts>=from)}).map(function(e){return e.amount}))};
 var streak=0,start=Math.max(+s0,+sod(a.createdAt||Date.now()));
 for(var d=+p.today;d>=start;d-=DAY){if(daily>0&&spendOn(new Date(d))<=daily)streak++;else break}
 var mine=es.filter(function(e){return e.src!=='stmt'});
 var last=mine.length?Math.max.apply(null,mine.map(function(e){return e.ts})):(a.planAt||a.createdAt||Date.now());
 Object.keys(a.checkins||{}).forEach(function(k){last=Math.max(last,a.checkins[k])});
 return{p:p,s0:s0,L:L2,cycle:plan.income-bills-plan.cushion,bills:bills,budget:budget,spent:spent,stashedP:stashedP,free:free,daily:daily,vsPlan:free+stashedP-expected+dueSum+xd,jamDue:xd,stashTotal:stashTotal,investTotal:investTotal,goal:goal,prog:prog,perDay:perDay,streak:streak,spendOn:spendOn,quiet:Date.now()-last>3*DAY,due:due,dueSum:dueSum};
}
function isPaid(b,c){return !!(b.paidAt&&b.paidAt>=+c.p.prev)}
function hump(c){return c.goal?Math.round(12+60*c.prog):40}
function mood(c,a){
 if(c.free<0)return 'sad';
 if(ui.cel&&ui.cel.until>Date.now())return 'celebrate';
 if(c.budget<=0||c.perDay<c.daily*0.5)return 'worried';
 if(a&&(a.bnpl||[]).filter(function(b){return b.paid<b.count}).length>=3)return 'worried';
 if(c.quiet)return 'sleepy';
 return 'happy';
}
function moodMsg(m,c,a){
 if(m==='celebrate')return ui.cel.msg;
 if(m==='sad'){var over=-c.free;return over>a.plan.cushion?t('You\'ve gone')+' <b>AED '+fmt(over-a.plan.cushion)+'</b> '+t('past your cushion. Let\'s pause fun spending until payday.'):t('You\'re')+' <b>AED '+fmt(over)+'</b> '+t('into your cushion. My hump is shrinking. Essentials only for now.')}
 if(m==='worried'){
  if(c.budget<=0)return t('Your bills and cushion use up all your income. Let\'s look at your plan together.');
  if((a.bnpl||[]).filter(function(b){return b.paid<b.count}).length>=3&&c.perDay>=c.daily*0.5)return t('You have 3 or more pay-later plans running. Let\'s finish those before adding another.');
  return t('Money\'s getting tight: about')+' <b>AED '+fmt(c.perDay)+' '+t('a day')+'</b> '+t('for')+' '+c.p.left+' '+t('days. Small spends only.');
 }
 if(m==='sleepy')return t('Quiet few days')+', '+first(a)+'. '+t('Log what you spent so I stay accurate.');
 if(c.vsPlan>0.5)return t('Nice')+', '+first(a)+'! '+t('You\'re')+' <b>AED '+fmt(c.vsPlan)+' '+t('ahead')+'</b> '+t('of plan. About')+' AED '+fmt(c.perDay)+' '+t('a day until payday.');
 return t('You\'re on plan. About')+' <b>AED '+fmt(c.perDay)+' '+t('a day')+'</b> '+t('until payday.');
}

/* ---------- toasts, celebrations, entries ---------- */
/* true while someone is typing: background redraws must wait so nothing they typed is lost */
function dirty(){var f=document.activeElement;if(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)&&f.type!=='checkbox'&&f.type!=='radio')return true;return [].some.call(document.querySelectorAll('#app input,#app textarea'),function(x){return !/checkbox|radio|file/.test(x.type)&&x.value!==x.defaultValue})}
function calm(){if(dirty()||ui.sanam)setTimeout(calm,3000);else render()}
function toast(msg,label,fn){var id=uid();ui.toast={id:id,msg:msg,label:label,fn:fn};setTimeout(function(){if(ui.toast&&ui.toast.id===id){ui.toast=null;var n=document.querySelector('#app .toast');if(n)n.remove()}},4500)}
function celebrate(msg){ui.cel={until:Date.now()+9000,msg:msg,confetti:Date.now()+1900};setTimeout(calm,9100)}
function addEntry(e){var a=acct();e.id=uid();e.ts=e.ts||Date.now();a.entries=a.entries||[];a.entries.push(e);save();return e}

/* ---------- render ---------- */
var V={},A={},F={},inputs=[],changes=[],afterRender=[];
function render(){
 var el=document.getElementById('app'),a=acct(),h='';
 document.documentElement.lang=db.lang==='ar'?'ar':'en';document.documentElement.dir=db.lang==='ar'?'rtl':'ltr';
 try{
  if(ui.legal&&V.legal){h=V.legal();}
  else if(ui.ask&&V.ask){h=V.ask();}
  else if(ui.sanam&&V.sanam){h=V.sanam();}
  else if(!a){h=V['auth_'+ui.auth]();}
  else if(!a.plan||ui.editing){h=V.onboard(a);}
  else{var c=calc(a);h='<main class="scroll">'+V['tab_'+ui.tab](a,c)+'</main>'+V.tabbar()+(ui.sheet?V.sheet(a,c):'');}
 }catch(err){console.error(err);h='<div class="pad" style="padding-top:40px"><h1 style="font-size:22px">Something went wrong</h1><p class="tx2" style="margin-top:8px">'+esc(err.message)+'</p><button class="btn" style="margin-top:16px" data-a="tab" data-t="home">Go home</button></div>'}
 if(ui.toast)h+='<div class="toast" role="status"><span>'+esc(ui.toast.msg)+'</span>'+(ui.toast.label?'<button data-a="toast-act">'+esc(ui.toast.label)+'</button>':'')+'</div>';
 if(ui.cel&&ui.cel.confetti>Date.now()){var cf='',cols=['#FFC83D','#3DDC97','#7FA7FF','#FF6B6B','#C792FF'];for(var i=0;i<36;i++)cf+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cols[i%5]+';animation-delay:'+(Math.random()*.5).toFixed(2)+'s"></i>';h+='<div class="conf" aria-hidden="true">'+cf+'</div>';ui.cel.confetti=0}
 el.innerHTML=h;
 afterRender.forEach(function(f){try{f()}catch(e){console.error(e)}});
}
function go(fn){ui.err='';fn();render();window.scrollTo(0,0)}
function openSheet(type,extra){ui.err='';ui.sheet=Object.assign({type:type},extra||{});render();var f=document.querySelector('.sheet input:not([type=checkbox]):not([type=file]),.sheet textarea');if(f&&!(extra&&extra.nofocus))f.focus()}

/* ---------- shared bits ---------- */
function backBtn(action,label){return '<button class="ico" style="border:0;cursor:pointer" data-a="'+action+'" aria-label="'+(label||t('Back'))+'">'+ic(I.back,'#EAECEF',22)+'</button>'}
function seg(name,cur,items){return '<div class="seg" role="group">'+items.map(function(x){return '<button class="'+(cur===x[0]?'on':'')+'" data-a="seg" data-n="'+name+'" data-v="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+t(x[1])+'</button>'}).join('')+'</div>'}
function bar(p,color){return '<div class="bar"><i style="width:'+Math.max(0,Math.min(100,Math.round(p*100)))+'%;'+(color?'background:'+color:'')+'"></i></div>'}
function talk(x,msg,hp,w){return '<div style="display:flex;gap:12px;align-items:flex-end;margin-top:16px">'+sanam(x,hp==null?40:hp,w||80)+'<div class="bubble grow">'+msg+'</div></div>'}

return{db:db,ui:ui,save:save,saveHooks:hooks,replaceDb:replaceDb,acct:acct,esc:esc,fmt:fmt,fmt0:fmt0,num:num,r2:r2,sum:sum,sod:sod,DAY:DAY,dlabel:dlabel,dshort:dshort,uid:uid,first:first,nth:nth,t:t,L:L,
 sanam:sanam,sanamRaw:sanamRaw,head:head,ic:ic,I:I,CATS:CATS,cat:cat,catKey:catKey,QUICK:QUICK,period:period,calc:calc,isPaid:isPaid,isOut:isOut,hump:hump,mood:mood,moodMsg:moodMsg,bnplDue:bnplDue,
 toast:toast,celebrate:celebrate,addEntry:addEntry,render:render,go:go,openSheet:openSheet,dirty:dirty,backBtn:backBtn,seg:seg,bar:bar,talk:talk,
 V:V,A:A,F:F,inputs:inputs,changes:changes,afterRender:afterRender};
})();
