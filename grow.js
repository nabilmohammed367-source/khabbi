/* Grow tab: stash, Payday Autopilot, practice investing, investing basics, wishlist cool-off, challenges */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;
var A=K.A,F=K.F;

K.V.tab_grow=function(a,c){
 var s=ui.growSeg;
 return '<div class="top"><h1 style="font-size:24px">'+t('Grow')+'</h1></div><div style="margin-top:14px;overflow-x:auto;padding-bottom:4px">'+K.seg('growSeg',s,[['jamiya','Jam\'iya'],['stash','Stash'],['autopilot','Autopilot'],['wish','Wishlist'],['challenges','Challenges'],['invest','Invest'],['learn','Learn']])+'</div>'+
 ({jamiya:K.V.jamiya,stash:vStash,autopilot:vAuto,invest:vInvest,learn:vLearn,wish:vWish,challenges:vChallenges})[s](a,c);
};

/* ---------- stash ---------- */
function vStash(a,c){
 var st=(a.entries||[]).filter(function(e){return e.type==='stash'}).sort(function(x,y){return y.ts-x.ts});
 var m=c.goal?(c.prog>=1?'celebrate':c.prog>=.5?'happy':'wink'):'wink';if(ui.cel&&ui.cel.until>Date.now())m='celebrate';
 var msg=c.goal?(c.prog>=1?t('Goal reached! My hump is FULL. You did it.'):'AED '+fmt(Math.max(0,c.goal-c.stashTotal))+' '+t('to go. Every coin makes my hump bigger.')):t('Set a goal in your plan and watch my hump grow.');
 return '<div class="card" style="margin-top:14px;text-align:center;padding:22px 16px"><div style="display:flex;justify-content:center">'+K.sanam(m,K.hump(c),200,'bob')+'</div>'+
 '<p class="mut" style="font-size:13px;margin-top:14px">'+(a.plan.goalName?esc(a.plan.goalName):t('Your stash'))+'</p><p class="num" style="font-size:36px;margin-top:2px">AED '+fmt(c.stashTotal)+'</p>'+
 (c.goal?'<div style="margin-top:12px">'+K.bar(c.prog)+'</div><p class="mut" style="font-size:13px;margin-top:8px">'+Math.round(c.prog*100)+'% '+t('of')+' AED '+fmt0(c.goal)+'</p>':'')+
 '<p class="tx2" style="font-size:14px;margin-top:12px;line-height:1.45">'+msg+'</p></div>'+
 '<div style="display:flex;gap:10px;margin-top:14px"><button class="btn" data-a="sheet" data-s="stash">'+ic(I.stashin,'#0B0E11',20)+t('Add to stash')+'</button><button class="btn2" style="width:auto;flex:none;padding:0 18px;min-height:54px" data-a="sheet" data-s="unstash">'+t('Take out')+'</button></div>'+
 '<p class="mut" style="font-size:12px;margin-top:10px;line-height:1.4">'+t('Your stash is money you set aside yourself. Khabbi doesn\'t hold or move real money.')+'</p>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('History')+'</h2><div style="margin-top:4px">'+(st.length?st.map(function(e){return K.entryRow(e,true)}).join(''):'<p class="mut" style="font-size:14px;margin-top:10px">'+t('No stash yet. Skip something on the Check tab, then stash it.')+'</p>')+'</div>';
}

