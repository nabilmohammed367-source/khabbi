/* Home, Check a purchase, Feed, tab bar, sheets, badges */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;

/* ---------- badges ---------- */
var BADGES=[
 {id:'first-check',n:'Thinker',d:'Checked a purchase first'},
 {id:'first-skip',n:'Strong will',d:'Skipped something you wanted'},
 {id:'first-stash',n:'First coin',d:'Put money in your stash'},
 {id:'streak-3',n:'On a roll',d:'3 days under your daily plan'},
 {id:'half-goal',n:'Halfway hump',d:'Stash goal half full'},
 {id:'skip-5',n:'Iron camel',d:'Skipped 5 times'},
 {id:'xray',n:'X-ray vision',d:'Added a bank statement'},
 {id:'cutter',n:'Subscription cutter',d:'Cancelled a subscription'},
 {id:'dealer',n:'Deal hunter',d:'Saved money with Deal radar'},
 {id:'cooloff',n:'Cool head',d:'Let a wishlist item cool off and skipped it'},
 {id:'learner',n:'Investing basics',d:'Finished all 5 lessons'},
 {id:'challenger',n:'Challenge champ',d:'Completed a challenge'}
];
K.BADGES=BADGES;
function earned(a,c){
 var es=a.entries||[],skips=es.filter(function(e){return e.type==='skip'}).length;
 return{'first-check':(a.checks||0)>0,'first-skip':skips>0,'first-stash':es.some(function(e){return e.type==='stash'&&e.amount>0}),'streak-3':c.streak>=3,'half-goal':c.goal>0&&c.prog>=.5,'skip-5':skips>=5,
  'xray':(a.imports||[]).length>0,'cutter':Object.keys(a.subs||{}).some(function(k){return a.subs[k].status==='cancel'}),'dealer':(a.dealLog||[]).some(function(x){return x.saved>0}),'cooloff':(a.wishlist||[]).some(function(w){return w.status==='skipped'}),'learner':Object.keys(a.lessons||{}).length>=5,'challenger':(a.challengesDone||[]).length>0};
}
K.earned=earned;
function checkBadges(){
 var a=K.acct();if(!a||!a.plan)return;var c=K.calc(a),e=earned(a,c);a.seen=a.seen||[];
 for(var i=0;i<BADGES.length;i++){var b=BADGES[i];if(e[b.id]&&a.seen.indexOf(b.id)<0){a.seen.push(b.id);K.save();if(ui.toast&&ui.toast.fn&&ui.cel){ui.cel.msg+=' <br>'+t('Badge unlocked')+': <b>'+t(b.n)+'</b>!';continue}K.celebrate(t('Badge unlocked')+': <b>'+t(b.n)+'</b>. '+t(b.d)+'!');K.toast(t('Badge unlocked')+': '+t(b.n));return}}
}
K.checkBadges=checkBadges;
K.afterRender.push(function(){var a=K.acct();if(!a||!a.plan||ui.editing)return;var before=(a.seen||[]).length;checkBadges();if((a.seen||[]).length!==before)setTimeout(K.render,0)});

