/* Me tab, friends, money calendar, weekly recap, Ask Sanam and Talk Me Out Of It */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY,db=K.db;
var A=K.A,F=K.F;K.sheets=K.sheets||{};

/* ---------- capabilities (light up when the viewer grants them) ---------- */
var caps={};function use(name){if(!caps[name])caps[name]=(window.claude&&window.claude.use?Promise.resolve(window.claude.use(name)):Promise.resolve(null)).catch(function(){return null});return caps[name]}

/* ---------- AI: Ask Sanam / Talk Me Out Of It ---------- */
function ctx(a,c){
 var an=K.analyze(a),cats={};Object.keys(an.byCat).sort(function(x,y){return an.byCat[y]-an.byCat[x]}).slice(0,6).forEach(function(k){cats[K.CATS[k]?K.CATS[k].n:k]=r2(an.byCat[k])});
 var recent=(a.entries||[]).slice().sort(function(x,y){return y.ts-x.ts}).slice(0,15).map(function(e){return{date:new Date(e.ts).toISOString().slice(0,10),type:e.type,what:(e.mname||e.label||K.cat(e.cat).n).slice(0,40),category:K.cat(e.cat).n,aed:e.amount}});
 return{currency:'AED',safe_to_spend_until_payday:r2(c.free),per_day:r2(c.perDay),days_to_payday:c.p.left,planned_daily_amount:r2(c.daily),monthly_income:a.plan.income,cushion:a.plan.cushion,stash:r2(c.stashTotal),stash_goal:a.plan.goal||null,goal_name:a.plan.goalName||null,practice_invest_pot:r2(c.investTotal),streak_days:c.streak,
  last_month_spend_by_category:cats,last_month_total:r2(an.total),subscriptions_per_month:r2(sum(K.subsList(a).filter(function(s){return s.status!=='cancel'}).map(function(s){return s.amount}))),open_paylater_plans:(a.bnpl||[]).filter(function(b){return b.paid<b.count}).length,recent_payments:recent};
}
K.sanamCtx=ctx;
var PERSONA='You are Sanam, a playful baby camel and the mascot of Khabbi, a budgeting app for students and young adults in the UAE. Your hump is the user\'s stash: it grows when they save. Speak warmly, simply and a little funny, like a supportive friend. Use only the numbers in DATA; never invent prices, offers, returns or facts. Never give personal investment advice or tell anyone what to buy: you can explain basics and point to platforms licensed in the UAE. Never shame anyone. Plain text only, no markdown, no lists longer than 3 items. Currency is AED.';
function lang(){return db.lang==='ar'?'Reply in simple, friendly Arabic.':'Reply in English.'}
function tmooFallback(a,c,item,price){
 var days=c.daily>0?price/c.daily:0,after=c.free-price,goalP=c.goal?price/c.goal*100:0,lines=[];
 lines.push(t('Hmm, let\'s think about it together.'));
 if(days>=0.5)lines.push(t('That\'s')+' '+(Math.round(days*10)/10)+' '+t('days of your free money gone in one go.'));
 if(after<0)lines.push(t('And it\'s more than your free money: it would eat')+' AED '+fmt(-after)+' '+t('of your cushion.'));
 else lines.push(t('You\'d have')+' AED '+fmt(after)+' '+t('left for')+' '+c.p.left+' '+t('days.'));
 if(goalP>=1)lines.push(t('Stash it instead and my hump grows')+' '+Math.round(goalP)+'% '+t('closer to')+' '+(a.plan.goalName?esc(a.plan.goalName):t('your goal'))+'.');
 lines.push(t('Could you wait 48 hours and see if you still want it?'));
 return lines.join(' ');
}
function askFallback(a,c,q){
 var low=q.toLowerCase(),m;
 if((m=low.match(/(\d+(?:\.\d+)?)/))&&/afford|buy|spend|اشتري|أشتري/.test(low)){var p=+m[1],after=c.free-p;return after>=0?t('Yes, you can. You\'d have')+' AED '+fmt(after)+' '+t('left for')+' '+c.p.left+' '+t('days (about')+' AED '+fmt(after/c.p.left)+' '+t('a day).'):t('Not really. That\'s')+' AED '+fmt(-after)+' '+t('more than your free money until payday.')}
 var keys=Object.keys(K.CATS);for(var i=0;i<keys.length;i++){var k=keys[i],n=K.CATS[k].n.toLowerCase();if(low.indexOf(n.split(' ')[0])>-1||low.indexOf(k)>-1){var cs=K.catStats(a,k);return t('In your last month of data you spent')+' AED '+fmt0(cs.total)+' '+t('on')+' '+t(K.CATS[k].n)+' ('+cs.n+' '+t('times')+').'}}
 var an=K.analyze(a);if(an.hasData){var mm=Object.keys(an.byMerch).map(function(k){return an.byMerch[k]}).filter(function(x){return low.indexOf(x.n.toLowerCase().split(' ')[0])>-1})[0];if(mm)return t('You spent')+' AED '+fmt0(mm.total)+' '+t('at')+' '+esc(mm.n)+' ('+mm.count+' '+t('times')+').'}
 return t('Right now you have')+' AED '+fmt(c.free)+' '+t('safe to spend for')+' '+c.p.left+' '+t('days, about')+' AED '+fmt(Math.max(0,c.perDay))+' '+t('a day. Your stash is')+' AED '+fmt(c.stash||c.stashTotal)+'. '+t('Ask me things like "how much did I spend on delivery?" or "can I afford 60?"');
}
function chatSheet(kind,a,c){
 var ch=ui.chat;
 var head=kind==='tmoo'?'<h2 style="font-size:22px">'+t('Talk Me Out Of It')+'</h2><p class="mut" style="font-size:13px;margin-top:4px">'+esc(ch.item||t('This purchase'))+' · AED '+fmt(ch.price)+'</p>':
  '<h2 style="font-size:22px">'+t('Ask Sanam')+'</h2><div class="seg" style="margin-top:10px" role="group">'+[['normal','Straight'],['roast','Roast me'],['hype','Hype me']].map(function(x){return '<button class="'+(ch.mode===x[0]?'on':'')+'" data-a="chat-mode" data-v="'+x[0]+'" aria-pressed="'+(ch.mode===x[0])+'">'+t(x[1])+'</button>'}).join('')+'</div>';
 var msgs=ch.msgs.map(function(m){return m.role==='assistant'?'<div style="display:flex;gap:10px;align-items:flex-end;margin-top:12px">'+'<span style="flex:none;width:34px;height:34px;border-radius:10px;background:#1C2127;display:flex;align-items:center;justify-content:center;overflow:hidden">'+K.head(30)+'</span>'+'<div class="bubble" style="white-space:pre-wrap">'+esc(m.text)+(m.src?'<span class="mut" style="display:block;font-size:11px;margin-top:6px">'+esc(m.src)+'</span>':'')+'</div></div>':'<div style="display:flex;justify-content:flex-end;margin-top:12px"><div class="bubble me">'+esc(m.text)+'</div></div>'}).join('');
 var sugg=kind==='tmoo'?[t('But I really need it'),t('It\'s on sale though'),t('Okay, convince me')]:[t('How much did I spend on delivery?'),t('Can I afford 80 for dinner?'),t('Where is my money going?')];
 return head+'<div id="chat-log" style="margin-top:6px;max-height:46vh;overflow:auto">'+msgs+(ch.busy?'<div style="display:flex;gap:10px;align-items:flex-end;margin-top:12px">'+'<span style="flex:none;width:34px;height:34px;border-radius:10px;background:#1C2127;display:flex;align-items:center;justify-content:center;overflow:hidden">'+K.head(30)+'</span>'+'<div class="bubble" id="chat-live">'+esc(ch.live||t('Thinking…'))+'</div></div>':'')+'</div>'+
 '<div class="chips" style="margin-top:12px">'+sugg.map(function(s){return '<button class="chip" data-a="chat-suggest" data-v="'+esc(s)+'"'+(ch.busy?' disabled':'')+'>'+esc(s)+'</button>'}).join('')+'</div>'+
 '<form data-f="chat" novalidate style="display:flex;gap:8px;margin-top:12px"><label class="sr" for="chat-in">'+t('Message')+'</label><input id="chat-in" class="inp" name="q" maxlength="300" placeholder="'+t('Type a message')+'" autocomplete="off"'+(ch.busy?' disabled':'')+'><button class="btn" style="width:auto;padding:0 18px"'+(ch.busy?' disabled':'')+'>'+t('Send')+'</button></form>'+
 (kind==='tmoo'?'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn2" data-a="tmoo-skip">'+t('You win, skip it')+'</button><button class="btn2" data-a="tmoo-wish">'+t('Cool off 48h')+'</button></div>':'')+
 '<p class="mut" style="font-size:11px;margin-top:10px;line-height:1.4">'+(ch.ai===false?t('Sanam is using quick answers on this device.'):t('Sanam uses Claude to reply. Your Khabbi numbers and recent payments are sent to answer; nothing is saved by Khabbi.'))+'</p>';
}
K.sheets.tmoo=function(a,c){return chatSheet('tmoo',a,c)};
K.sheets.ask=function(a,c){return chatSheet('ask',a,c)};
function scrollChat(){var l=document.getElementById('chat-log');if(l)l.scrollTop=l.scrollHeight}
K.afterRender.push(function(){if(ui.sheet&&(ui.sheet.type==='tmoo'||ui.sheet.type==='ask'))scrollChat()});
function send(text){
 var a=K.acct(),c=K.calc(a),ch=ui.chat,kind=ui.sheet&&ui.sheet.type;if(!ch||ch.busy)return;
 if(text)ch.msgs.push({role:'user',text:text});ch.busy=true;ch.live='';K.render();
 var data=JSON.stringify(ctx(a,c));
 var sys=kind==='tmoo'?PERSONA+' The user is thinking about buying: "'+String(ch.item||'something').slice(0,60)+'" for AED '+ch.price+'. Your job is to talk them out of it in a fun, kind, honest way. Use 1-2 specific numbers from DATA (for example how many days of free money it costs, or how far it would push their stash goal). Suggest one better option (wait 48 hours, a cheaper choice, or stash the money). If the purchase is clearly essential (rent, medicine, food basics), say it\'s fine and help them find a cheaper way instead. Max 80 words. End with a short question. '+lang():
  PERSONA+' Answer the user\'s question about their money. If DATA doesn\'t have the answer, say so honestly. Max 110 words. '+(ch.mode==='roast'?'Mode ROAST: tease their spending habits playfully, like a cheeky friend. Never mean, never about looks, identity, family or religion. End with one useful tip.':ch.mode==='hype'?'Mode HYPE: be their biggest fan, celebrate wins with real numbers from DATA, then one gentle tip.':'Mode STRAIGHT: clear, friendly and direct.')+' '+lang();
 var convo=[{role:'user',content:sys+'\n\nDATA:\n'+data+'\n\n'+(ch.msgs.length?'':(kind==='tmoo'?'Start the conversation.':''))}];
 if(ch.msgs.length){convo[0].content+='Conversation so far follows.';ch.msgs.forEach(function(m){convo.push({role:m.role==='assistant'?'assistant':'user',content:m.text})});if(convo[convo.length-1].role!=='user')convo.push({role:'user',content:'Continue.'})}
 var fallback=function(){var ans=K.brain?(kind==='tmoo'?K.brain.tmoo(a,c,ch,text):K.brain.ask(a,c,ch,text||'')):(kind==='tmoo'?tmooFallback(a,c,ch.item,ch.price):askFallback(a,c,text||''));ch.msgs.push({role:'assistant',text:ans.replace(/<[^>]+>/g,'')});ch.busy=false;ch.ai=false;K.render()};
 use('sample').then(function(sample){
  if(!sample)return fallback();
  var ctl=new AbortController();ui.sheet.abort=ctl;
  return sample(convo,{signal:ctl.signal,cache:false,modelTier:'default',onText:function(x){ch.live=x.text;var el=document.getElementById('chat-live');if(el){el.textContent=x.text;scrollChat()}}}).then(function(r){
   ch.msgs.push({role:'assistant',text:(r&&r.text||'').trim()||t('Hmm, I lost my words. Try again?')});ch.busy=false;ch.ai=true;K.render();
  }).catch(function(e){if(e&&e.name==='AbortError')return;console.warn(e);if(e&&e.code==='rate_limited'){ch.msgs.push({role:'assistant',text:t('I need a short break. Try again in a minute.')});ch.busy=false;K.render();return}fallback()});
 });
}
A['tmoo-open']=function(el){var a=K.acct(),item,price,wid=el.dataset.id;
 if(wid){var w=(a.wishlist||[]).filter(function(x){return x.id===wid})[0];if(!w)return;item=w.name;price=w.price}else{item=ui.ck.label||K.cat(ui.ck.cat).n;price=num(ui.ck.price)}
 if(!(price>0))return;ui.chat={item:item,price:r2(price),wid:wid,msgs:[],mode:'normal'};K.openSheet('tmoo',{tall:true,nofocus:true});send(null)};