/* ---------- Payday Autopilot ---------- */
function apSplit(a,c){var ap=a.autopilot||{stash:10,invest:5},base=Math.max(0,c.budget);return{stash:r2(base*(ap.stash||0)/100),invest:r2(base*(ap.invest||0)/100),base:base}}
function vAuto(a,c){
 var ap=a.autopilot||(a.autopilot={on:false,stash:10,invest:5,lastCycle:null}),sp=apSplit(a,c),done=ap.lastCycle===+c.p.prev,free=r2(sp.base-sp.stash-sp.invest);
 var row=function(lbl,val,col){return '<div class="row"><span class="grow tx2" style="font-size:14px">'+lbl+'</span><span class="num" style="font-weight:700;color:'+(col||'#EAECEF')+'">AED '+fmt(val)+'</span></div>'};
 return K.talk('happy',t('Payday Autopilot pays you first. The moment money comes in, I set aside your stash and your practice-invest money, so you only see what\'s really free.'),K.hump(c),80)+
 '<div class="card" style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center"><p style="font-weight:700">'+t('This payday\'s split')+'</p><span class="pill '+(done?'up':'warn')+'">'+(done?t('Done'):t('Ready'))+'</span></div>'+
 '<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;gap:3px;margin-top:14px"><div style="flex:'+Math.max(sp.stash,0.001)+';background:#3DDC97"></div><div style="flex:'+Math.max(sp.invest,0.001)+';background:#7FA7FF"></div><div style="flex:'+Math.max(free,0.001)+';background:#FFC83D"></div></div>'+
 '<div style="margin-top:8px">'+row(t('Free money this cycle'),sp.base)+row('→ '+t('Stash')+' ('+(ap.stash||0)+'%)',sp.stash,'#3DDC97')+row('→ '+t('Practice invest')+' ('+(ap.invest||0)+'%)',sp.invest,'#7FA7FF')+row(t('Left to spend'),free,'#FFC83D')+'</div>'+
 (done?'<p class="mut" style="font-size:13px;margin-top:12px">'+t('Next split on payday')+', '+K.dlabel(c.p.next)+'.</p>':'<button class="btn" style="margin-top:14px" data-a="ap-approve"'+(sp.base<=0?' disabled':'')+'>'+ic(I.bolt,'#0B0E11',18)+t('Approve this split')+'</button>')+'</div>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Settings')+'</h2><div class="card" style="margin-top:10px">'+
 '<label class="field" style="margin-top:0"><span>'+t('Stash each payday')+': <b id="ap-s-v" style="color:#EAECEF">'+(ap.stash||0)+'%</b></span><input type="range" min="0" max="50" step="1" value="'+(ap.stash||0)+'" data-ap="stash" style="width:100%;accent-color:#3DDC97"></label>'+
 '<label class="field"><span>'+t('Practice invest each payday')+': <b id="ap-i-v" style="color:#EAECEF">'+(ap.invest||0)+'%</b></span><input type="range" min="0" max="30" step="1" value="'+(ap.invest||0)+'" data-ap="invest" style="width:100%;accent-color:#7FA7FF"></label>'+
 '<label class="row" style="margin-top:12px;cursor:pointer;border-top:1px solid var(--line)"><input type="checkbox" data-ap-on'+(ap.on?' checked':'')+' style="width:22px;height:22px;accent-color:#FFC83D"><span class="grow" style="font-size:14px">'+t('Remind me on Home every payday')+'</span></label></div>'+
 '<p class="mut" style="font-size:12px;margin-top:10px;line-height:1.4">'+t('Autopilot only suggests. Nothing moves until you approve, and Khabbi never moves real money.')+'</p>';
}
A['ap-approve']=function(){var a=K.acct(),c=K.calc(a),sp=apSplit(a,c);if(sp.stash>0)K.addEntry({type:'stash',amount:sp.stash,label:t('Payday Autopilot')});if(sp.invest>0)K.addEntry({type:'invest',amount:sp.invest,label:t('Payday Autopilot')});a.autopilot.lastCycle=+c.p.prev;K.save();K.celebrate(t('Paid yourself first!')+' <b>AED '+fmt(sp.stash+sp.invest)+'</b> '+t('set aside before you could spend it.'));K.render()};
K.inputs.push(function(el){if(el.dataset.ap){var a=K.acct();a.autopilot[el.dataset.ap]=+el.value;K.save();var v=document.getElementById(el.dataset.ap==='stash'?'ap-s-v':'ap-i-v');if(v)v.textContent=el.value+'%'}});
K.changes.push(function(el){if(el.dataset.ap){K.render()}if(el.hasAttribute&&el.hasAttribute('data-ap-on')){var a=K.acct();a.autopilot.on=el.checked;K.save()}});

