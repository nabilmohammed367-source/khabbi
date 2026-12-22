/* Jam'iya (جمعية): rotating savings circles with friends. Khabbi tracks it; it never holds money. */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,num=K.num,r2=K.r2,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;
var SITE='https://nabilmohammed367-source.github.io/khabbi/';
var JI='<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="2"/><circle cx="20" cy="12" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="4" cy="12" r="2"/>';
I.jamiya=JI;
function list(a){return a.jamiyas||(a.jamiyas=[])}
function dueDate(j,r){var s=new Date(j.start);return new Date(s.getFullYear(),s.getMonth()+r,Math.min(28,j.day),12)}
function curRound(j){var now=new Date(),s=new Date(j.start);return(now.getFullYear()-s.getFullYear())*12+(now.getMonth()-s.getMonth())}
function isPaidAll(j,r){var p=(j.paid||{})[r]||{};return j.members.every(function(m){return p[m.id]})}
function me(j){return j.members.filter(function(m){return m.me})[0]}
function nameOf(j,id){var m=j.members.filter(function(x){return x.id===id})[0];return m?(m.me?t('You'):m.name):'?'}
function myTurn(j){var m=me(j);return j.order.indexOf(m.id)}
function monthLabel(d){return d.toLocaleDateString(K.db.lang==='ar'?'ar-AE':'en-GB',{month:'long',year:'numeric'})}
K.jamInfo=function(j){var r=curRound(j),n=j.order.length;return{r:r,n:n,pot:j.amount*n,rec:r>=0&&r<n?j.order[r]:null,due:dueDate(j,Math.max(0,Math.min(r,n-1))),mine:myTurn(j),done:r>=n}};

/* money reserved in the budget: my unpaid contributions due this pay cycle */
K.extraDue=function(a,p,s0){var tot=0;list(a).forEach(function(j){var m=me(j);for(var r=0;r<j.order.length;r++){var d=dueDate(j,r);if(d>=s0&&d<p.next&&!((j.paid||{})[r]||{})[m.id])tot+=j.amount}});return tot};

/* Home alerts */
K.jamAlerts=function(a,c){var out=[],now=Date.now();list(a).forEach(function(j){var info=K.jamInfo(j);if(info.done||info.r<0&&dueDate(j,0)-now>4*DAY)return;var r=Math.max(0,info.r),m=me(j),d=dueDate(j,r),paid=((j.paid||{})[r]||{})[m.id];
 if(!paid&&d-now<3.5*DAY)out.push({i:JI,col:'#7FD3FF',txt:esc(j.name)+': '+t('your')+' AED '+fmt0(j.amount)+' '+t('is due')+' '+K.dshort(d)+'.',a:'grow-to',v:'jamiya'});
 if(info.rec===m.id&&!(j.got||{})[r])out.push({i:JI,col:'#3DDC97',txt:t('It\'s your turn in')+' '+esc(j.name)+'! '+t('The pot of')+' AED '+fmt0(info.pot)+' '+t('comes to you this month.'),a:'grow-to',v:'jamiya'})});return out};