A['ask-open']=function(){if(!ui.chat||ui.chat.kind!=='ask')ui.chat={kind:'ask',msgs:[],mode:'normal'};K.openSheet('ask',{tall:true})};
A['chat-mode']=function(el){ui.chat.mode=el.dataset.v;K.render()};
A['chat-suggest']=function(el){send(el.dataset.v)};
F.chat=function(f){var q=f.q.value.trim();if(!q)return;send(q)};
A['tmoo-skip']=function(){var ch=ui.chat;ui.sheet=null;if(ch.wid){A['wish-skip']({dataset:{id:ch.wid}});return}ui.ck.price=String(ch.price);A['ck-skip']()};
A['tmoo-wish']=function(){var ch=ui.chat,a=K.acct();if(ch.wid){ui.sheet=null;K.render();return}(a.wishlist=a.wishlist||[]).push({id:K.uid(),name:ch.item,price:ch.price,at:Date.now(),until:Date.now()+48*36e5,status:'waiting'});K.save();ui.sheet=null;ui.ck={cat:'eat',label:'',price:''};ui.tab='grow';ui.growSeg='wish';K.toast(t('Cooling off for 48 hours'));K.render()};

/* ---------- money calendar ---------- */
function events(a,c){
 var now=Date.now(),y=new Date().getFullYear(),list=[];
 var add=function(d,n,tip,approx,kind){if(+d>=now-DAY)list.push({d:+d,n:n,tip:tip,approx:approx,kind:kind||'uae'})};
 var fixed=[
  [new Date(2026,11,31),'New Year\'s Eve','Nights out add up fast. Set a number before you go and check with me before extras.'],
  [new Date(2027,1,8),'Ramadan begins','Iftars out and suhoor deliveries pile up. Pick a weekly iftar-out budget now.',true],
  [new Date(2027,2,9),'Eid al-Fitr','Start an Eidiya and gifts stash a few weeks early so Eid doesn\'t empty your account.',true],
  [new Date(2027,4,16),'Eid al-Adha','Travel and gifts cost more around Eid. Stash a little each week before.',true],
  [new Date(2027,6,1),'Summer travel season','Flights are cheaper booked early. Start a travel stash and track it here.'],
  [new Date(2027,7,25),'Back to uni','Books, supplies and a new routine. Plan them as bills, and ask for student discounts.'],
  [new Date(2027,10,11),'11.11 sales','Add wants to your wishlist now. Only buy if the price really drops.'],
  [new Date(2027,10,26),'White Friday','Big discounts, bigger temptations. Shop from your wishlist only.']
 ];
 fixed.forEach(function(f){add(f[0],f[1],f[2],f[3])});
 var dsfEnd=new Date(y+(new Date().getMonth()>=11?1:0),0,31);if(new Date().getMonth()===11||new Date().getMonth()===0)add(new Date(),'Dubai Shopping Festival is on','Sales everywhere until late January. Shop from your wishlist, not the mall.',false,'now');
 add(c.p.next,'Payday','Payday Autopilot will have your split ready.',false,'me');
 c.due.forEach(function(d){add(d.due,d.plan.provider+' payment','AED '+fmt(d.amount)+' · '+d.plan.item,false,'me')});
 (a.trials||[]).forEach(function(x){if(!x.done)add(x.end,x.name+' trial ends','Cancel before this date if you don\'t want to pay.',false,'me')});
 return list.sort(function(x,y){return x.d-y.d}).slice(0,10);
}
K.events=function(a,c){return events(a,c)};
function vCalendar(a,c){
 return '<div class="card" style="margin-top:10px;padding:4px 16px">'+events(a,c).map(function(e){var me=e.kind==='me',now=e.kind==='now';return '<div class="row" style="align-items:flex-start"><div style="width:52px;flex:none;text-align:center;padding-top:2px"><p class="num" style="font-size:18px;color:'+(me?'#FFC83D':now?'#3DDC97':'#EAECEF')+'">'+(now?t('Now'):new Date(e.d).getDate())+'</p><p class="mut" style="font-size:11px">'+(now?'':new Date(e.d).toLocaleDateString(db.lang==='ar'?'ar-AE':'en-GB',{month:'short'}))+'</p></div><div class="grow"><p style="font-weight:600;font-size:14px">'+esc(me?e.n:t(e.n))+(e.approx?' <span class="mut" style="font-size:11px">('+t('date may shift')+')</span>':'')+'</p><p class="mut" style="font-size:12px;margin-top:2px;line-height:1.4">'+esc(me?e.tip:t(e.tip))+'</p></div></div>'}).join('')+'</div><p class="mut" style="font-size:11px;margin-top:6px">'+t('Islamic dates depend on the moon sighting and can move by a day or two.')+'</p>';
}

