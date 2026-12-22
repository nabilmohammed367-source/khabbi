/* Apple Pay auto-log: an iPhone Shortcut sends each tap to a private inbox, Khabbi picks it up, saves it here and deletes it there */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,num=K.num,r2=K.r2,t=K.t,ic=K.ic,I=K.I,ui=K.ui;
var PHONE='<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>';
/* "AED 45.50", "45,50 د.إ", "1,204.00", Arabic digits. cur is false when it is clearly another currency. */
K.parseAmt=function(s){s=String(s||'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/٫/g,'.').replace(/٬/g,',').replace(/[\u200e\u200f\u00a0]/g,' ');
 var m=/-?\d[\d.,]*/.exec(s);if(!m)return{n:0,aed:true};var x=m[0].replace(/[.,]$/,''),ld=x.lastIndexOf('.'),lc=x.lastIndexOf(',');
 if(lc>ld&&x.length-lc<=3)x=x.replace(/\./g,'').replace(',','.');else x=x.replace(/,/g,'');
 var rest=s.replace(m[0],'').replace(/[\s.]/g,'');return{n:Math.abs(parseFloat(x))||0,neg:/^-/.test(m[0]),aed:!rest||/^(aed|dhs?|dirhams?|دإ|درهم|\u20c3)$/i.test(rest)}};
function save(a,m,amt,ts){var label=(m||'').trim()||t('Apple Pay'),near=(a.entries||[]).filter(function(e){return e.type==='spend'&&e.src!=='stmt'&&!e.tap&&Math.abs(e.amount-amt)<0.01&&Math.abs(e.ts-ts)<2*36e5})[0];
 if(near){near.tap=true;return null} // already added by hand
 return K.addEntry({type:'spend',amount:r2(amt),cat:K.catKey(K.guessCat(label,-amt,a)),label:label.slice(0,60),mkey:K.mkey(label),mname:K.mname(label),ts:ts,time:true,src:'tap',tap:true})}
/* returns true when something changed */
K.tapApply=function(a,rows){var al=a.auto,ch=false,last=null;rows.forEach(function(r){var id=+r.id;if(!(id>(al.last||0)))return;al.last=id;al.at=+r.t;ch=true;
  if(r.m==='Khabbi test'){al.tested=true;return}
  var p=K.parseAmt(r.a);if(p.neg)return;
  if(!(p.n>0)||!p.aed||p.n>1e6){(al.review=al.review||[]).push({id:id,m:String(r.m||'').slice(0,60),a:String(r.a||'').slice(0,30),t:+r.t});return}
  last=save(a,String(r.m||''),p.n,+r.t)||last});
 if(last){var un=K.unusual&&K.unusual(a,last),c=K.calc(a);K.toast(un||(t('Logged')+' AED '+fmt(last.amount)+' · '+last.label+'. '+t('Safe to spend')+': '+fmt(c.free)))}return ch};
K.tapReview=function(a){var q=a.auto&&a.auto.review||[];if(!q.length)return '';var r=q[0];return '<div class="card" style="margin-top:14px;border-color:#5A4A1C"><p style="font-weight:700">'+t('How much was this in AED?')+'</p><p class="tx2" style="font-size:13px;margin-top:4px">'+(esc(r.m)||t('Apple Pay'))+(r.a?' · '+esc(r.a):'')+' · '+K.dshort(r.t)+'</p><form data-f="tap-fix" novalidate style="display:flex;gap:8px;margin-top:10px"><input class="inp num" name="amount" inputmode="decimal" placeholder="0.00" aria-label="AED" style="flex:1;min-width:0"><button class="btn" style="width:auto;padding:0 18px">'+t('Add')+'</button><button type="button" class="btn2" style="width:auto;padding:0 14px" data-a="tap-drop" aria-label="'+t('Ignore')+'">'+ic(I.x,'#8B949E',16)+'</button></form></div>'};
K.F['tap-fix']=function(f){var a=K.acct(),n=num(f.amount.value);if(!(n>0&&n<1e6)){K.toast(t('Enter an amount.'));return K.render()}var r=a.auto.review.shift();save(a,r.m,n,r.t);K.save();K.render()};
K.A['tap-drop']=function(){K.acct().auto.review.shift();K.save();K.render()};
K.autoCard=function(a){if(!K.live.on())return '';var on=a.auto&&a.auto.at;return '<button class="card promo" data-a="auto-open" style="margin-top:14px">'+ic(PHONE,'#3DDC97',22)+'<span class="grow" style="text-align:start"><b>'+(on?t('Apple Pay is connected'):t('Log Apple Pay by itself'))+'</b><br><span class="mut" style="font-size:13px">'+(on?t('Last payment received')+': '+K.dlabel(a.auto.at):t('Tap to pay in a shop and it lands in Khabbi. iPhone only, 3-minute setup.'))+'</span></span></button>'};
K.A['auto-open']=function(){var a=K.acct();if(!a.auto||!K.live.okKey(a.auto.key)){a.auto={key:K.live.newKey(),last:0};K.save()}K.openSheet('auto',{nofocus:true})};
K.sheets.auto=function(a){var u=K.live.logUrl(),k=a.auto.key,st=function(n,h){return '<div style="display:flex;gap:12px;margin-top:14px"><span class="ico" style="width:28px;height:28px;font-size:13px;font-weight:700;flex:none">'+n+'</span><div class="grow tx2" style="font-size:14px;line-height:1.5;min-width:0">'+h+'</div></div>'},b=function(x){return '<b style="color:#EAECEF">'+x+'</b>'},cp=function(w,l){return '<button class="btn2" style="margin-top:8px;min-height:42px;font-size:14px" data-a="auto-copy" data-w="'+w+'">'+l+'</button>'};
 return '<h2 style="font-size:22px;padding-inline-end:48px">'+t('Log Apple Pay by itself')+'</h2><p class="mut" style="font-size:13px;margin-top:6px;line-height:1.45">'+t('Do this once, on the iPhone you pay with. The button names stay in English here because they match the Shortcuts app.')+'</p>'+
 st(1,t('Open the Shortcuts app, tap')+' '+b('Automation')+', '+b('+')+', '+t('then')+' '+b('Transaction')+' ('+t('or')+' '+b('Wallet')+'). '+t('Pick your card, choose')+' '+b('Run Immediately')+' '+t('and tap')+' '+b('Next')+'.')+
 st(2,t('Tap')+' '+b('New Blank Automation')+' '+t('and add the action')+' '+b('Get Contents of URL')+'. '+t('Paste this as the URL:')+cp('url',t('Copy the URL')))+
 st(3,t('Open the action\'s options. Set')+' '+b('Method')+' '+t('to')+' '+b('POST')+' '+t('and')+' '+b('Request Body')+' '+t('to')+' '+b('JSON')+'.')+
 st(4,t('Add 3')+' '+b('Text')+' '+t('fields:')+'<br>'+b('k')+' = '+t('your private key')+cp('key',t('Copy my private key'))+'<div style="margin-top:8px">'+b('m')+' = Shortcut Input → '+b('Merchant')+'<br>'+b('a')+' = Shortcut Input → '+b('Amount')+'</div>')+
 st(5,t('Tap')+' '+b('Done')+'. '+t('Your next tap in a shop will show up here.'))+
 '<button class="btn" style="margin-top:18px" data-a="auto-test">'+(a.auto.tested?ic(I.check,'#0B0E11',18)+t('Khabbi\'s side works'):t('Test Khabbi\'s side'))+'</button>'+
 '<p class="mut" style="font-size:12px;margin-top:12px;line-height:1.5">'+t('Works for tapping your phone in shops. Online payments and taps your bank doesn\'t report to Apple Wallet still come from your statement. Only the shop name and amount are sent, and they\'re deleted from our server once your phone has them. Keep your key private: anyone who has it could see payments that haven\'t arrived yet, or send fake ones.')+'</p>'+
 '<button class="link" style="padding:12px 0 0;font-size:13px;color:#FF6B6B" data-a="auto-off">'+t('Turn off and delete my key')+'</button>'};
K.A['auto-copy']=function(el){var x=el.dataset.w==='key'?K.acct().auto.key:K.live.logUrl();try{navigator.clipboard.writeText(x).then(function(){K.toast(t('Copied'))},function(){K.toast(t('Copy failed'))})}catch(e){K.toast(t('Copy failed'))}};
K.A['auto-test']=function(){var a=K.acct();K.toast(t('Testing…'));K.live.log(a.auto.key,'Khabbi test','AED 1.00').then(function(){return K.live.pullTaps(a)}).then(function(){K.toast(a.auto.tested?t('It works! Now add the shortcut.'):t('No answer. Try again in a minute.'));K.render()}).catch(function(){K.toast(t('No answer. Try again in a minute.'))})};
K.A['auto-off']=function(){var a=K.acct();delete a.auto;K.save();ui.sheet=null;K.toast(t('Turned off. Delete the automation in Shortcuts too.'));K.render()};
})(K);