/* ---------- alerts on Home ---------- */
function alerts(a,c){
 var out=[],now=Date.now();
 (a.trials||[]).forEach(function(x){if(!x.done&&x.end-now<2.5*DAY)out.push({i:I.clock,col:'#FFC83D',txt:esc(x.name)+' '+t('free trial ends')+' '+K.dshort(x.end)+'. '+t('Cancel it if you don\'t want to pay.'),a:'seg-to',v:'bills'})});
 c.due.forEach(function(d){if(d.due-now<3*DAY)out.push({i:I.card,col:d.due<now-DAY?'#FF6B6B':'#F5A3FF',txt:esc(d.plan.provider)+' '+t('payment of')+' AED '+fmt(d.amount)+' '+(d.due<now-DAY?t('was due')+' '+K.dshort(d.due)+'. '+t('Paid it? Tap to update.'):t('due')+' '+K.dshort(d.due)+'.'),a:'seg-to',v:'bills'})});
 (a.wishlist||[]).forEach(function(w){if(w.status==='waiting'&&w.until<=now)out.push({i:I.gift,col:'#3DDC97',txt:esc(w.name)+' '+t('has cooled off. Still want it?'),a:'grow-to',v:'wish'})});
 (a.deals||[]).forEach(function(d){if(d.expires&&d.expires-now<2*DAY&&d.expires>now)out.push({i:I.tag,col:'#FFC83D',txt:esc(d.title)+' '+t('ends soon.'),a:'seg-to',v:'deals'})});
 if(K.patternAlerts)out=out.concat(K.patternAlerts(a,c));if(K.jamAlerts)out=out.concat(K.jamAlerts(a,c));
 var ap=a.autopilot;if(ap&&ap.on&&ap.lastCycle!==+c.p.prev&&c.free>0)out.push({i:I.bolt,col:'#FFC83D',txt:t('Payday Autopilot is ready with your split.'),a:'grow-to',v:'autopilot'});
 if(K.backupAlerts)out=out.concat(K.backupAlerts(a));if(K.refreshAlert)out=out.concat(K.refreshAlert(a));
 return out;
}
K.V.tab_home=function(a,c){
 var m=K.mood(c,a),plan=a.plan,paid=plan.bills.filter(function(b){return K.isPaid(b,c)}).length;
 var recent=(a.entries||[]).filter(function(e){return e.src!=='stmt'}).sort(function(x,y){return y.ts-x.ts}).slice(0,3);
 var al=alerts(a,c),an=K.analyze(a),tp=K.tips(a,an).filter(function(x){return x.save})[0];
 return '<div class="top"><div class="brand"><span style="width:40px;height:40px;border-radius:12px;background:#1C2127;display:flex;align-items:center;justify-content:center;overflow:hidden">'+K.head(36)+'</span>khabbi</div>'+
 (c.streak>0?'<span class="pill warn" style="height:32px;padding:0 10px;border-radius:999px;gap:5px">'+ic(I.flame,'#FFC83D',14)+c.streak+'-'+t('day streak')+'</span>':'<span class="mut" style="font-size:13px">'+t('Hi')+', '+K.first(a)+'</span>')+'</div>'+
 '<div style="display:flex;gap:12px;align-items:center;margin-top:16px">'+K.sanam(m,K.hump(c),104,'bob')+'<div class="grow"><div class="bubble">'+K.moodMsg(m,c,a)+'</div><button class="link" style="padding:8px 2px 0;font-size:14px" data-a="ask-open">'+ic(I.chat,'#FFC83D',15)+' '+t('Ask Sanam')+'</button></div></div>'+
 (al.length?'<div style="margin-top:14px;display:flex;flex-direction:column;gap:8px">'+al.slice(0,3).map(function(x){return '<button class="alert" data-a="'+x.a+'" data-v="'+x.v+'">'+ic(x.i,x.col,18)+'<span>'+x.txt+'</span></button>'}).join('')+'</div>':'')+
 '<div style="margin-top:18px"><p class="mut" style="font-size:13px">'+t('Safe to spend (AED)')+'</p>'+
 '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-top:4px"><h1 class="num" style="font-size:46px;line-height:1;color:'+(c.free<0?'#FF6B6B':'#EAECEF')+'">'+fmt(c.free)+'</h1>'+
 (Math.abs(c.vsPlan)>=0.01?'<span class="pill '+(c.vsPlan>=0?'up':'down')+'">'+(c.vsPlan>=0?'+':'−')+fmt(Math.abs(c.vsPlan))+' '+t('vs plan')+'</span>':'')+'</div>'+
 '<p class="mut" style="font-size:13px;margin-top:6px">≈ '+fmt(Math.max(0,c.perDay))+' '+t('a day')+' · '+c.p.left+' '+t(c.p.left>1?'days to payday':'day to payday')+(c.dueSum?' · AED '+fmt0(c.dueSum)+' '+t('kept for pay-later'):'')+'</p>'+chart(c,a)+'</div>'+(K.tapReview?K.tapReview(a):'')+(K.autoCard?K.autoCard(a,true):'')+(K.habitCards?K.habitCards(a):'')+
 '<div class="qa"><button data-a="tab" data-t="check"><span>'+ic(I.search,'#0B0E11',22,2.2)+'</span>'+t('Check')+'</button><button data-a="sheet" data-s="spend"><span>'+ic(I.plus,'#EAECEF',22,2.2)+'</span>'+t('Add')+'</button><button data-a="sheet" data-s="stash"><span>'+ic(I.stashin,'#EAECEF',22)+'</span>'+t('Stash')+'</button><button data-a="seg-to" data-v="deals"><span>'+ic(I.tag,'#EAECEF',22)+'</span>'+t('Deals')+'</button></div>'+(K.homeWidgets?K.homeWidgets(a,c):'')+
 (an.hasData?'':'<button class="card promo" data-a="open-import" style="margin-top:18px">'+ic(I.upload,'#FFC83D',22)+'<span class="grow" style="text-align:start"><b>'+t('Add last month\'s statement')+'</b><br><span class="mut" style="font-size:13px">'+t('I\'ll find subscriptions, money leaks and deals for you.')+'</span></span>'+ic('<path d="M9 5l7 7-7 7"/>','#8B949E',18)+'</button>')+
 (tp?'<div style="margin-top:18px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:18px">'+t('Deal radar')+'</h2><button class="link" data-a="seg-to" data-v="deals">'+t('More')+'</button></div>'+K.tipCard(tp)+'</div>':'')+
 '<div style="margin-top:20px"><div style="display:flex;justify-content:space-between;font-size:12px;color:#8B949E;padding-bottom:4px"><span>'+t('Pot')+'</span><span>AED</span></div>'+
 '<button class="row rowbtn" data-a="seg-to" data-v="bills"><span class="ico">'+ic(I.bill,'#EAECEF',18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t('Bills')+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+paid+' '+t('of')+' '+plan.bills.length+' '+t('paid')+(c.due.length?' · '+c.due.length+' '+t('pay-later due'):'')+'</p></div><span class="num" style="font-weight:600">'+fmt(c.bills+c.dueSum)+'</span></button>'+
 '<div class="row"><span class="ico">'+ic(I.shield,'#EAECEF',18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t('Cushion')+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+t('Don\'t touch')+'</p></div><span class="num" style="font-weight:600">'+fmt(plan.cushion)+'</span></div>'+
 '<button class="row rowbtn" data-a="tab" data-t="grow"><span class="ico" style="background:#12301F">'+ic(I.jar,'#3DDC97',18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t('Stash')+(plan.goalName?' · '+esc(plan.goalName):'')+'</p>'+(c.goal?'<div class="bar" style="margin-top:7px;width:150px"><i style="width:'+Math.round(c.prog*100)+'%"></i></div>':'<p class="mut" style="font-size:12px;margin-top:2px">'+t('No goal yet')+'</p>')+'</div><span class="num" style="font-weight:600;color:#3DDC97">'+fmt0(c.stashTotal)+(c.goal?' / '+fmt0(c.goal):'')+'</span></button>'+
 (c.investTotal?'<button class="row rowbtn" data-a="grow-to" data-v="invest"><span class="ico">'+ic(I.grow,'#7FA7FF',18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t('Practice invest pot')+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+t('Set aside to learn investing')+'</p></div><span class="num" style="font-weight:600">'+fmt0(c.investTotal)+'</span></button>':'')+'</div>'+
 '<div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:18px">'+t('Recent')+'</h2>'+(recent.length?'<button class="link" data-a="seg-to" data-v="feed">'+t('See all')+'</button>':'')+'</div>'+
 (recent.length?'<div>'+recent.map(function(e){return entryRow(e,false)}).join('')+'</div>':'<p class="mut" style="font-size:14px;margin-top:8px">'+t('Nothing yet. Tap Add when you spend, or Check before you buy.')+'</p>');
};
function chart(c,a){
 var p=c.p,W=354,Hh=80,es=(a.entries||[]).filter(function(e){return e.src!=='stmt'||e.ts>=Math.max(+c.s0,a.planAt||0)});
 var n=Math.round((p.today-c.s0)/DAY),pts=[],run=c.budget;
 for(var i=0;i<=n;i++){var d0=+c.s0+i*DAY,d1=d0+DAY;run-=sum(es.filter(function(e){return K.isOut(e)&&e.ts>=d0&&e.ts<d1}).map(function(e){return e.amount}));pts.push(run)}
 var max=Math.max(c.budget,1),min=Math.min(0,Math.min.apply(null,pts));
 var x=function(i){return i/c.L*W},y=function(v){return 6+(max-v)/(max-min)*(Hh-14)};
 var line=pts.map(function(v,i){return(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)}).join(' ');
 var lx=x(n),ly=y(pts[n]);
 return '<svg width="100%" height="'+Hh+'" viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" role="img" aria-label="'+t('Free money over this pay cycle')+'" style="display:block;margin-top:12px;overflow:visible">'+
 '<path d="M0 '+y(0).toFixed(1)+' H'+W+'" stroke="#2A313A" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>'+
 '<path d="'+line+' L'+lx.toFixed(1)+' '+Hh+' L0 '+Hh+' Z" fill="#FFC83D" fill-opacity="0.1"/>'+
 '<path d="'+line+'" fill="none" stroke="#FFC83D" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'+
 '<path d="M'+lx.toFixed(1)+' '+ly.toFixed(1)+' L'+W+' '+y(Math.min(pts[n],0)).toFixed(1)+'" stroke="#5B636D" stroke-width="2" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>'+
 '<circle cx="'+lx.toFixed(1)+'" cy="'+ly.toFixed(1)+'" r="4.5" fill="#0B0E11" stroke="#FFC83D" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>'+
 '<div style="display:flex;justify-content:space-between;font-size:11px;color:#8B949E;margin-top:4px"><span>'+K.dlabel(c.s0)+'</span><span>'+t('Payday')+' '+K.dlabel(p.next)+'</span></div>';
}
function entryRow(e,del){
 var cc=K.cat(e.cat),isSp=e.type==='spend',isSk=e.type==='skip',isIn=e.type==='income',isInv=e.type==='invest';
 var col=isSp?'#FF6B6B':isSk?'#B7BDC6':isIn?'#3DDC97':(e.amount<0?'#FF6B6B':isInv?'#7FA7FF':'#3DDC97');
 var icon=isSp||isIn?ic(cc.i,cc.c,18):isSk?ic(I.skip,'#B7BDC6',18):isInv?ic(I.grow,'#7FA7FF',18):ic(I.jar,'#3DDC97',18);
 var title=esc(e.mname||e.label||(isSp?t(cc.n):isSk?t('Skipped'):isInv?t('Practice invest'):t('Stash')));
 var kind=isSp?t(cc.n):isSk?t('Skipped · kept'):isIn?t('Money in'):isInv?t('Practice invest'):(e.amount<0?t('Taken from stash'):t('Stashed'));
 var sub=K.dshort(e.ts)+' · '+kind+(e.src==='stmt'?' · '+t('statement'):'');
 var amt=isSp?'−'+fmt(e.amount):isSk?fmt(e.amount):isIn?'+'+fmt(e.amount):(e.amount<0?'−'+fmt(-e.amount):'+'+fmt(e.amount));
 var main='<span class="ico" style="'+(e.type==='stash'?'background:#12301F':'')+'">'+icon+'</span><div class="grow"><p style="font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+title+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+sub+'</p></div><span class="num" style="font-weight:600;font-size:15px;color:'+col+'">'+amt+'</span>';
 return '<div class="row">'+(del&&isSp?'<button class="rowbtn" style="border:0;background:none;display:flex;align-items:center;gap:12px;flex:1;min-width:0;padding:0" data-a="sheet" data-s="recat" data-id="'+e.id+'" aria-label="'+t('Change category for')+' '+title+'">'+main+'</button>':main)+
 (del?'<button class="ico" style="border:0;cursor:pointer;width:36px;height:36px;background:transparent" data-a="del-entry" data-id="'+e.id+'" aria-label="'+t('Delete')+' '+title+'">'+ic(I.x,'#5B636D',16)+'</button>':'')+'</div>';
}
K.entryRow=entryRow;

/* ---------- Check a purchase ---------- */
function verdict(c,a){
 var price=num(ui.ck.price);
 if(!(price>0))return{html:'<div style="display:flex;gap:14px;align-items:center">'+K.sanam('wink',K.hump(c),76)+'<p class="tx2" style="font-size:14px;line-height:1.45">'+t('Type a price and I\'ll tell you straight if it fits your money until payday.')+'</p></div>',ok:false};
 var after=c.free-price,left=c.p.left,pd=after/left,cu=a.plan.cushion,lvl,x,tt,msg;
 if(after>=0&&pd>=c.daily*.5){lvl=0;x='happy';tt=t('Go for it');msg=t('You\'d still have')+' <b>AED '+fmt(after)+'</b>, '+t('about')+' AED '+fmt(pd)+' '+t('a day for')+' '+left+' '+t('days.')}
 else if(after>=0){lvl=1;x='worried';tt=t('Tight');msg=t('You can, but you\'d have')+' <b>AED '+fmt(after)+'</b> '+t('for')+' '+left+' '+t('days')+' (AED '+fmt(pd)+' '+t('a day')+'). '+t('My hump would shrink.')}
 else if(after>=-cu){lvl=2;x='sad';tt=t('Over');msg=t('That\'s')+' <b>AED '+fmt(-after)+'</b> '+t('more than your free money. It would come out of your cushion.')}
 else{lvl=3;x='sad';tt=t('Can\'t cover it');msg=t('That\'s more than your free money and your cushion together. Wait for payday, or stash for it.')}
 var days=c.daily>0?price/c.daily:0,extra='';
 if(days>=0.5)extra+='<p class="mut" style="font-size:13px;margin-top:10px">'+ic(I.clock,'#8B949E',14)+' '+t('That\'s')+' <b style="color:#EAECEF">'+(days>=10?Math.round(days):(Math.round(days*10)/10))+' '+t('days')+'</b> '+t('of your free money.')+'</p>';
 var cs=K.catStats(a,K.catKey(ui.ck.cat));if(cs.n>=2)extra+='<p class="mut" style="font-size:13px;margin-top:6px">'+ic(I.repeat,'#8B949E',14)+' '+t('You spent')+' <b style="color:#EAECEF">AED '+fmt0(cs.total)+'</b> '+t('on')+' '+t(K.cat(ui.ck.cat).n)+' '+t('in your last month of data')+' ('+cs.n+' '+t('times')+').</p>';
 var col=['#3DDC97','#FFC83D','#FF6B6B','#FF6B6B'][lvl];
 var segb=function(i){return '<div style="flex:1;height:6px;border-radius:3px;background:'+(i<=Math.min(lvl,2)?['#3DDC97','#FFC83D','#FF6B6B'][i]:'#2A313A')+'"></div>'};
 return{lvl:lvl,price:price,ok:true,html:'<div style="display:flex;gap:14px;align-items:center">'+K.sanam(x,K.hump(c),76)+'<div><p class="num" style="font-size:21px;font-weight:700;color:'+col+'">'+tt+'</p><p class="tx2" style="font-size:14px;line-height:1.45;margin-top:3px">'+msg+'</p></div></div>'+
 '<div style="display:flex;gap:4px;margin-top:14px">'+segb(0)+segb(1)+segb(2)+'</div><div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:#8B949E"><span'+(lvl===0?' style="color:#3DDC97;font-weight:700"':'')+'>'+t('Safe')+'</span><span'+(lvl===1?' style="color:#FFC83D;font-weight:700"':'')+'>'+t('Tight')+'</span><span'+(lvl>=2?' style="color:#FF6B6B;font-weight:700"':'')+'>'+t('Over')+'</span></div>'+extra};
}
function ckActions(v){
 if(!v.ok)return '';
 return '<button class="btn talk" data-a="tmoo-open">'+ic(I.chat,'#0B0E11',18)+t('Talk Me Out Of It')+'</button>'+
 '<button class="btn2" style="margin-top:10px;border-color:#5A4A1C" data-a="vote-ask">'+ic(I.users,'#FFC83D',18)+'&nbsp;'+t('Let my friends vote')+'</button>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><button class="btn2" data-a="ck-skip">'+t('Skip it')+'</button><button class="btn2" data-a="ck-buy">'+(v.lvl>=2?t('Buy anyway'):t('Buy it'))+'</button></div>'+
 '<button class="btn2" style="margin-top:10px" data-a="wish-add">'+ic(I.clock,'#EAECEF',18)+'&nbsp;'+t('Not sure? Cool off for 48 hours')+'</button>';
}
K.V.tab_check=function(a,c){
 var v=verdict(c,a),ck=ui.ck;
 var q=c.free>0?'<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px">'+[25,50,75,100].map(function(p){return '<button class="chip" style="justify-content:center;border-radius:10px;background:#1C2127;border:0" data-a="ck-pct" data-p="'+p+'">'+(p===100?t('Max'):p+'%')+'</button>'}).join('')+'</div><p class="mut" style="font-size:12px;margin-top:6px">'+t('Quick picks are a share of your safe money.')+'</p>':'';
 return '<div class="top"><h1 style="font-size:24px">'+t('Can I afford it?')+'</h1><span class="mut" style="font-size:13px">'+t('Safe')+': <b class="num" style="color:'+(c.free<0?'#FF6B6B':'#EAECEF')+'">'+fmt(c.free)+'</b></span></div>'+
 '<div class="chips" style="margin-top:16px">'+K.QUICK.map(function(k){return '<button class="chip'+(K.catKey(ck.cat)===k?' on':'')+'" data-a="ck-cat" data-c="'+k+'" aria-pressed="'+(K.catKey(ck.cat)===k)+'">'+t(K.CATS[k].n)+'</button>'}).join('')+'</div>'+
 '<div class="card" style="margin-top:14px"><label for="ck-label" class="mut" style="font-size:12px">'+t('What is it? (optional)')+'</label><input id="ck-label" class="inp" maxlength="40" placeholder="'+t('e.g. Burger and fries')+'" value="'+esc(ck.label)+'" style="border:0;background:transparent;padding:0;height:34px">'+
 '<div style="height:1px;background:#1F252C;margin:8px 0 10px"></div><label for="ck-price" class="mut" style="font-size:12px">'+t('Price')+'</label><div style="display:flex;align-items:baseline;gap:8px"><input id="ck-price" class="inp num" inputmode="decimal" placeholder="0.00" value="'+esc(ck.price)+'" style="border:0;background:transparent;padding:0;height:54px;font-size:40px;font-weight:700"><span class="mut" style="font-weight:700">AED</span></div></div>'+
 q+'<div class="card" style="margin-top:14px" id="ck-verdict">'+v.html+'</div><div id="ck-actions" style="margin-top:16px">'+ckActions(v)+'</div>';
};
function updateCheck(){var a=K.acct();if(!a)return;var c=K.calc(a),v=verdict(c,a),el=document.getElementById('ck-verdict'),ac=document.getElementById('ck-actions');if(el)el.innerHTML=v.html;if(ac)ac.innerHTML=ckActions(v)}
K.verdict=verdict;

/* ---------- Feed ---------- */
K.V.feed=function(a,c){
 var days=[],max=Math.max(c.daily,1);
 for(var i=6;i>=0;i--){var d=new Date(+c.p.today-i*DAY),s=c.spendOn(d);days.push({d:d,s:s,t:i===0});if(s>max)max=s}
 var week=sum(days.map(function(x){return x.s})),plan7=c.daily*7,diff=plan7>0?Math.round((1-week/plan7)*100):0;
 var bars=days.map(function(x){var h=Math.max(4,Math.round(x.s/max*70));return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div title="AED '+fmt(x.s)+'" style="width:100%;height:'+h+'px;border-radius:5px;background:'+(x.t?'#FFC83D':(x.s>c.daily?'#FF6B6B':'#2A313A'))+'"></div><span style="font-size:11px;color:'+(x.t?'#EAECEF':'#8B949E')+';font-weight:'+(x.t?700:500)+'">'+x.d.toLocaleDateString(K.db.lang==='ar'?'ar-AE':'en-GB',{weekday:'short'}).slice(0,3)+'</span></div>'}).join('');
 var e=earned(a,c);
 var badges=BADGES.map(function(b){var on=e[b.id];return '<div style="flex:none;width:96px;text-align:center;opacity:'+(on?1:.4)+'"><div style="width:52px;height:52px;margin:0 auto;border-radius:16px;background:'+(on?'#2A2210':'#14181D')+';display:flex;align-items:center;justify-content:center">'+ic(I.star,on?'#FFC83D':'#5B636D',24)+'</div><p style="font-size:12px;font-weight:700;margin-top:6px">'+t(b.n)+'</p><p class="mut" style="font-size:11px;margin-top:2px;line-height:1.3">'+(on?t(b.d):t('Locked'))+'</p></div>'}).join('');
 var f=ui.filter,catF=f.indexOf('cat:')===0?f.slice(4):null;
 var list=(a.entries||[]).filter(function(x){if(catF)return x.type==='spend'&&K.catKey(x.cat)===catF;return f==='all'||(f==='spend'&&x.type==='spend')||(f==='stash'&&(x.type==='stash'||x.type==='invest'))||(f==='skip'&&x.type==='skip')||(f==='stmt'&&x.src==='stmt')}).sort(function(x,y){return y.ts-x.ts});
 var shown=list.slice(0,ui.feedMore?400:40);
 return (K.autoCard?K.autoCard(a):'')+'<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><p class="mut" style="font-size:12px">'+t('Spent in the last 7 days (AED)')+'</p><p class="num" style="font-size:28px;margin-top:2px">'+fmt(week)+'</p></div>'+(plan7>0?'<span class="pill '+(diff>=0?'up':'down')+'">'+Math.abs(diff)+'% '+(diff>=0?t('under'):t('over'))+' '+t('plan')+'</span>':'')+'</div>'+
 '<div style="display:flex;align-items:flex-end;gap:8px;height:92px;margin-top:12px">'+bars+'</div></div>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Badges')+'</h2><div style="display:flex;gap:6px;overflow-x:auto;margin-top:10px;padding-bottom:6px">'+badges+'</div>'+
 '<div style="margin-top:16px;overflow-x:auto">'+(catF?'<button class="chip on" data-a="filter" data-f="all">'+t(K.cat(catF).n)+' '+ic(I.x,'#FFC83D',14)+'</button>':'<div class="seg" role="group">'+[['all','All'],['spend','Spent'],['stash','Stashed'],['skip','Skipped'],['stmt','Statement']].map(function(x){return '<button class="'+(f===x[0]?'on':'')+'" data-a="filter" data-f="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+t(x[1])+'</button>'}).join('')+'</div>')+'</div>'+
 '<div style="margin-top:6px">'+(shown.length?shown.map(function(x){return entryRow(x,true)}).join(''):'<p class="mut" style="font-size:14px;margin-top:14px">'+t('Nothing here yet.')+'</p>')+'</div>'+
 (list.length>shown.length?'<button class="btn2" style="margin-top:12px" data-a="feed-more">'+t('Show all')+' ('+list.length+')</button>':'');
};

/* ---------- tab bar and sheets ---------- */
K.V.tabbar=function(){
 var tb=ui.tab,b=function(id,lbl,icon){return '<button class="tab'+(tb===id?' on':'')+'" data-a="tab" data-t="'+id+'"'+(tb===id?' aria-current="page"':'')+'>'+ic(icon,tb===id?'#FFC83D':'#8B949E',22)+t(lbl)+'</button>'};
 return '<nav class="tabbar" aria-label="'+t('Main')+'">'+b('home','Home',I.home)+b('money','Money',I.list)+'<button class="tab mid" data-a="tab" data-t="check" aria-label="'+t('Check a purchase')+'"><span>'+ic(I.search,'#0B0E11',24,2.4)+'</span>'+t('Check')+'</button>'+b('grow','Grow',I.grow)+b('me','Me',I.user)+'</nav>';
};
K.V.sheet=function(a,c){
 var s=ui.sheet,inner='';
 if(s.type==='spend'){
  inner='<h2 style="font-size:22px">'+t('Add spending')+'</h2><form data-f="spend" novalidate><div class="chips" style="margin-top:14px">'+K.QUICK.map(function(k){return '<button type="button" class="chip'+((s.cat||'eat')===k?' on':'')+'" data-a="sh-cat" data-c="'+k+'" aria-pressed="'+((s.cat||'eat')===k)+'">'+t(K.CATS[k].n)+'</button>'}).join('')+'</div>'+
  '<label class="field"><span>'+t('Amount (AED)')+'</span><input class="inp num" name="amount" inputmode="decimal" placeholder="0.00" style="font-size:24px" value="'+esc(s.amount||'')+'"></label>'+
  '<label class="field"><span>'+t('What was it? (optional)')+'</span><input class="inp" name="label" maxlength="40" value="'+esc(s.label||'')+'"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Add')+'</button></form>';
 }else if(s.type==='stash'||s.type==='unstash'){
  var out=s.type==='unstash';
  inner='<h2 style="font-size:22px">'+(out?t('Take out of stash'):t('Add to stash'))+'</h2><p class="mut" style="font-size:14px;margin-top:4px">'+(out?t('You have')+' AED '+fmt(c.stashTotal)+' '+t('stashed.'):t('Safe to spend now')+': AED '+fmt(c.free))+'</p><form data-f="'+s.type+'" novalidate>'+
  (out?'':'<div class="chips" style="margin-top:14px">'+[5,10,20,50].map(function(n){return '<button type="button" class="chip" data-a="sh-amt" data-v="'+n+'">AED '+n+'</button>'}).join('')+'</div>')+
  '<label class="field"><span>'+t('Amount (AED)')+'</span><input class="inp num" name="amount" id="sh-amount" inputmode="decimal" placeholder="0.00" style="font-size:24px" value="'+esc(s.amount||'')+'"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+(out?t('Take out'):t('Stash it'))+'</button></form>';
 }else if(s.type==='bills'){
  inner='<h2 style="font-size:22px">'+t('Bills this month')+'</h2><p class="mut" style="font-size:14px;margin-top:4px">'+t('Tick them off as you pay. The money is already kept aside.')+'</p><div style="margin-top:10px">'+a.plan.bills.map(function(b,i){return '<label class="row" style="cursor:pointer"><input type="checkbox" data-paid="'+i+'"'+(K.isPaid(b,c)?' checked':'')+' style="width:22px;height:22px;accent-color:#FFC83D"><span class="grow" style="font-weight:600;font-size:15px">'+esc(b.name)+'</span><span class="num">AED '+fmt(b.amount)+'</span></label>'}).join('')+'</div><button class="btn" style="margin-top:14px" data-a="close-sheet">'+t('Done')+'</button>';
 }else if(K.sheets[s.type]){inner=K.sheets[s.type](a,c)}
 return '<div class="sheetwrap" data-a="close-sheet-bg"><div class="sheet'+(s.tall?' tall':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(s.type)+'"><div class="grab"></div><button class="sheet-x" data-a="close-sheet" aria-label="'+t('Close')+'">'+ic(I.x,'#8B949E',18)+'</button>'+inner+'</div></div>';
};

/* ---------- actions ---------- */
var A=K.A,F=K.F;
A.tab=function(el){K.go(function(){ui.tab=el.dataset.t;ui.confirmDel=false;ui.importing=false;ui.sheet=null;ui.imp=null})};
A.seg=function(el){ui[el.dataset.n]=el.dataset.v;if(el.dataset.n==='moneySeg')ui.filter='all';K.render()};
A['seg-to']=function(el){K.go(function(){ui.tab='money';ui.moneySeg=el.dataset.v;ui.importing=false})};
A['grow-to']=function(el){K.go(function(){ui.tab='grow';ui.growSeg=el.dataset.v})};
A.sheet=function(el){K.openSheet(el.dataset.s,{cat:'eat',id:el.dataset.id,nofocus:el.dataset.s==='recat'||el.dataset.s==='bills'})};
A['close-sheet']=function(){if(ui.sheet&&ui.sheet.abort)ui.sheet.abort.abort();ui.sheet=null;K.render()};
A['close-sheet-bg']=function(el,e){if(e.target===el)A['close-sheet']()};
A['sh-cat']=function(el){var f=document.querySelector('.sheet form');if(f){ui.sheet.amount=f.amount.value;ui.sheet.label=f.label?f.label.value:''}ui.sheet.cat=el.dataset.c;K.render()};
A['sh-amt']=function(el){var i=document.getElementById('sh-amount');if(i)i.value=el.dataset.v};
A['ck-cat']=function(el){ui.ck.cat=el.dataset.c;ui.ck.catChosen=true;K.render()};
A['ck-pct']=function(el){var c=K.calc(K.acct());ui.ck.price=(Math.floor(c.free*(+el.dataset.p)/100*100)/100).toFixed(2);K.render()};
A['ck-buy']=function(){var a=K.acct(),p=num(ui.ck.price);if(!(p>0))return;a.checks=(a.checks||0)+1;var ne=K.addEntry({type:'spend',amount:r2(p),cat:ui.ck.cat,label:ui.ck.label.trim(),time:true});var c=K.calc(a);ui.ck={cat:'eat',label:'',price:''};ui.tab='home';var un=K.unusual?K.unusual(a,ne):null;K.toast(un||(t('Logged')+' AED '+fmt(p)+'. '+t('Safe to spend')+': '+fmt(c.free)));K.render();window.scrollTo(0,0)};
A['ck-skip']=function(){var a=K.acct(),p=r2(num(ui.ck.price));if(!(p>0))return;a.checks=(a.checks||0)+1;K.addEntry({type:'skip',amount:p,cat:ui.ck.cat,label:ui.ck.label.trim()});ui.ck={cat:'eat',label:'',price:''};ui.tab='home';K.celebrate(t('Strong choice! You kept')+' <b>AED '+fmt(p)+'</b>. '+t('Want to drop it in my hump?'));K.toast(t('Skipped. Stash the')+' '+fmt(p)+'?',t('Stash it'),function(){K.addEntry({type:'stash',amount:p,label:t('Skipped purchase')});K.celebrate('<b>AED '+fmt(p)+'</b> '+t('in the stash. Feel my hump grow!'))});K.render();window.scrollTo(0,0)};
A['toast-act']=function(){var f=ui.toast&&ui.toast.fn;ui.toast=null;if(f)f();K.render()};
A.filter=function(el){ui.filter=el.dataset.f;ui.feedMore=false;K.render()};
A['feed-more']=function(){ui.feedMore=true;K.render()};
A['del-entry']=function(el){var a=K.acct();a.entries=(a.entries||[]).filter(function(e){return e.id!==el.dataset.id});K.save();K.toast(t('Deleted'));K.render()};
F.spend=function(f){var n=num(f.amount.value);if(!(n>0&&n<1e7)){ui.err=t('Enter an amount.');ui.sheet.amount=f.amount.value;ui.sheet.label=f.label.value;return K.render()}
 var lbl=f.label.value.trim(),cat2=ui.sheet.cat||'eat',a=K.acct();if(lbl&&a.rules&&a.rules[K.mkey(lbl)])cat2=a.rules[K.mkey(lbl)];
 var ne=K.addEntry({type:'spend',amount:r2(n),cat:cat2,label:lbl,mkey:lbl?K.mkey(lbl):undefined,time:true});ui.sheet=null;var c=K.calc(a);var un=K.unusual?K.unusual(a,ne):null;K.toast(un||(t('Added. Safe to spend')+': '+fmt(c.free)));K.render()};
F.stash=function(f){var n=num(f.amount.value);if(!(n>0&&n<1e7)){ui.err=t('Enter an amount.');return K.render()}K.addEntry({type:'stash',amount:r2(n),label:t('Stashed')});ui.sheet=null;K.celebrate('<b>AED '+fmt(n)+'</b> '+t('in the stash. Feel my hump grow!'));K.render()};
F.unstash=function(f){var n=num(f.amount.value),c=K.calc(K.acct());if(!(n>0)){ui.err=t('Enter an amount.');return K.render()}if(n>c.stashTotal+1e-9){ui.err=t('You only have')+' AED '+fmt(c.stashTotal)+' '+t('stashed.');return K.render()}K.addEntry({type:'stash',amount:-r2(n),label:t('Taken out')});ui.sheet=null;K.toast(t('Took')+' AED '+fmt(n)+' '+t('out of your stash'));K.render()};
K.inputs.push(function(el){if(el.id==='ck-label')ui.ck.label=el.value;if(el.id==='ck-price'){ui.ck.price=el.value;updateCheck()}});
K.changes.push(function(el){if(el.dataset.paid!=null){var a=K.acct();a.plan.bills[+el.dataset.paid].paidAt=el.checked?Date.now():null;K.save()}});
})(K);