/* ---------- friends ---------- */
function vFriends(a){
 var fr=a.friends||[],sp=(a.splits||[]).slice().reverse(),gl=a.groupGoals||[];
 var owed={};sp.forEach(function(s){s.shares.forEach(function(x){if(!x.paid)owed[x.fid]=(owed[x.fid]||0)+x.amount})});
 var total=sum(Object.keys(owed).map(function(k){return owed[k]}));var nameOf=function(id){var f=fr.filter(function(x){return x.id===id})[0];return f?f.name:'?'};
 return '<div class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center"><span class="ico">'+ic(I.users,'#FFC83D',18)+'</span><div class="grow"><p class="mut" style="font-size:12px">'+t('Friends owe you')+'</p><p class="num" style="font-size:22px">AED '+fmt(total)+'</p></div><button class="btn" style="width:auto;padding:0 14px;min-height:44px;font-size:14px" data-a="sheet" data-s="split">'+t('Split a bill')+'</button></div>'+
 (Object.keys(owed).length?'<div class="card" style="margin-top:10px;padding:4px 16px">'+Object.keys(owed).map(function(k){return '<div class="row"><span class="ico" style="font-weight:700">'+esc(nameOf(k).charAt(0).toUpperCase())+'</span><p class="grow" style="font-weight:600;font-size:14px">'+esc(nameOf(k))+'</p><span class="num" style="margin-inline-end:8px">AED '+fmt(owed[k])+'</span><button class="chip" data-a="friend-paid" data-id="'+k+'">'+t('Paid me')+'</button></div>'}).join('')+'</div>':'')+
 (sp.length?'<p class="mut" style="font-size:12px;margin-top:10px">'+t('Recent splits')+': '+sp.slice(0,3).map(function(s){return esc(s.what)+' (AED '+fmt0(s.total)+')'}).join(', ')+'</p>':'')+
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><p style="font-weight:700">'+t('Save together')+'</p><button class="link" data-a="sheet" data-s="ggoal">+ '+t('New')+'</button></div>'+
 (gl.length?gl.map(function(g){var have=sum(g.adds.map(function(x){return x.amount}));return '<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between"><p style="font-weight:700">'+esc(g.name)+'</p><span class="num">AED '+fmt0(have)+' / '+fmt0(g.target)+'</span></div><div style="margin-top:10px">'+K.bar(have/g.target)+'</div><p class="mut" style="font-size:12px;margin-top:8px">'+esc([t('You')].concat(g.members.map(nameOf)).join(', '))+'</p><button class="btn2" style="margin-top:10px;min-height:42px;font-size:14px" data-a="sheet" data-s="gadd" data-id="'+g.id+'">'+t('Add money')+'</button></div>'}).join(''):'<p class="mut" style="font-size:13px;margin-top:6px">'+t('Saving for a trip or a gift with friends? Track it together here.')+'</p>')+
 '<div class="card" style="margin-top:12px;border-style:dashed"><p style="font-weight:700;font-size:14px">'+t('Friends leaderboard')+'</p><p class="mut" style="font-size:13px;margin-top:4px;line-height:1.4">'+t('Coming when real accounts go live: compare savings as a %, never amounts.')+'</p></div>';
}
K.sheets.split=function(a){var fr=a.friends||[],s=ui.sheet;return '<h2 style="font-size:22px">'+t('Split a bill')+'</h2><form data-f="split" novalidate><label class="field"><span>'+t('What was it?')+'</span><input class="inp" name="what" maxlength="40" placeholder="'+t('e.g. Brunch')+'"></label><label class="field"><span>'+t('Total you paid (AED)')+'</span><input class="inp num" name="total" inputmode="decimal"></label><p class="mut" style="font-size:13px;margin-top:12px">'+t('Split equally with')+'</p><div class="chips" style="margin-top:6px">'+fr.map(function(f){return '<label class="chip" style="cursor:pointer"><input type="checkbox" name="f" value="'+f.id+'" style="accent-color:#FFC83D">'+esc(f.name)+'</label>'}).join('')+'</div><div style="display:flex;gap:8px;margin-top:10px"><label class="sr" for="newf">'+t('Add a friend')+'</label><input id="newf" class="inp" name="newf" maxlength="24" placeholder="'+t('Add a friend\'s name')+'" style="height:44px"></div><label class="field"><span>'+t('Category for your share')+'</span><select class="inp" name="cat">'+K.QUICK.map(function(k){return '<option value="'+k+'">'+t(K.CATS[k].n)+'</option>'}).join('')+'</select></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Split it')+'</button></form>'};
F.split=function(f){var a=K.acct(),tot=num(f.total.value),what=f.what.value.trim()||t('Bill');a.friends=a.friends||[];var ids=[].slice.call(f.querySelectorAll('input[name=f]:checked')).map(function(x){return x.value});var nf=f.newf.value.trim();
 if(nf){nf.split(',').forEach(function(n){n=n.trim();if(n){var id=K.uid();a.friends.push({id:id,name:n.slice(0,24)});ids.push(id)}})}
 if(!(tot>0)||!ids.length){ui.err=t('Add the total and at least one friend.');return K.render()}
 var share=r2(tot/(ids.length+1));(a.splits=a.splits||[]).push({id:K.uid(),what:what,total:r2(tot),ts:Date.now(),shares:ids.map(function(id){return{fid:id,amount:share,paid:false}})});
 K.addEntry({type:'spend',amount:share,cat:f.cat.value,label:what+' ('+t('my share')+')'});K.save();ui.sheet=null;K.toast(t('Split! Each person owes')+' AED '+fmt(share));K.render()};
