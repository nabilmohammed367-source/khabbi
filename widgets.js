/* Home cards people can pin from Grow and Money, to make Home their own */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;
var CARDS=[
 {id:'jamiya',n:'Jam\'iya',d:'Your savings circle with friends',i:I.jamiya||I.users,col:'#7FD3FF'},
 {id:'stash',n:'Stash goal',d:'Your goal and Sanam\'s hump',i:I.jar,col:'#3DDC97'},
 {id:'wish',n:'Wishlist',d:'Next item cooling off',i:I.gift,col:'#FFC83D'},
 {id:'challenge',n:'Challenge',d:'Your active challenge',i:I.trophy,col:'#FFC83D'},
 {id:'autopilot',n:'Payday Autopilot',d:'Your next payday split',i:I.bolt,col:'#FFC83D'},
 {id:'invest',n:'Practice invest',d:'Your practice pot',i:I.grow,col:'#7FA7FF'},
 {id:'learn',n:'Investing basics',d:'Your lesson progress',i:I.book,col:'#A5B4FC'},
 {id:'deals',n:'Deal radar',d:'Money saved with deals',i:I.tag,col:'#3DDC97'},
 {id:'subs',n:'Subscriptions',d:'What you pay each month',i:I.repeat,col:'#FF6B9A'},
 {id:'week',n:'This week',d:'Spent in the last 7 days',i:I.list,col:'#FF9F6B'},
 {id:'calendar',n:'Coming up',d:'Next money date',i:I.cal,col:'#7FD3FF'},
 {id:'rewards',n:'Rewards',d:'Hump coins and the Jet Ski Race',i:I.trophy,col:'#7FD3FF'}
];
function pinned(a){if(!a.home)a.home={cards:['jamiya','rewards']};return a.home.cards.filter(function(id){return CARDS.some(function(c){return c.id===id})})}
function card(id,a,c){
 var def=CARDS.filter(function(x){return x.id===id})[0],v='',sub='',act='',val='';
 if(id==='stash'){v='AED '+fmt0(c.stashTotal);sub=c.goal?Math.round(c.prog*100)+'% '+t('of')+' AED '+fmt0(c.goal):t('No goal yet');act='data-a="grow-to" data-v="stash"';val=c.goal?K.bar(c.prog):''}
 else if(id==='wish'){var w=(a.wishlist||[]).filter(function(x){return x.status==='waiting'}).sort(function(x,y){return x.until-y.until})[0];if(w){var left=w.until-Date.now(),h=Math.ceil(left/36e5);v=esc(w.name);sub=left<=0?t('Cool-off done'):(h>=24?Math.ceil(h/24)+' '+t('days'):h+' '+t('hours'))+' '+t('left')+' · AED '+fmt0(w.price)}else{v=t('Empty');sub=t('Add something you want')}act='data-a="grow-to" data-v="wish"'}
 else if(id==='challenge'){var act2=a.challenges||{},ids=Object.keys(act2),ch=ids.length?K.CH.filter(function(x){return x.id===ids[0]})[0]:null;if(ch){var pr=K.chProgress(a,c,ch,act2[ch.id]);v=t(ch.n);sub=(ch.unit==='AED'?'AED '+fmt0(pr.v):Math.floor(pr.v))+' / '+ch.goal+(ch.unit==='AED'?'':' '+t(ch.unit));val=K.bar(Math.min(1,pr.v/ch.goal),pr.failed?'#FF6B6B':'#FFC83D')}else{v=t('None yet');sub=t('Pick a challenge')}act='data-a="grow-to" data-v="challenges"'}
 else if(id==='autopilot'){var ap=a.autopilot||{},base=Math.max(0,c.budget),s=base*(ap.stash||10)/100+base*(ap.invest||5)/100,done=ap.lastCycle===+c.p.prev;v=done?t('Done'):'AED '+fmt0(s);sub=done?t('Next')+': '+K.dshort(c.p.next):t('Ready to set aside');act='data-a="grow-to" data-v="autopilot"'}
 else if(id==='invest'){var r=0.04/12,x=c.investTotal;for(var m=0;m<60;m++)x*=1+r;v='AED '+fmt0(c.investTotal);sub=c.investTotal?t('Pretend 5 years at 4%')+': AED '+fmt0(x):t('Start a practice pot');act='data-a="grow-to" data-v="invest"'}
 else if(id==='learn'){var n=Object.keys(a.lessons||{}).length;v=n+' / 5';sub=n>=5?t('All done!'):t('Next')+': '+t(['What is investing?','Risk and your cushion first','Don\'t put all your eggs in one basket','Fees quietly eat your money','Time, patience and halal options'][Math.min(n,4)]);val=K.bar(n/5,'#A5B4FC');act='data-a="grow-to" data-v="learn"'}
 else if(id==='deals'){var sv=sum((a.dealLog||[]).map(function(x){return x.saved}));v='AED '+fmt(sv);sub=(a.deals||[]).length+' '+t('saved deals');act='data-a="seg-to" data-v="deals"'}
 else if(id==='subs'){var ss=K.subsList(a).filter(function(x){return x.status!=='cancel'}),tot=sum(ss.map(function(x){return x.amount}));v='AED '+fmt0(tot);sub=ss.length+' '+t('a month')+' · AED '+fmt0(tot*12)+'/'+t('yr');act='data-a="seg-to" data-v="bills"'}
 else if(id==='week'){var wk=0;for(var i=0;i<7;i++)wk+=c.spendOn(new Date(+c.p.today-i*DAY));var plan=c.daily*7;v='AED '+fmt0(wk);sub=plan>0?Math.abs(Math.round((1-wk/plan)*100))+'% '+(wk<=plan?t('under plan'):t('over plan')):'';act='data-a="seg-to" data-v="feed"'}
 else if(id==='calendar'){var ev=K.events?K.events(a,c)[0]:null;if(ev){v=K.dshort(ev.d);sub=esc(ev.kind==='me'?ev.n:t(ev.n))}else{v='—';sub=''}act='data-a="tab" data-t="me"'}
 if(id==='jamiya'){var jl=(a.jamiyas||[]).filter(function(j){return !K.jamInfo(j).done});if(jl.length){var j=jl[0],inf=K.jamInfo(j),mine=inf.rec===(j.members.filter(function(m){return m.me})[0]||{}).id;v='AED '+fmt0(inf.pot);sub=esc(j.name)+' · '+(inf.r<0?t('Starts')+' '+K.dshort(inf.due):(mine?t('Your turn this month!'):t('Round')+' '+(inf.r+1)+'/'+inf.n))}else{v=t('Start one');sub=t('Save with friends, no interest')}act='data-a="grow-to" data-v="jamiya"'}
 if(id==='rewards'){var ud=K.uniqueDone(a);v=K.coins(a)+' '+t('coins');sub=t('Jet Ski Race')+': '+ud+'/5';val=K.bar(ud/5,'#7FD3FF');act='data-a="grow-to" data-v="challenges"'}
 return '<button class="hw" '+act+'><span class="hwt">'+ic(def.i,def.col,14)+t(def.n)+'</span><span class="hwv" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+v+'</span>'+(sub?'<span class="hws">'+sub+'</span>':'')+(val?'<span style="margin-top:auto">'+val+'</span>':'')+'</button>';
}
K.homeWidgets=function(a,c){
 var ids=pinned(a);
 return '<div style="margin-top:20px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:18px">'+t('My home')+'</h2><button class="chip" data-a="sheet" data-s="home-edit">'+ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>','#B7BDC6',14)+t('Customize')+'</button></div>'+
 (ids.length?'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px">'+ids.map(function(id){return card(id,a,c)}).join('')+'</div>':'<button class="card promo" data-a="sheet" data-s="home-edit" style="margin-top:10px">'+ic(I.plus,'#FFC83D',20)+'<span class="grow" style="text-align:start"><b>'+t('Add cards to your home')+'</b><br><span class="mut" style="font-size:13px">'+t('Pin your stash, wishlist, challenges and more.')+'</span></span></button>')+'</div>';
};
K.sheets=K.sheets||{};
K.sheets['home-edit']=function(a){
 var ids=pinned(a);
 var rows=ids.map(function(id,i){var d=CARDS.filter(function(x){return x.id===id})[0];return '<div class="row"><span class="ico">'+ic(d.i,d.col,18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t(d.n)+'</p><p class="mut" style="font-size:12px">'+t(d.d)+'</p></div><button class="ico" style="border:0;cursor:pointer;width:40px;height:40px" data-a="hw-move" data-id="'+id+'" data-d="-1" aria-label="'+t('Move up')+' '+t(d.n)+'"'+(i===0?' disabled':'')+'>'+ic('<path d="M6 15l6-6 6 6"/>',i===0?'#3A424C':'#EAECEF',18)+'</button><button class="ico" style="border:0;cursor:pointer;width:40px;height:40px" data-a="hw-move" data-id="'+id+'" data-d="1" aria-label="'+t('Move down')+' '+t(d.n)+'"'+(i===ids.length-1?' disabled':'')+'>'+ic('<path d="M6 9l6 6 6-6"/>',i===ids.length-1?'#3A424C':'#EAECEF',18)+'</button><button class="ico" style="border:0;cursor:pointer;width:40px;height:40px" data-a="hw-toggle" data-id="'+id+'" aria-label="'+t('Remove')+' '+t(d.n)+'">'+ic(I.x,'#FF6B6B',18)+'</button></div>'}).join('');
 var more=CARDS.filter(function(d){return ids.indexOf(d.id)<0}).map(function(d){return '<button class="row rowbtn" data-a="hw-toggle" data-id="'+d.id+'"><span class="ico">'+ic(d.i,d.col,18)+'</span><div class="grow"><p style="font-weight:600;font-size:14px">'+t(d.n)+'</p><p class="mut" style="font-size:12px">'+t(d.d)+'</p></div><span class="chip on" style="height:32px">'+ic(I.plus,'#FFC83D',14)+t('Add')+'</span></button>'}).join('');
 return '<h2 style="font-size:22px">'+t('Customize your home')+'</h2><p class="mut" style="font-size:13px;margin-top:4px">'+t('Pick the cards you want on Home and put them in your order.')+'</p>'+
 '<p style="font-weight:700;margin-top:16px">'+t('On your home')+'</p>'+(rows||'<p class="mut" style="font-size:13px;margin-top:6px">'+t('Nothing pinned yet.')+'</p>')+
 (more?'<p style="font-weight:700;margin-top:16px">'+t('Add more')+'</p>'+more:'')+
 '<button class="btn" style="margin-top:16px" data-a="close-sheet">'+t('Done')+'</button>';
};
K.A['hw-toggle']=function(el){var a=K.acct(),ids=pinned(a),id=el.dataset.id,i=ids.indexOf(id);if(i>-1)ids.splice(i,1);else ids.push(id);a.home.cards=ids;K.save();K.render()};
K.A['hw-move']=function(el){var a=K.acct(),ids=pinned(a),i=ids.indexOf(el.dataset.id),j=i+(+el.dataset.d);if(i<0||j<0||j>=ids.length)return;var x=ids[i];ids[i]=ids[j];ids[j]=x;a.home.cards=ids;K.save();K.render()};
})(K);