/* ---------- practice investing ---------- */
function project(monthly,years,rate,fee,lump){var r=(rate-fee)/100/12,v=lump||0,pts=[v],paid=lump||0;for(var m=1;m<=years*12;m++){v=v*(1+r)+monthly;paid+=monthly;if(m%12===0||m===years*12)pts.push(v)}return{value:v,paid:paid,pts:pts}}
function vInvest(a,c){
 var iv=ui.iv||(ui.iv={monthly:'',years:5,rate:4,fee:0.5});
 var apInv=apSplit(a,c).invest,monthly=num(iv.monthly)>0?num(iv.monthly):(apInv||50);
 var skips=sum((a.entries||[]).filter(function(e){return e.type==='skip'}).map(function(e){return e.amount}));
 var pr=project(monthly,iv.years,iv.rate,iv.fee,c.investTotal);
 var W=320,Hh=110,max=Math.max.apply(null,pr.pts)||1,pts=pr.pts.map(function(v,i){return[(i/(pr.pts.length-1||1))*W,Hh-8-(v/max)*(Hh-16)]});
 var line=pts.map(function(p,i){return(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ');
 var sk=project(0,iv.years,iv.rate,iv.fee,skips);
 return '<div class="card" style="margin-top:14px;display:flex;gap:12px;align-items:center">'+K.sanam('happy',K.hump(c),72)+'<div class="grow"><p class="mut" style="font-size:12px">'+t('Practice invest pot')+'</p><p class="num" style="font-size:26px">AED '+fmt(c.investTotal)+'</p><p class="mut" style="font-size:12px">'+t('Money you set aside to learn with')+'</p></div></div>'+
 '<button class="btn" style="margin-top:12px" data-a="sheet" data-s="invest">'+ic(I.grow,'#0B0E11',18)+t('Add to practice pot')+'</button>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('What if?')+'</h2><div class="card" style="margin-top:10px">'+
 '<label class="field" style="margin-top:0"><span>'+t('Put in each month (AED)')+'</span><input class="inp num" data-iv="monthly" inputmode="decimal" placeholder="'+fmt0(monthly)+'" value="'+esc(iv.monthly)+'"></label>'+
 '<p class="mut" style="font-size:13px;margin-top:12px">'+t('For how long')+'</p><div class="chips" style="margin-top:6px">'+[1,3,5,10].map(function(y){return '<button class="chip'+(iv.years===y?' on':'')+'" data-a="iv-set" data-k="years" data-v="'+y+'">'+y+' '+t(y>1?'years':'year')+'</button>'}).join('')+'</div>'+
 '<p class="mut" style="font-size:13px;margin-top:12px">'+t('Pretend yearly growth (not a promise)')+'</p><div class="chips" style="margin-top:6px">'+[[-5,'Bad years −5%'],[0,'Flat 0%'],[4,'Steady 4%'],[8,'Good years 8%']].map(function(x){return '<button class="chip'+(iv.rate===x[0]?' on':'')+'" data-a="iv-set" data-k="rate" data-v="'+x[0]+'">'+t(x[1])+'</button>'}).join('')+'</div>'+
 '<div style="margin-top:16px"><p class="mut" style="font-size:12px">'+t('Could be worth after')+' '+iv.years+' '+t(iv.years>1?'years':'year')+'</p><p class="num" style="font-size:30px">AED '+fmt0(pr.value)+'</p><p class="mut" style="font-size:13px">'+t('You put in')+' AED '+fmt0(pr.paid)+' · '+(pr.value>=pr.paid?t('growth'):t('loss'))+' AED '+fmt0(Math.abs(pr.value-pr.paid))+' · '+t('fee')+' '+iv.fee+'%/'+t('yr')+'</p></div>'+
 '<svg width="100%" height="'+Hh+'" viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" role="img" aria-label="'+t('Pretend growth over time')+'" style="display:block;margin-top:10px"><path d="'+line+' L'+W+' '+Hh+' L0 '+Hh+' Z" fill="#7FA7FF" fill-opacity="0.12"/><path d="'+line+'" fill="none" stroke="#7FA7FF" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>'+
 '<p class="mut" style="font-size:12px;margin-top:8px;line-height:1.45">'+t('This is a pretend scenario to show how time and fees work. Real investments go up and down, can lose money, and past results don\'t predict the future.')+'</p></div>'+
 (skips>0?'<div class="card" style="margin-top:12px;border-color:#2A3E5C"><p style="font-weight:700">'+t('If you\'d invested what you skipped')+'</p><p class="tx2" style="font-size:14px;margin-top:6px;line-height:1.45">'+t('You\'ve skipped')+' <b style="color:#EAECEF">AED '+fmt0(skips)+'</b>. '+t('In the same pretend scenario, after')+' '+iv.years+' '+t(iv.years>1?'years':'year')+' '+t('that could be')+' <b style="color:#7FA7FF">AED '+fmt0(sk.value)+'</b>.</p></div>':'')+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Investing for real, later')+'</h2><div class="card" style="margin-top:10px"><p class="tx2" style="font-size:14px;line-height:1.5">'+t('Khabbi teaches and lets you practise. It doesn\'t buy investments or tell you what to pick. When you\'re ready, use a platform licensed in the UAE (by the DFSA, the FSRA or the CMA) and check the regulator\'s public register first. Many offer halal (Shariah-screened) options.')+'</p></div>';
}
A['iv-set']=function(el){ui.iv[el.dataset.k]=+el.dataset.v;K.render()};
K.inputs.push(function(el){if(el.dataset.iv){ui.iv[el.dataset.iv]=el.value;clearTimeout(ui._ivT);ui._ivT=setTimeout(function(){var p=el.selectionStart;K.render();var n=document.querySelector('[data-iv="'+el.dataset.iv+'"]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},500)}});
K.sheets=K.sheets||{};
K.sheets.invest=function(a,c){return '<h2 style="font-size:22px">'+t('Add to practice pot')+'</h2><p class="mut" style="font-size:14px;margin-top:4px;line-height:1.4">'+t('Set money aside to learn investing with. It comes out of your free money, like stashing.')+'</p><form data-f="invest" novalidate><label class="field"><span>'+t('Amount (AED)')+'</span><input class="inp num" name="amount" inputmode="decimal" style="font-size:24px"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Add')+'</button></form>'};
F.invest=function(f){var n=num(f.amount.value);if(!(n>0&&n<1e7)){ui.err=t('Enter an amount.');return K.render()}K.addEntry({type:'invest',amount:r2(n),label:t('Practice invest')});ui.sheet=null;K.toast(t('Added to your practice pot'));K.render()};

/* ---------- investing basics (basics only for now) ---------- */
var LESSONS=[
 {id:'what',t:'What is investing?',b:['Investing means buying a small piece of something that might grow in value, like a company (a share) or a basket of companies (a fund).','If the companies do well, your piece can grow. If they do badly, it can shrink. That\'s the trade: a chance of growth, with a risk of loss.','Saving keeps money safe. Investing gives money a chance to grow, but it isn\'t safe in the same way.'],q:'What\'s the main difference between saving and investing?',o:['Investing can grow or shrink; saving keeps money steady','Investing is always safer than saving','There is no difference'],a:0},
 {id:'risk',t:'Risk and your cushion first',b:['Things that can grow more usually swing up and down more. That\'s called risk.','Only invest money you won\'t need soon. Money for rent, bills or the next few months belongs in your cushion and stash, not in investments.','That\'s why Khabbi builds your cushion and stash first.'],q:'Which money should you invest?',o:['Money for next week\'s rent','Money you won\'t need for years','Your whole cushion'],a:1},
 {id:'basket',t:'Don\'t put all your eggs in one basket',b:['If you put everything into one company and it fails, you lose a lot.','A fund (often called an ETF) holds many companies at once. If one does badly, the others can balance it out. This is called diversification.','Many beginners start with a broad fund instead of picking single companies.'],q:'Why do people use funds that hold many companies?',o:['To spread the risk','To guarantee profit','To avoid all fees'],a:0},
 {id:'fees',t:'Fees quietly eat your money',b:['Platforms and funds charge fees, often a % of your money every year.','1% sounds tiny, but it\'s taken every year, so over many years it adds up to a big chunk.','Always check the yearly fee before you invest. Lower is usually better for simple funds.'],q:'Why do small yearly fees matter?',o:['They\'re only charged once','They\'re taken every year, so they add up','Fees make your money grow'],a:1},
 {id:'time',t:'Time, patience and halal options',b:['Small amounts added regularly, given lots of time, can grow more than big amounts added late. Starting early matters more than starting big.','Prices will drop sometimes. People who panic and sell often lock in the loss.','If you want halal investing, there are Shariah-screened funds and platforms. Ask how they screen before you join.'],q:'What usually matters most for beginners?',o:['Timing the market perfectly','Starting early and staying patient','Selling whenever prices drop'],a:1}
];
function vLearn(a,c){
 var done=a.lessons||{},n=Object.keys(done).length,open=ui.lesson;
 if(open!=null){var L=LESSONS[open],ans=ui.lessonAns;
  return '<div class="top" style="padding-top:8px">'+K.backBtn('lesson-close')+'<span class="mut" style="font-size:13px">'+t('Lesson')+' '+(open+1)+' / 5</span></div>'+
  '<h2 style="font-size:24px;margin-top:14px">'+t(L.t)+'</h2>'+L.b.map(function(p){return '<p class="tx2" style="font-size:15px;line-height:1.6;margin-top:12px">'+t(p)+'</p>'}).join('')+
  '<div class="card" style="margin-top:20px"><p style="font-weight:700">'+t('Quick check')+': '+t(L.q)+'</p><div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">'+L.o.map(function(o,i){var st=ans==null?'':(i===L.a?'border-color:#3DDC97;color:#3DDC97':(i===ans?'border-color:#FF6B6B;color:#FF6B6B':''));return '<button class="btn2" style="justify-content:flex-start;text-align:start;'+st+'" data-a="lesson-ans" data-i="'+i+'"'+(ans!=null?' disabled':'')+'>'+t(o)+'</button>'}).join('')+'</div>'+
  (ans!=null?'<p style="margin-top:12px;font-weight:600;color:'+(ans===L.a?'#3DDC97':'#FFC83D')+'">'+(ans===L.a?t('Exactly right!'):t('Not quite. The green one is right.'))+'</p><button class="btn" style="margin-top:12px" data-a="lesson-next">'+(open<4?t('Next lesson'):t('Finish'))+'</button>':'')+'</div>';
 }
 return K.talk('wink',t('Five short lessons on the basics. More lessons are coming from a real teacher soon.'),K.hump(c),76)+
 '<div style="margin-top:12px">'+K.bar(n/5,'#FFC83D')+'<p class="mut" style="font-size:12px;margin-top:6px">'+n+' '+t('of')+' 5 '+t('done')+'</p></div>'+
 '<div style="margin-top:12px">'+LESSONS.map(function(L,i){var d=done[L.id];return '<button class="card lessonbtn" data-a="lesson-open" data-i="'+i+'"><span class="ico" style="background:'+(d?'#12301F':'#1C2127')+'">'+ic(d?I.check:I.book,d?'#3DDC97':'#EAECEF',18)+'</span><span class="grow" style="text-align:start"><b>'+(i+1)+'. '+t(L.t)+'</b><br><span class="mut" style="font-size:12px">'+(d?t('Done'):t('2 minutes'))+'</span></span></button>'}).join('')+'</div>'+
 '<p class="mut" style="font-size:12px;margin-top:12px;line-height:1.4">'+t('General education only, not financial or investment advice.')+'</p>';
}
A['lesson-open']=function(el){ui.lesson=+el.dataset.i;ui.lessonAns=null;K.render();window.scrollTo(0,0)};
A['lesson-close']=function(){ui.lesson=null;K.render()};
A['lesson-ans']=function(el){var a=K.acct(),L=LESSONS[ui.lesson];ui.lessonAns=+el.dataset.i;a.lessons=a.lessons||{};a.lessons[L.id]=Date.now();K.save();K.render()};
A['lesson-next']=function(){if(ui.lesson<4){ui.lesson++;ui.lessonAns=null}else{ui.lesson=null;K.celebrate(t('You finished the investing basics!'))}K.render();window.scrollTo(0,0)};

/* ---------- wishlist cool-off ---------- */
function vWish(a,c){
 var list=(a.wishlist||[]).filter(function(w){return w.status==='waiting'}).sort(function(x,y){return x.until-y.until}),past=(a.wishlist||[]).filter(function(w){return w.status!=='waiting'}).slice(-5).reverse();
 var kept=sum((a.wishlist||[]).filter(function(w){return w.status==='skipped'}).map(function(w){return w.price}));
 return K.talk('wink',t('Want something? Put it here first. I\'ll hold it while you cool off. Most "must-haves" don\'t feel like must-haves 48 hours later.'),K.hump(c),76)+
 (kept>0?'<p style="margin-top:12px"><span class="pill up">'+t('Cool-offs kept')+' AED '+fmt0(kept)+' '+t('with you')+'</span></p>':'')+
 '<button class="btn" style="margin-top:14px" data-a="sheet" data-s="wish">'+ic(I.plus,'#0B0E11',18)+t('Add to wishlist')+'</button>'+
 (list.length?list.map(function(w){var left=w.until-Date.now(),ready=left<=0,hrs=Math.ceil(left/36e5),days=c.daily>0?w.price/c.daily:0;
  return '<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:10px"><div class="grow"><p style="font-weight:700">'+esc(w.name)+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+(ready?t('Cool-off done'):t('Cooling off')+': '+(hrs>=24?Math.ceil(hrs/24)+' '+t('days'):hrs+' '+t('hours'))+' '+t('left'))+(days?' · '+(Math.round(days*10)/10)+' '+t('days of free money'):'')+'</p></div><span class="num" style="font-weight:700">AED '+fmt(w.price)+'</span></div>'+
  (w.link?'<a href="'+esc(w.link)+'" target="_blank" rel="noopener noreferrer" style="font-size:13px;display:inline-block;margin-top:6px">'+t('Open link')+' ↗</a>':'')+
  (ready?'<p style="margin-top:10px;font-weight:600">'+t('Still want it?')+'</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="btn" style="min-height:44px;font-size:14px" data-a="wish-skip" data-id="'+w.id+'">'+t('No, skip it')+'</button><button class="btn2" style="min-height:44px;font-size:14px" data-a="wish-buy" data-id="'+w.id+'">'+t('Yes, buy it')+'</button></div>':'<div style="display:flex;gap:8px;margin-top:10px"><button class="btn2" style="min-height:42px;font-size:14px" data-a="tmoo-open" data-id="'+w.id+'">'+ic(I.chat,'#EAECEF',16)+'&nbsp;'+t('Talk me out of it')+'</button><button class="btn2" style="min-height:42px;width:auto;padding:0 14px" data-a="wish-del" data-id="'+w.id+'" aria-label="'+t('Remove')+'">'+ic(I.x,'#8B949E',16)+'</button></div>')+'</div>'}).join(''):'<p class="mut" style="font-size:14px;margin-top:14px">'+t('Your wishlist is empty.')+'</p>')+
 (past.length?'<h2 style="font-size:18px;margin-top:20px">'+t('Decided')+'</h2><div class="card" style="margin-top:10px;padding:4px 16px">'+past.map(function(w){return '<div class="row"><span class="ico">'+ic(w.status==='skipped'?I.skip:I.check,w.status==='skipped'?'#3DDC97':'#B7BDC6',18)+'</span><p class="grow" style="font-size:14px">'+esc(w.name)+'</p><span class="mut" style="font-size:13px">'+(w.status==='skipped'?t('Skipped'):t('Bought'))+' · AED '+fmt0(w.price)+'</span></div>'}).join('')+'</div>':'');
}
K.sheets.wish=function(){var s=ui.sheet;return '<h2 style="font-size:22px">'+t('Add to wishlist')+'</h2><form data-f="wish" novalidate><label class="field"><span>'+t('What do you want?')+'</span><input class="inp" name="name" maxlength="50" value="'+esc(s.name||'')+'"></label><label class="field"><span>'+t('Price (AED)')+'</span><input class="inp num" name="price" inputmode="decimal" value="'+esc(s.price||'')+'"></label><p class="mut" style="font-size:13px;margin-top:12px">'+t('Cool off for')+'</p><div class="chips" style="margin-top:6px">'+[[24,'24 hours'],[48,'48 hours'],[168,'7 days']].map(function(x){return '<label class="chip" style="cursor:pointer"><input type="radio" name="hrs" value="'+x[0]+'"'+(x[0]===48?' checked':'')+' style="accent-color:#FFC83D">'+t(x[1])+'</label>'}).join('')+'</div><label class="field"><span>'+t('Link (optional)')+'</span><input class="inp" name="link" inputmode="url" placeholder="https://"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Start cool-off')+'</button></form>'};
F.wish=function(f){var n=f.name.value.trim(),p=num(f.price.value),link=f.link.value.trim();if(!n||!(p>0)){ui.err=t('Add what it is and the price.');ui.sheet.name=n;ui.sheet.price=f.price.value;return K.render()}if(link&&!/^https:\/\//i.test(link)){ui.err=t('Links must start with https://');return K.render()}var hrs=+(f.querySelector('input[name=hrs]:checked')||{value:48}).value,a=K.acct();(a.wishlist=a.wishlist||[]).push({id:K.uid(),name:n,price:r2(p),link:link,at:Date.now(),until:Date.now()+hrs*36e5,status:'waiting'});K.save();ui.sheet=null;ui.tab='grow';ui.growSeg='wish';K.toast(t('Cooling off. I\'ll ask you again later.'));K.render()};
A['wish-add']=function(){var p=num(ui.ck.price);K.openSheet('wish',{name:ui.ck.label||'',price:p>0?String(p):''})};
function wishGet(id){var a=K.acct();return(a.wishlist||[]).filter(function(w){return w.id===id})[0]}
A['wish-skip']=function(el){var w=wishGet(el.dataset.id);if(!w)return;w.status='skipped';w.decided=Date.now();K.addEntry({type:'skip',amount:w.price,cat:'shop',label:w.name});K.celebrate(t('Cool head! You kept')+' <b>AED '+fmt(w.price)+'</b>.');K.toast(t('Stash the')+' '+fmt(w.price)+'?',t('Stash it'),function(){K.addEntry({type:'stash',amount:w.price,label:t('Wishlist skip')});K.celebrate('<b>AED '+fmt(w.price)+'</b> '+t('in my hump!'))});K.render()};
A['wish-buy']=function(el){var w=wishGet(el.dataset.id);if(!w)return;w.status='bought';w.decided=Date.now();K.addEntry({type:'spend',amount:w.price,cat:'shop',label:w.name});K.toast(t('Enjoy it! Logged')+' AED '+fmt(w.price));K.render()};
A['wish-del']=function(el){var a=K.acct();a.wishlist=(a.wishlist||[]).filter(function(w){return w.id!==el.dataset.id});K.save();K.render()};

/* ---------- challenges ---------- */
var CH=[
 {id:'nodel7',n:'No-delivery week',d:'7 days without ordering delivery.',goal:7,unit:'days',coins:150},
 {id:'coffee5',n:'Home barista',d:'5 days in a week without buying coffee.',goal:5,unit:'days',coins:100},
 {id:'skip3',n:'Skip three',d:'Skip 3 things you were about to buy.',goal:3,unit:'skips',coins:75},
 {id:'stash100',n:'Stash 100',d:'Stash AED 100 in 30 days.',goal:100,unit:'AED',coins:100},
 {id:'under7',n:'Seven under',d:'7 days in a row under your daily amount.',goal:7,unit:'days',coins:150}
];
var COFFEE=/coffee|cafe|café|starbucks|costa|tim hortons|arabica|caribou|dunkin|karak|chai/i;
function chProgress(a,c,ch,st){
 var es=(a.entries||[]).filter(function(e){return e.ts>=st.start&&e.src!=='stmt'}),now=Date.now(),daysIn=Math.floor((now-st.start)/DAY);
 if(ch.id==='nodel7'){var bad=es.some(function(e){return e.type==='spend'&&K.catKey(e.cat)==='delivery'});return{v:bad?0:Math.min(7,daysIn),failed:bad}}
 if(ch.id==='coffee5'){var days={};es.forEach(function(e){if(e.type==='spend'&&COFFEE.test(e.label||''))days[K.sod(e.ts).getTime()]=1});var clean=Math.min(7,daysIn)-Object.keys(days).length;return{v:Math.max(0,clean),failed:Object.keys(days).length>2}}
 if(ch.id==='skip3')return{v:es.filter(function(e){return e.type==='skip'}).length};
 if(ch.id==='stash100')return{v:Math.max(0,sum(es.filter(function(e){return e.type==='stash'}).map(function(e){return e.amount}))),failed:daysIn>30};
 if(ch.id==='under7')return{v:Math.min(c.streak,daysIn+1)};
 return{v:0};
}
function coins(a){var done=a.challengesDone||[],n=0;done.forEach(function(id){var ch=CH.filter(function(x){return x.id===id})[0];if(ch)n+=ch.coins});n+=((a.seen||[]).length)*20;return n}
K.coins=coins;
function uniqueDone(a){var d={};(a.challengesDone||[]).forEach(function(id){d[id]=1});return CH.filter(function(x){return d[x.id]}).length}
K.uniqueDone=uniqueDone;
function claimCode(){var abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<8;i++){s+=abc[Math.floor(Math.random()*abc.length)];if(i===3)s+='-'}return 'KHB-'+s}
function vRewards(a,c){
 var cn=coins(a),ud=uniqueDone(a),all=ud>=CH.length,cl=a.prizeClaim;
 var prize='<div class="card prize" style="margin-top:14px"><div style="display:flex;gap:12px;align-items:center"><span class="ico" style="background:#123446;width:46px;height:46px">'+ic('<path d="M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2.5-1.5 4.5-1.5S19 17 21 17"/><path d="M5 13l4-6h6l3 4H9"/><path d="M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2.5-1.5 4.5-1.5S19 21 21 21"/>','#7FD3FF',24)+'</span><div class="grow"><p class="mut" style="font-size:11px;font-weight:700;letter-spacing:.04em">'+t('GRAND PRIZE')+'</p><p style="font-weight:700;font-size:17px;line-height:1.3">'+t('The Khabbi Jet Ski Race')+'</p></div></div>'+
 '<p class="tx2" style="font-size:14px;line-height:1.5;margin-top:10px">'+t('Be the first to complete all 5 challenges and win a 1-hour jet ski ride for two, on Khabbi.')+'</p>'+
 '<div style="display:flex;gap:6px;margin-top:12px">'+CH.map(function(ch){var d=(a.challengesDone||[]).indexOf(ch.id)>-1;return '<div title="'+esc(t(ch.n))+'" style="flex:1;height:8px;border-radius:4px;background:'+(d?'#7FD3FF':'#2A313A')+'"></div>'}).join('')+'</div>'+
 '<p class="mut" style="font-size:12px;margin-top:6px">'+ud+' / '+CH.length+' '+t('challenges complete')+'</p>'+
 (all?(cl?'<div class="card" style="margin-top:12px;background:#0F2230;border-color:#1E4A63;text-align:center"><p class="mut" style="font-size:12px">'+t('Your claim code')+'</p><p class="num" style="font-size:26px;letter-spacing:.08em;color:#7FD3FF;margin-top:4px">'+esc(cl.code)+'</p><p class="mut" style="font-size:12px;margin-top:6px">'+t('Finished on')+' '+new Date(cl.at).toLocaleString(K.db.lang==='ar'?'ar-AE':'en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:10px">'+t('Screenshot this and send it to the Khabbi team. The earliest finish time wins.')+'</p><button class="btn2" style="margin-top:10px;min-height:42px;font-size:14px" data-a="prize-copy">'+t('Copy code')+'</button></div>':'<button class="btn" style="margin-top:12px;background:#7FD3FF" data-a="prize-claim">'+t('Claim my spot')+'</button>'):'')+
 '<p class="mut" style="font-size:11px;margin-top:10px;line-height:1.4">'+t('Demo prize. One winner: the first person to finish all five challenges and send their claim code. Terms apply.')+'</p></div>';
 var shelf='<div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><span class="ico" style="background:#2A2210">'+ic('<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.6c0 2.4-5 1.2-5 3.6 0 1 1 1.8 2.5 1.8s2.5-.6 2.5-1.6"/>','#FFC83D',20)+'</span><div class="grow"><p class="mut" style="font-size:12px">'+t('Hump coins')+'</p><p class="num" style="font-size:24px;color:#FFC83D">'+cn+'</p><p class="mut" style="font-size:12px;line-height:1.4">'+t('Earn them from challenges and badges. Soon you\'ll spend them on raffle entries and giveaways.')+'</p></div></div>';
 return prize+shelf;
}
function vChallenges(a,c){
 var act=a.challenges||{},done=a.challengesDone||[];
 return vRewards(a,c)+K.talk('happy',t('Pick a challenge. I\'ll track it from what you log and cheer you on.'),K.hump(c),76)+
 CH.map(function(ch){var st=act[ch.id],pr=st?chProgress(a,c,ch,st):null,cnt=done.filter(function(x){return x===ch.id}).length;
  return '<div class="card" style="margin-top:12px"><div style="display:flex;gap:12px;align-items:center"><span class="ico" style="background:'+(st?'#2A2210':'#1C2127')+'">'+ic(I.trophy,st?'#FFC83D':'#B7BDC6',18)+'</span><div class="grow"><p style="font-weight:700">'+t(ch.n)+(cnt?' <span class="pill up" style="height:20px;font-size:11px">×'+cnt+'</span>':'')+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+t(ch.d)+'</p></div><span class="pill warn" style="flex:none">+'+ch.coins+'</span></div>'+
  (st?'<div style="margin-top:12px">'+K.bar(Math.min(1,pr.v/ch.goal),pr.failed?'#FF6B6B':'#FFC83D')+'<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px"><span class="mut">'+(ch.unit==='AED'?'AED '+fmt0(pr.v):Math.floor(pr.v))+' / '+(ch.unit==='AED'?'AED ':'')+ch.goal+' '+(ch.unit==='AED'?'':t(ch.unit))+'</span>'+(pr.failed?'<span style="color:#FF6B6B">'+t('Broken, start again?')+'</span>':'')+'</div></div><div style="display:flex;gap:8px;margin-top:10px">'+(pr.v>=ch.goal&&!pr.failed?'<button class="btn" style="min-height:42px;font-size:14px" data-a="ch-claim" data-id="'+ch.id+'">'+t('Claim win')+'</button>':'')+'<button class="btn2" style="min-height:42px;font-size:14px" data-a="ch-start" data-id="'+ch.id+'">'+(pr.failed?t('Restart'):t('Restart'))+'</button><button class="btn2" style="min-height:42px;width:auto;padding:0 14px" data-a="ch-stop" data-id="'+ch.id+'" aria-label="'+t('Stop challenge')+'">'+ic(I.x,'#8B949E',16)+'</button></div>':'<button class="btn2" style="margin-top:12px;min-height:44px" data-a="ch-start" data-id="'+ch.id+'">'+t('Start challenge')+'</button>')+'</div>'}).join('')+
 '<p class="mut" style="font-size:12px;margin-top:12px">'+t('Seasonal challenges for Ramadan, Eid and the Dubai Shopping Festival show up in your Money calendar on the Me tab.')+'</p>';
}
A['ch-start']=function(el){var a=K.acct();(a.challenges=a.challenges||{})[el.dataset.id]={start:Date.now()};K.save();K.toast(t('Challenge started. You\'ve got this!'));K.render()};
A['ch-stop']=function(el){var a=K.acct();delete(a.challenges||{})[el.dataset.id];K.save();K.render()};
A['ch-claim']=function(el){var a=K.acct(),ch=CH.filter(function(x){return x.id===el.dataset.id})[0];delete a.challenges[ch.id];(a.challengesDone=a.challengesDone||[]).push(ch.id);K.save();var ud=uniqueDone(a);
 if(ud>=CH.length&&!a.allDoneAt){a.allDoneAt=Date.now();K.save();K.celebrate(t('All 5 challenges done! Claim your spot in the Jet Ski Race.'))}else K.celebrate(t('Challenge complete')+': <b>'+t(ch.n)+'</b>! +'+ch.coins+' '+t('Hump coins')+(ud<CH.length?' · '+(CH.length-ud)+' '+t('to go for the jet ski'):''));K.render()};
A['prize-claim']=function(){var a=K.acct();if(uniqueDone(a)<CH.length||a.prizeClaim)return;a.prizeClaim={code:claimCode(),at:a.allDoneAt||Date.now()};K.save();K.celebrate(t('You\'re in the race! Send your claim code to the Khabbi team.'));K.render()};
A['prize-copy']=function(){var a=K.acct();if(!a.prizeClaim)return;try{navigator.clipboard.writeText(a.prizeClaim.code).then(function(){K.toast(t('Code copied'))},function(){K.toast(a.prizeClaim.code)})}catch(e){K.toast(a.prizeClaim.code)}};
K.CH=CH;K.chProgress=chProgress;
})(K);