A['friend-paid']=function(el){var a=K.acct();(a.splits||[]).forEach(function(s){s.shares.forEach(function(x){if(x.fid===el.dataset.id)x.paid=true})});K.save();K.toast(t('Marked as paid'));K.render()};
K.sheets.ggoal=function(a){var fr=a.friends||[];return '<h2 style="font-size:22px">'+t('Save together')+'</h2><form data-f="ggoal" novalidate><label class="field"><span>'+t('Goal')+'</span><input class="inp" name="name" maxlength="40" placeholder="'+t('e.g. Trip to Oman')+'"></label><label class="field"><span>'+t('Target (AED)')+'</span><input class="inp num" name="target" inputmode="decimal"></label><p class="mut" style="font-size:13px;margin-top:12px">'+t('Who\'s in?')+'</p><div class="chips" style="margin-top:6px">'+fr.map(function(f){return '<label class="chip" style="cursor:pointer"><input type="checkbox" name="f" value="'+f.id+'" style="accent-color:#FFC83D">'+esc(f.name)+'</label>'}).join('')+'</div><input class="inp" name="newf" maxlength="60" placeholder="'+t('Add names, separated by commas')+'" style="height:44px;margin-top:10px" aria-label="'+t('Add names, separated by commas')+'"><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Create')+'</button></form>'};
F.ggoal=function(f){var a=K.acct(),n=f.name.value.trim(),tg=num(f.target.value);a.friends=a.friends||[];var ids=[].slice.call(f.querySelectorAll('input[name=f]:checked')).map(function(x){return x.value});f.newf.value.split(',').forEach(function(x){x=x.trim();if(x){var id=K.uid();a.friends.push({id:id,name:x.slice(0,24)});ids.push(id)}});
 if(!n||!(tg>0)){ui.err=t('Add a goal name and a target.');return K.render()}(a.groupGoals=a.groupGoals||[]).push({id:K.uid(),name:n,target:r2(tg),members:ids,adds:[]});K.save();ui.sheet=null;K.render()};