/* view */
K.V.jamiya=function(a,c){
 var js=list(a);
 var intro='<div class="card prize" style="margin-top:14px"><div style="display:flex;gap:12px;align-items:center">'+K.sanam('happy',K.hump(c),86)+'<div><p class="mut" style="font-size:11px;font-weight:700;letter-spacing:.04em">'+t('ONLY ON KHABBI')+'</p><p style="font-weight:700;font-size:18px;line-height:1.3">'+t('Jam\'iya with friends')+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:4px">'+t('The savings circle your family has always trusted, now on your phone. No interest, no bank, everyone gets a turn.')+'</p></div></div>'+
 (js.length?'':'<div style="margin-top:12px">'+[[t('Pick a group and an amount'),t('e.g. 5 friends × AED 300 a month')],[t('Everyone pays in each month'),t('I remind everyone and track who paid')],[t('One person takes the whole pot'),t('Each month it\'s someone else\'s turn')]].map(function(x,i){return '<div class="row"><span class="ico" style="font-weight:700;color:#7FD3FF">'+(i+1)+'</span><div><p style="font-weight:600;font-size:14px">'+x[0]+'</p><p class="mut" style="font-size:12px">'+x[1]+'</p></div></div>'}).join('')+'</div>')+
 '<button class="btn" style="margin-top:12px;background:#7FD3FF" data-a="sheet" data-s="jam-new">'+ic(K.I.plus,'#0B0E11',18)+t('Start a Jam\'iya')+'</button></div>';
 return intro+js.map(function(j){return card(j,a,c)}).join('')+'<p class="mut" style="font-size:12px;margin-top:12px;line-height:1.4">'+t('Khabbi keeps track and reminds everyone. The money moves between you and your friends, as it always has; Khabbi never holds it.')+'</p>';
};
function card(j,a,c){
 var info=K.jamInfo(j),m=me(j),r=Math.max(0,Math.min(info.r,info.n-1)),paid=(j.paid||{})[r]||{},open=ui.jamOpen===j.id;
 var head='<div style="display:flex;justify-content:space-between;gap:10px"><div><p style="font-weight:700;font-size:17px">'+esc(j.name)+'</p><p class="mut" style="font-size:12px;margin-top:2px">'+info.n+' '+t('people')+' · AED '+fmt0(j.amount)+'/'+t('mo')+'</p></div><div style="text-align:end"><p class="mut" style="font-size:11px">'+t('Pot')+'</p><p class="num" style="font-size:20px;color:#7FD3FF">AED '+fmt0(info.pot)+'</p></div></div>';
 if(info.done)return '<div class="card" style="margin-top:12px">'+head+'<p style="margin-top:10px"><span class="pill up">'+t('Finished. Everyone got their turn!')+'</span></p><button class="btn2" style="margin-top:10px;min-height:42px;font-size:14px" data-a="jam-del" data-id="'+j.id+'">'+t('Remove')+'</button></div>';
 var recMe=info.rec===m.id,turnD=dueDate(j,info.mine);
 var banner=info.r<0?'<p class="tx2" style="font-size:13px;margin-top:10px">'+t('Starts')+' '+K.dshort(dueDate(j,0))+'. '+t('First pot goes to')+' <b style="color:#EAECEF">'+esc(nameOf(j,j.order[0]))+'</b>.</p>':
  (recMe?'<div class="card" style="margin-top:12px;background:#12301F;border-color:#1E4A35"><p style="font-weight:700;color:#3DDC97">'+t('It\'s your turn this month!')+'</p><p class="tx2" style="font-size:13px;margin-top:4px">AED '+fmt0(info.pot)+' '+t('comes to you on')+' '+K.dshort(info.due)+'.</p>'+((j.got||{})[r]?'<p class="mut" style="font-size:12px;margin-top:6px">'+t('Received.')+'</p>':'<button class="btn" style="margin-top:10px;min-height:44px;font-size:14px" data-a="jam-got" data-id="'+j.id+'">'+t('I received the pot')+'</button>')+'</div>':
  '<p class="tx2" style="font-size:13px;margin-top:10px">'+t('Round')+' '+(r+1)+' / '+info.n+' · '+t('this month\'s pot goes to')+' <b style="color:#EAECEF">'+esc(nameOf(j,info.rec))+'</b> '+t('on')+' '+K.dshort(info.due)+'. '+t('Your turn')+': <b style="color:#7FD3FF">'+monthLabel(turnD)+'</b>.</p>');
 var who='<p class="mut" style="font-size:12px;margin-top:12px">'+t('Who paid this round')+'</p><div class="chips" style="margin-top:6px">'+j.members.map(function(x){var p=!!paid[x.id];return '<button class="chip'+(p?' on':'')+'" data-a="jam-pay" data-id="'+j.id+'" data-m="'+x.id+'" aria-pressed="'+p+'" style="'+(p?'border-color:#3DDC97;background:#12301F;color:#3DDC97':'')+'">'+(p?ic(K.I.check,'#3DDC97',14):'')+esc(x.me?t('You'):x.name)+(x.me&&!p?' · AED '+fmt0(j.amount):'')+'</button>'}).join('')+'</div>';
 var sched=open?'<div style="margin-top:12px;padding:4px 0">'+j.order.map(function(id,i){var d=dueDate(j,i),cur=i===info.r,isMe=id===m.id;return '<div class="row" style="padding:8px 0"><span class="ico" style="width:32px;height:32px;font-size:13px;font-weight:700;'+(cur?'background:#7FD3FF;color:#0B0E11':'')+'">'+(i+1)+'</span><p class="grow" style="font-size:14px;font-weight:'+(isMe?700:500)+(isMe?';color:#7FD3FF':'')+'">'+esc(nameOf(j,id))+'</p><span class="mut" style="font-size:12px">'+monthLabel(d)+'</span></div>'}).join('')+'</div>':'';
 return '<div class="card" style="margin-top:12px">'+head+banner+who+sched+
 '<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-top:12px"><button class="btn2" style="min-height:42px;font-size:14px" data-a="jam-open" data-id="'+j.id+'">'+(open?t('Hide order'):t('Payout order'))+'</button><button class="btn2" style="min-height:42px;font-size:14px" data-a="jam-invite" data-id="'+j.id+'">'+ic(K.I.share,'#EAECEF',16)+'&nbsp;'+t('Invite')+'</button><button class="btn2" style="min-height:42px;width:auto;padding:0 14px" data-a="jam-del" data-id="'+j.id+'" aria-label="'+t('Delete')+' '+esc(j.name)+'">'+ic(K.I.x,'#8B949E',16)+'</button></div></div>';
}
K.sheets=K.sheets||{};
K.sheets['jam-new']=function(){
 var opts='';for(var d=1;d<=28;d++)opts+='<option value="'+d+'"'+(d===1?' selected':'')+'>'+K.nth(d)+'</option>';
 return '<h2 style="font-size:22px">'+t('Start a Jam\'iya')+'</h2><form data-f="jam-new" novalidate>'+
 '<label class="field"><span>'+t('Name')+'</span><input class="inp" name="name" maxlength="30" placeholder="'+t('e.g. Summer trip')+'"></label>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label class="field"><span>'+t('Each person pays (AED / month)')+'</span><input class="inp num" name="amount" inputmode="decimal" placeholder="300"></label><label class="field"><span>'+t('Pay day')+'</span><select class="inp" name="day">'+opts+'</select></label></div>'+
 '<label class="field"><span>'+t('Friends in the circle (names, separated by commas)')+'</span><input class="inp" name="people" maxlength="200" placeholder="'+t('Omar, Sara, Ali, Noor')+'"></label>'+
 '<label class="field"><span>'+t('Starts')+'</span><select class="inp" name="start"><option value="0">'+t('This month')+'</option><option value="1">'+t('Next month')+'</option></select></label>'+
 '<p class="mut" style="font-size:13px;margin-top:12px">'+t('Payout order')+'</p><div class="chips" style="margin-top:6px"><label class="chip" style="cursor:pointer"><input type="radio" name="ord" value="draw" checked style="accent-color:#7FD3FF">'+t('Random draw')+'</label><label class="chip" style="cursor:pointer"><input type="radio" name="ord" value="typed" style="accent-color:#7FD3FF">'+t('Me first, then as typed')+'</label></div>'+
 '<p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:10px;background:#7FD3FF">'+t('Create circle')+'</button></form>';
};
K.F['jam-new']=function(f){
 var name=f.name.value.trim(),amt=num(f.amount.value),ppl=f.people.value.split(/[,،\n]/).map(function(x){return x.trim()}).filter(Boolean).slice(0,24);
 if(!name||!(amt>0)||ppl.length<1){ui.err=t('Add a name, an amount and at least one friend.');return K.render()}
 var members=[{id:K.uid(),name:K.acct().name,me:true}].concat(ppl.map(function(n){return{id:K.uid(),name:n.slice(0,24)}}));
 var order=members.map(function(m){return m.id});if((f.querySelector('input[name=ord]:checked')||{}).value==='draw'){for(var i=order.length-1;i>0;i--){var k=Math.floor(Math.random()*(i+1)),x=order[i];order[i]=order[k];order[k]=x}}
 var now=new Date(),day=parseInt(f.day.value,10)||1,st=new Date(now.getFullYear(),now.getMonth()+(+f.start.value||0),day,12);
 var j={id:K.uid(),name:name,amount:r2(amt),day:day,start:+st,members:members,order:order,paid:{},got:{}};list(K.acct()).push(j);K.save();ui.sheet=null;ui.jamOpen=j.id;
 var pos=order.indexOf(members[0].id)+1;K.celebrate(t('Jam\'iya created!')+' <b>'+esc(name)+'</b>: AED '+fmt0(j.amount*members.length)+' '+t('pot')+'. '+t('Your turn is number')+' '+pos+' ('+monthLabel(dueDate(j,pos-1))+').');K.render()};
