/* Reasons to come back: ask friends before you buy, a 5-second daily check-in, and a monthly statement refresh */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;
var SITE='https://nabilmohammed367-source.github.io/khabbi/';
var OK=function(s){return typeof s==='string'&&/^[A-Za-z0-9_-]{4,24}$/.test(s)};
var WHY={skip:{have:'You have one already',cheap:'Find it cheaper',sale:'Wait for a sale',much:'Too expensive',regret:'You\'ll regret it'},buy:{use:'You\'ll use it a lot',need:'You really need it',price:'Great price',earned:'You\'ve earned it'}};
function why(x){return x.r&&WHY[x.v]&&WHY[x.v][x.r]?t(WHY[x.v][x.r]):''}
var IMG=function(s){return typeof s==='string'&&s.length<85000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(s)};
/* small, re-drawn copy: this also strips the location and other hidden data from the photo */
function shrink(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var out='';[[560,.7],[480,.6],[360,.5]].some(function(o){var k=Math.min(1,o[0]/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',o[1]);return IMG(out)});URL.revokeObjectURL(u);IMG(out)?res(out):rej(Error('img'))};im.onerror=function(){URL.revokeObjectURL(u);rej(Error('img'))};im.src=u})}
function votes(a){return a.votes||(a.votes=[])}
function tally(v){var y=0,n=0,who=[];Object.keys(v.res||{}).forEach(function(k){var x=v.res[k];if(x.v==='buy')y++;else n++;who.push(x)});return{buy:y,skip:n,who:who}}
function chips(tl){return tl.who.map(function(x){return '<p style="font-size:13px;margin-top:6px;line-height:1.4"><b style="color:'+(x.v==='buy'?'#FFC83D':'#3DDC97')+'">'+esc(x.n)+': '+(x.v==='buy'?t('Buy it'):t('Skip it'))+'</b>'+(why(x)?' <span class="tx2">· '+why(x)+'</span>':'')+'</p>'}).join('')}

/* ---------- ask friends before buying ---------- */
K.A['vote-ask']=function(){var a=K.acct(),p=num(ui.ck.price),w=ui.ck.label.trim();if(!(p>0))return;if(!w){K.toast(t('Type what it is first, so your friends know.'));var el=document.getElementById('ck-label');if(el)el.focus();return}K.openSheet('vote-new',{nofocus:true})};
function daysOf(p){var c=K.calc(K.acct());return c.daily>0?Math.round(p/c.daily*10)/10:0}
K.sheets['vote-new']=function(){var s=ui.sheet,p=r2(num(ui.ck.price)),d=daysOf(p);
 return '<h2 style="font-size:22px;padding-inline-end:48px">'+t('Ask your friends')+'</h2><p class="tx2" style="font-size:15px;margin-top:6px"><b style="color:#EAECEF">'+esc(ui.ck.label.trim())+'</b> · AED '+fmt(p)+'</p>'+
 (K.live.on()?(s.img?'<img src="'+s.img+'" alt="" style="display:block;max-width:100%;max-height:200px;border-radius:14px;margin-top:12px"><button class="link" style="padding:8px 0 0;font-size:13px" data-a="vote-noimg">'+t('Remove photo')+'</button>':'<label class="btn2" style="margin-top:12px;cursor:pointer;display:flex;align-items:center;justify-content:center">'+ic(I.plus,'#EAECEF',18)+'&nbsp;'+(s.busy?t('Adding photo…'):t('Add a photo or screenshot'))+'<input type="file" id="vote-img" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>'):'')+
 (d>=0.5?'<label style="display:flex;gap:12px;align-items:flex-start;margin-top:16px;cursor:pointer"><input type="checkbox" id="vote-days"'+(s.days?' checked':'')+' style="width:22px;height:22px;accent-color:#FFC83D;flex:none"><span style="font-size:14px;line-height:1.45">'+t('Show friends it costs')+' <b>'+d+' '+t('days')+'</b> '+t('of my spending money')+'<br><span class="mut" style="font-size:12px">'+t('With the price, they could work out what you spend a day. Off unless you turn it on.')+'</span></span></label>':'')+
 '<button class="btn" style="margin-top:18px" data-a="vote-go"'+(s.busy?' disabled':'')+'>'+ic(I.share,'#0B0E11',18)+t('Send to my friends')+'</button>'};
K.changes.push(function(el){if(el.id==='vote-days'&&ui.sheet)ui.sheet.days=el.checked;
 if(el.id==='vote-img'&&el.files&&el.files[0]&&ui.sheet){var s=ui.sheet;s.busy=true;var f=el.files[0];K.render();shrink(f).then(function(d){s.img=d}).catch(function(){K.toast(t('Couldn\'t read that photo. Try a screenshot.'))}).then(function(){s.busy=false;K.render()})}});
K.A['vote-noimg']=function(){ui.sheet.img=null;K.render()};
K.A['vote-go']=function(){var a=K.acct(),s=ui.sheet,p=r2(num(ui.ck.price)),w=ui.ck.label.trim();if(!(p>0)||!w)return;
 var v={id:K.uid(),key:K.live.newKey(),what:w.slice(0,40),price:p,cat:ui.ck.cat,at:Date.now(),res:{}};if(s.days)v.days=daysOf(p);if(s.img){v.img=s.img;v.pend={img:{j:s.img}}}
 votes(a).forEach(function(x){delete x.img});votes(a).unshift(v);a.votes=a.votes.slice(0,20);a.checks=(a.checks||0)+1;ui.ck={cat:'eat',label:'',price:''};ui.sheet=null;ui.tab='home';K.save();if(K.live.soon)K.live.soon();send(v);K.render();window.scrollTo(0,0)};
function send(v){K.share('🐪 '+t('Should I buy this?')+' '+v.what+', AED '+fmt(v.price)+'. '+t('Vote here, no account needed')+': '+SITE+'#ask='+K.enc({i:v.id,k:v.key,w:v.what,p:v.price,n:K.first(K.acct()),d:v.days,g:v.img||v.hadImg?1:undefined}))}
function get(id){return votes(K.acct()).filter(function(v){return v.id===id})[0]}
K.A['vote-share']=function(el){var v=get(el.dataset.id);if(v)send(v)};
K.A['vote-end']=function(el){var a=K.acct(),v=get(el.dataset.id);if(!v)return;v.done=el.dataset.v;delete v.img;
 if(v.done==='buy'){var ne=K.addEntry({type:'spend',amount:v.price,cat:v.cat,label:v.what,time:true}),un=K.unusual&&K.unusual(a,ne);K.toast(un||(t('Logged')+' AED '+fmt(v.price)))}
 else{K.addEntry({type:'skip',amount:v.price,cat:v.cat,label:v.what});K.celebrate(t('Strong choice! You kept')+' <b>AED '+fmt(v.price)+'</b>. '+t('Want to drop it in my hump?'));K.toast(t('Skipped. Stash the')+' '+fmt(v.price)+'?',t('Stash it'),function(){K.addEntry({type:'stash',amount:v.price,label:t('Skipped purchase')});K.render()})}
 K.save();K.render()};
K.voteApply=function(v,slot,d){var m=/^v:([A-Za-z0-9_-]{4,24})$/.exec(slot);if(!m||!d||(d.v!=='buy'&&d.v!=='skip'))return false;v.res=v.res||{};if(!v.res[m[1]]&&Object.keys(v.res).length>=30)return false;v.res[m[1]]={n:String(d.n||'?').slice(0,24),v:d.v,r:WHY[d.v][d.r]?d.r:undefined};return true};
function voteCard(v){var tl=tally(v),n=tl.buy+tl.skip,b=function(k,l){return '<button class="btn2" style="min-height:44px;font-size:14px" data-a="vote-end" data-id="'+v.id+'" data-v="'+k+'">'+l+'</button>'};
 return '<div class="card" style="margin-top:14px;border-color:#5A4A1C"><div style="display:flex;justify-content:space-between;gap:10px"><div><p class="mut" style="font-size:12px">'+t('Your friends are voting')+'</p><p style="font-weight:700;margin-top:2px">'+esc(v.what)+' · AED '+fmt(v.price)+'</p></div>'+(IMG(v.img)?'<img src="'+v.img+'" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px">':'')+'<button class="link" style="font-size:13px" data-a="vote-share" data-id="'+v.id+'">'+t('Ask more')+'</button></div>'+
 (n?'<div style="margin-top:10px">'+K.bar(tl.skip/n,'#3DDC97')+'</div><p class="tx2" style="font-size:13px;margin-top:8px">'+tl.skip+' '+t('say skip')+' · '+tl.buy+' '+t('say buy')+'</p><div>'+chips(tl)+'</div>':'<p class="tx2" style="font-size:13px;margin-top:8px">'+t('No votes yet. Don\'t buy it until they answer!')+'</p>')+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+b('skip',t('Skip it'))+b('buy',t('I bought it'))+'</div></div>'}

/* the page a friend sees, with or without an account */
function myVid(){var id='';try{id=localStorage.getItem('khabbi-voter')||''}catch(e){}if(!OK(id)){id=K.live.newKey().slice(0,16);try{localStorage.setItem('khabbi-voter',id)}catch(e){}}return id}
K.V.ask=function(){var q=ui.ask,a=K.acct(),top='<div class="pad" style="padding-top:40px;text-align:center">';
 var close='<button class="btn2" style="margin-top:12px" data-a="ask-close">'+(a?t('Back to my Khabbi'):t('Try Khabbi yourself'))+'</button>';
 if(q.sent)return top+'<div style="display:flex;justify-content:center">'+K.sanam('celebrate',50,150)+'</div>'+'<h1 style="font-size:24px;margin-top:16px">'+(q.sent==='live'?t('Vote sent!'):t('One more tap'))+'</h1><p class="tx2" style="margin-top:8px;line-height:1.5">'+(q.sent==='live'?esc(q.n)+' '+t('will see it in Khabbi.'):t('Send your vote back to')+' '+esc(q.n)+'.')+'</p>'+(q.sent==='live'?(q.res&&Object.keys(q.res).length?'<div class="card" style="margin-top:18px;text-align:start"><p class="mut" style="font-size:12px">'+t('Votes so far')+'</p>'+chips(tally({res:q.res}))+'</div>':''):'<button class="btn" style="margin-top:18px" data-a="ask-back">'+t('Send my vote')+'</button>')+close+'</div>';
 return top+'<div style="display:flex;justify-content:center">'+K.sanam('worried',40,150)+'</div>'+'<p class="mut" style="margin-top:14px">'+esc(q.n)+' '+t('wants your honest opinion')+'</p><h1 style="font-size:26px;margin-top:6px">'+esc(q.w)+'</h1><p class="num" style="font-size:34px;color:#FFC83D;margin-top:4px">AED '+fmt(q.p)+'</p>'+(q.d?'<p class="tx2" style="margin-top:6px">'+t('That\'s')+' <b>'+q.d+' '+t('days')+'</b> '+t('of their spending money')+'</p>':'')+(q.img?'<img src="'+q.img+'" alt="" style="display:block;margin:14px auto 0;max-width:100%;max-height:240px;border-radius:16px">':'')+
 '<label class="field" style="text-align:start"><span>'+t('Your name')+'</span><input class="inp" id="ask-name" maxlength="24" value="'+esc(q.me||(a?K.first(a):''))+'"></label><p class="err" role="alert">'+(q.err||'')+'</p>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><button class="btn" style="background:#3DDC97'+(q.v==='buy'?';opacity:.35':'')+'" data-a="ask-pick" data-v="skip" aria-pressed="'+(q.v==='skip')+'">'+t('Skip it')+'</button><button class="btn"'+(q.v==='skip'?' style="opacity:.35"':'')+' data-a="ask-pick" data-v="buy" aria-pressed="'+(q.v==='buy')+'">'+t('Buy it')+'</button></div>'+
 (q.v?'<p class="mut" style="font-size:13px;margin-top:16px">'+t('Why? (optional)')+'</p><div class="chips" style="justify-content:center;margin-top:8px">'+Object.keys(WHY[q.v]).map(function(r){return '<button class="chip'+(q.r===r?' on':'')+'" data-a="ask-why" data-r="'+r+'" aria-pressed="'+(q.r===r)+'">'+t(WHY[q.v][r])+'</button>'}).join('')+'</div><button class="btn" style="margin-top:16px" data-a="ask-vote"'+(q.busy?' disabled':'')+'>'+t('Send my vote')+'</button>':'')+close+'</div>'};
function keepName(){var el=document.getElementById('ask-name');if(el)ui.ask.me=el.value.trim()}
K.A['ask-pick']=function(el){keepName();var q=ui.ask;if(q.v!==el.dataset.v)q.r=null;q.v=el.dataset.v;q.err='';K.render()};
K.A['ask-why']=function(el){keepName();var q=ui.ask;q.r=q.r===el.dataset.r?null:el.dataset.r;K.render()};
K.A['ask-vote']=function(el){var q=ui.ask,n=(document.getElementById('ask-name').value||'').trim();if(!n){q.err=t('Add your name so they know who voted.');return K.render()}q.me=n;q.err='';if(!q.v)return;
 if(!K.live.on()){q.sent='link';return K.render()}
 q.busy=true;K.render();K.live.put(q.k,'v:'+myVid(),{n:n.slice(0,24),v:q.v,r:q.r||undefined}).then(function(){return K.live.get(q.k).catch(function(){return {}})}).then(function(room){var tmp={res:{}};Object.keys(room||{}).forEach(function(s){K.voteApply(tmp,s,room[s].d)});q.res=tmp.res;q.sent='live';q.busy=false;K.render()}).catch(function(){q.sent='link';q.busy=false;K.render()})};
K.A['ask-back']=function(){var q=ui.ask;K.share((q.v==='skip'?'🛑 '+t('I say skip it'):'✅ '+t('I say buy it'))+': '+q.w+'. '+t('Tap to add my vote')+': '+SITE+'#vt='+K.enc({i:q.i,m:myVid(),n:q.me,v:q.v,r:q.r||undefined}))};
K.A['ask-close']=function(){ui.ask=null;K.render()};

function readHash(){var m=(location.hash||'').match(/^#(ask|vt)=([A-Za-z0-9_-]{4,2000})$/);if(!m)return false;var d=null;try{d=K.dec(m[2])}catch(e){}try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 var bad=function(){setTimeout(function(){K.toast(t('That link looks broken. Ask for a new one.'))},0)};if(!d||typeof d!=='object'){bad();return true}
 if(m[1]==='ask'){if(!OK(d.i)||!K.live.okKey(d.k)||!(+d.p>0&&+d.p<1e7)||!d.w){bad();return true}ui.ask={i:d.i,k:d.k,w:String(d.w).slice(0,40),p:+d.p,n:String(d.n||t('Your friend')).slice(0,24),d:+d.d>0&&+d.d<1000?Math.round(+d.d*10)/10:0};
  if(d.g&&K.live.on()){var q0=ui.ask,tries=0,pull=function(){K.live.get(q0.k).then(function(r){var j=r&&r.img&&r.img.d&&r.img.d.j;if(IMG(j)){q0.img=j;if(ui.ask===q0&&!q0.sent){keepName();K.render()}}else if(++tries<4)setTimeout(pull,3000)}).catch(function(){})};pull()}}
 else{var a=K.acct(),v=a&&votes(a).filter(function(x){return x.id===d.i})[0];if(!v)setTimeout(function(){K.toast(t('Open this link on the phone where you asked the question.'))},0);
  else if(OK(d.m)&&K.voteApply(v,'v:'+d.m,d)){K.save();setTimeout(function(){K.go(function(){ui.tab='home'});K.toast(v.res[d.m].n+': '+(d.v==='buy'?t('Buy it'):t('Skip it')))},0)}else bad()}
 return true}
readHash();window.addEventListener('hashchange',function(){if(readHash())K.render()});

/* ---------- 5-second daily check-in ---------- */
function dkey(ts){var d=new Date(ts);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
K.checkinRun=function(a){var c=a.checkins||{},d=new Date();d.setHours(12,0,0,0);if(!c[dkey(d)])d.setDate(d.getDate()-1);var n=0;while(c[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n};
function mark(a){(a.checkins=a.checkins||{})[dkey(Date.now())]=Date.now()}
function checkinCard(a){if((a.checkins||{})[dkey(Date.now())])return '';var run=K.checkinRun(a);
 return '<div class="card" style="margin-top:14px"><p style="font-weight:700">'+t('Spent anything today?')+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+(run?run+' '+t('days in a row. Keep it going!'):t('5 seconds a day keeps your number right.'))+'</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><button class="btn2" style="min-height:44px;font-size:14px" data-a="ci-none">'+t('Nothing today')+'</button><button class="btn" style="min-height:44px;font-size:14px" data-a="sheet" data-s="checkin">'+t('Yes, add it')+'</button></div></div>'}
K.sheets.checkin=function(){return '<h2 style="font-size:22px">'+t('What did you spend today?')+'</h2><form data-f="checkin" novalidate><label class="field"><span>'+t('One total is fine (AED)')+'</span><input class="inp num" name="amount" inputmode="decimal" placeholder="0.00" style="font-size:24px"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Done')+'</button></form>'};
function thanks(a,none){var c=K.calc(a),run=K.checkinRun(a);K.toast((none?t('No-spend day!')+' ':'')+t('Safe to spend')+': AED '+fmt(c.free)+' · '+run+' '+t(run>1?'days in a row':'day done'))}
K.A['ci-none']=function(){var a=K.acct();mark(a);K.save();thanks(a,true);K.render()};
K.F.checkin=function(f){var n=num(f.amount.value);if(!(n>0&&n<1e7)){ui.err=t('Enter an amount.');return K.render()}var a=K.acct();K.addEntry({type:'spend',amount:r2(n),cat:'other',label:t('Today\'s spending'),time:true});mark(a);K.save();ui.sheet=null;thanks(a,false);K.render()};

K.habitCards=function(a){return votes(a).filter(function(v){return !v.done&&Date.now()-v.at<14*DAY}).slice(0,2).map(voteCard).join('')+checkinCard(a)};

/* ---------- monthly statement refresh ---------- */
K.refreshAlert=function(a){var im=a.imports||[];if(!im.length)return[];var last=im[im.length-1].at;if(Date.now()-last<30*DAY)return[];return[{i:I.upload,col:'#FFC83D',txt:t('It\'s been a month. Drop in your new statement and I\'ll update everything.'),a:'open-import',v:''}]};
})(K);