K.sheets.gadd=function(a){var g=(a.groupGoals||[]).filter(function(x){return x.id===ui.sheet.id})[0];if(!g)return '';var fr=a.friends||[];return '<h2 style="font-size:22px">'+esc(g.name)+'</h2><form data-f="gadd" novalidate><label class="field"><span>'+t('Who added money?')+'</span><select class="inp" name="who"><option value="me">'+t('Me')+'</option>'+g.members.map(function(id){var f=fr.filter(function(x){return x.id===id})[0];return f?'<option value="'+id+'">'+esc(f.name)+'</option>':''}).join('')+'</select></label><label class="field"><span>'+t('Amount (AED)')+'</span><input class="inp num" name="amount" inputmode="decimal"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px">'+t('Add')+'</button></form>'};
F.gadd=function(f){var a=K.acct(),g=(a.groupGoals||[]).filter(function(x){return x.id===ui.sheet.id})[0],n=num(f.amount.value);if(!(n>0)){ui.err=t('Enter an amount.');return K.render()}g.adds.push({who:f.who.value,amount:r2(n),ts:Date.now()});K.save();ui.sheet=null;var have=sum(g.adds.map(function(x){return x.amount}));if(have>=g.target)K.celebrate(t('Group goal reached')+': <b>'+esc(g.name)+'</b>!');K.render()};