function get(id){return list(K.acct()).filter(function(j){return j.id===id})[0]}
K.A['jam-open']=function(el){ui.jamOpen=ui.jamOpen===el.dataset.id?null:el.dataset.id;K.render()};
K.A['jam-pay']=function(el){var a=K.acct(),j=get(el.dataset.id);if(!j)return;var info=K.jamInfo(j),r=Math.max(0,Math.min(info.r,info.n-1)),p=(j.paid=j.paid||{})[r]||(j.paid[r]={}),mid=el.dataset.m,m=me(j);
 p[mid]=!p[mid];
 if(mid===m.id){if(p[mid]){var e=K.addEntry({type:'spend',amount:j.amount,cat:'jamiya',label:t('Jam\'iya')+' · '+j.name,time:true});p._entry=e.id;K.toast(t('Your share is paid. Nice!'))}else if(p._entry){a.entries=a.entries.filter(function(x){return x.id!==p._entry});delete p._entry}}
 if(isPaidAll(j,r))K.celebrate(t('Everyone paid this round of')+' <b>'+esc(j.name)+'</b>!');K.save();K.render()};
K.A['jam-got']=function(el){var j=get(el.dataset.id);if(!j)return;var info=K.jamInfo(j),r=Math.max(0,info.r);(j.got=j.got||{})[r]=true;K.addEntry({type:'income',amount:info.pot,cat:'jamiya',label:t('Jam\'iya pot')+' · '+j.name});K.save();
 K.celebrate(t('The pot is yours:')+' <b>AED '+fmt0(info.pot)+'</b>! '+t('Want to put some in my hump?'));K.toast(t('Stash some of the pot?'),t('Stash it'),function(){K.openSheet('stash',{amount:String(Math.round(info.pot/2))})});K.render()};