/* ---------- weekly recap ---------- */
function weekStats(a,c){
 var from=+c.p.today-6*DAY,es=(a.entries||[]).filter(function(e){return e.ts>=from&&e.src!=='stmt'});
 var spent=sum(es.filter(function(e){return e.type==='spend'}).map(function(e){return e.amount})),skipped=sum(es.filter(function(e){return e.type==='skip'}).map(function(e){return e.amount})),stashed=sum(es.filter(function(e){return e.type==='stash'&&e.amount>0}).map(function(e){return e.amount}));
 var bc={};es.filter(function(e){return e.type==='spend'}).forEach(function(e){var k=K.catKey(e.cat);bc[k]=(bc[k]||0)+e.amount});var top=Object.keys(bc).sort(function(x,y){return bc[y]-bc[x]})[0];
 var plan=c.daily*7,pct=plan>0?Math.round((1-spent/plan)*100):0;
 return{spent:spent,skipped:skipped,stashed:stashed,top:top,pct:pct,streak:c.streak};
}
function drawRecap(a,c){
 var w=weekStats(a,c),m=K.mood(c,a),cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var g=cv.getContext('2d');
 g.fillStyle='#0B0E11';g.fillRect(0,0,1080,1350);g.fillStyle='#14181D';g.beginPath();g.roundRect?g.roundRect(60,520,960,690,48):g.rect(60,520,960,690);g.fill();
 var font=function(wt,sz){return wt+' '+sz+'px "Space Grotesk", Inter, system-ui, sans-serif'};
 g.fillStyle='#FFC83D';g.font=font(700,54);g.fillText('khabbi',80,120);g.fillStyle='#8B949E';g.font=font(500,36);g.fillText(t('My week with Sanam'),80,180);
 g.fillStyle='#EAECEF';g.font=font(700,92);g.fillText((w.pct>=0?w.pct+'% ':Math.abs(w.pct)+'% ')+(w.pct>=0?t('under'):t('over')),80,330);g.font=font(500,40);g.fillStyle='#B7BDC6';g.fillText(t('my daily plan this week'),80,390);
 var rows=[[t('Spent'),'AED '+fmt0(w.spent),'#FF6B6B'],[t('Skipped'),'AED '+fmt0(w.skipped),'#EAECEF'],[t('Stashed'),'AED '+fmt0(w.stashed),'#3DDC97'],[t('Streak'),w.streak+' '+t('days'),'#FFC83D'],[t('Top spend'),w.top?t(K.CATS[w.top].n):'—','#EAECEF']];
 rows.forEach(function(r,i){var y=610+i*118;g.fillStyle='#8B949E';g.font=font(500,40);g.fillText(r[0],120,y);g.fillStyle=r[2];g.font=font(700,52);g.textAlign='right';g.fillText(r[1],960,y);g.textAlign='left';if(i<rows.length-1){g.fillStyle='#1F252C';g.fillRect(120,y+40,840,2)}});
 g.fillStyle='#8B949E';g.font=font(500,30);g.fillText(t('Payday sorted. Stash the rest.'),80,1290);
 return new Promise(function(res){var img=new Image();img.onload=function(){g.drawImage(img,610,40,420,392);res(cv)};img.onerror=function(){res(cv)};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(K.sanamRaw(m,K.hump(c)))});
}
K.sheets.recap=function(){return '<h2 style="font-size:22px">'+t('Your weekly recap')+'</h2><p class="mut" style="font-size:13px;margin-top:4px">'+t('Share it on TikTok or Instagram stories.')+'</p><div id="recap-img" style="margin-top:12px;min-height:200px;display:flex;align-items:center;justify-content:center" class="mut">'+t('Drawing…')+'</div><button class="btn" style="margin-top:12px" data-a="recap-save" id="recap-save" disabled>'+ic(I.share,'#0B0E11',18)+t('Save image')+'</button><p class="mut" style="font-size:12px;margin-top:8px;text-align:center" id="recap-note">'+t('Or press and hold the picture to save it.')+'</p>'};
var lastRecap=null;
K.afterRender.push(function(){var box=document.getElementById('recap-img');if(!box||box.dataset.done)return;box.dataset.done='1';var a=K.acct(),c=K.calc(a);drawRecap(a,c).then(function(cv){cv.toBlob(function(b){lastRecap=b;var u=URL.createObjectURL(b);box.innerHTML='<img src="'+u+'" alt="'+t('Weekly recap picture')+'" style="width:100%;border-radius:16px;border:1px solid #1F252C">';var s=document.getElementById('recap-save');if(s)s.disabled=false},'image/png')})});
A['recap-save']=function(){if(!lastRecap)return;use('downloads').then(function(d){if(d){return d.save({filename:'khabbi-week.png',data:lastRecap}).then(function(){K.toast(t('Saved'))}).catch(function(){K.toast(t('Not saved'))})}var url=URL.createObjectURL(lastRecap),el=document.createElement('a');el.href=url;el.download='khabbi-week.png';document.body.appendChild(el);el.click();el.remove()})};

/* ---------- Me tab ---------- */
K.V.tab_me=function(a,c){
 var p=a.plan,r=function(k,v){return '<div class="row"><p class="grow tx2" style="font-size:14px">'+k+'</p><p class="num" style="font-weight:600">'+v+'</p></div>'},w=weekStats(a,c),sec=ui.meSec;
 return '<div class="top"><h1 style="font-size:24px">'+t('Me')+'</h1><button class="chip" data-a="lang">'+ic(I.globe,'#B7BDC6',14)+(db.lang==='ar'?'English':'العربية')+'</button></div>'+
 '<div class="card" style="margin-top:14px;display:flex;gap:14px;align-items:center"><span style="width:56px;height:56px;border-radius:18px;background:#FFC83D;display:flex;align-items:center;justify-content:center;overflow:hidden">'+K.head(50)+'</span><div class="grow"><p style="font-weight:700;font-size:17px">'+esc(a.name)+'</p><p class="mut" style="font-size:13px;margin-top:2px;overflow:hidden;text-overflow:ellipsis">'+(/@/.test(a.email)?esc(a.email):t('Early version'))+'</p></div></div>'+(K.backupCard?K.backupCard(a):'')+
 '<button class="card promo" data-a="sheet" data-s="recap" style="margin-top:12px">'+ic(I.share,'#FFC83D',22)+'<span class="grow" style="text-align:start"><b>'+t('Your weekly recap')+'</b><br><span class="mut" style="font-size:13px">'+(w.pct>=0?w.pct+'% '+t('under plan'):Math.abs(w.pct)+'% '+t('over plan'))+' · '+t('skipped')+' AED '+fmt0(w.skipped)+'</span></span>'+ic('<path d="M9 5l7 7-7 7"/>','#8B949E',18)+'</button>'+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Money calendar')+'</h2>'+vCalendar(a,c)+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Friends')+'</h2>'+vFriends(a)+
 '<h2 style="font-size:18px;margin-top:20px">'+t('Your plan')+'</h2><div class="card" style="margin-top:10px;padding:4px 16px">'+r(t('Monthly income'),'AED '+fmt(p.income))+r(t('Payday'),K.nth(p.payday)+' '+t('of the month'))+r(t('Bills'),'AED '+fmt(c.bills))+r(t('Cushion'),'AED '+fmt(p.cushion))+r(t('Stash goal'),p.goal?'AED '+fmt0(p.goal):t('None'))+r(t('Free each month'),'AED '+fmt(c.cycle))+'</div>'+
 '<button class="btn2" style="margin-top:12px" data-a="edit-plan">'+t('Edit plan')+'</button><button class="btn2" style="margin-top:10px" data-a="open-import">'+ic(I.upload,'#EAECEF',18)+'&nbsp;'+t('Add another statement')+'</button>'+
 '<button class="btn2" style="margin-top:20px" data-a="data-export">'+t('Download my data')+'</button>'+
 '<button class="btn2" style="margin-top:10px" data-a="signout">'+t('Sign out')+'</button>'+
 '<button class="btn2" style="margin-top:10px;color:#FF6B6B;border-color:#3A1A1C" data-a="delete">'+(ui.confirmDel?t('Tap again to delete everything'):t('Delete my data'))+'</button>'+
 '<p class="demo">'+t('Khabbi helps you plan spending. It isn\'t financial or investment advice.')+' '+(K.cloudStatus&&K.cloudStatus()==='synced'?t('Your data is saved to your account and shows on all your devices.'):(K.live&&K.live.on()?t('Early version: your budget stays on this phone. Only features you turn on or share (backup, votes, Jam\'iya, Apple Pay) go online.'):t('Demo: data is saved in this browser only.')))+'</p>'+(K.legalLinks?K.legalLinks():'');
};
A['edit-plan']=function(){K.go(function(){ui.editing=true;ui.ob=null;ui.step=1})};
A['open-import']=function(){ui.imp={status:'idle'};K.go(function(){ui.tab='money';ui.importing=true})};
A.signout=function(){db.session=null;K.save();ui.auth='welcome';ui.tab='home';ui.sheet=null;ui.cel=null;ui.chat=null;K.go(function(){})};
A['delete']=function(){if(!ui.confirmDel){ui.confirmDel=true;return K.render()}delete db.accounts[db.session];db.session=null;K.save();ui.confirmDel=false;ui.auth='welcome';ui.cel=null;K.toast(t('Your data was deleted'));K.go(function(){})};
})(K);