K.A['jam-del']=function(el){var a=K.acct();if(ui.jamDel!==el.dataset.id){ui.jamDel=el.dataset.id;K.toast(t('Tap delete again to remove this circle'));return}a.jamiyas=list(a).filter(function(j){return j.id!==el.dataset.id});ui.jamDel=null;K.save();K.render()};
K.A['jam-invite']=function(el){var j=get(el.dataset.id);if(!j)return;var info=K.jamInfo(j);
 var txt=t('Join my Jam\'iya')+' "'+j.name+'" '+t('on Khabbi')+': AED '+fmt0(j.amount)+' '+t('a month')+', '+info.n+' '+t('people')+', '+t('pot')+' AED '+fmt0(info.pot)+'.\n'+t('Payout order')+': '+j.order.map(function(id,i){return(i+1)+'. '+(me(j).id===id?K.acct().name:nameOf(j,id))+' ('+monthLabel(dueDate(j,i))+')'}).join(', ')+'\n'+t('Track it with Sanam')+': '+SITE;
 if(navigator.share){navigator.share({title:'Khabbi Jam\'iya',text:txt}).catch(function(){})}else{try{navigator.clipboard.writeText(txt).then(function(){K.toast(t('Invite copied. Paste it in your group chat.'))},function(){K.toast(t('Copy failed'))})}catch(e){K.toast(t('Copy failed'))}}};
})(K);
