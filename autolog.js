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
K.tapApply=function(a,rows){var al=a.auto,ch=false,last=null,first=false;rows.forEach(function(r){var id=+r.id;if(!(id>(al.last||0)))return;al.last=id;al.at=+r.t;ch=true;
  if(r.m==='Khabbi test'){al.tested=true;return}
  var p=K.parseAmt(r.a);if(p.neg)return;if(!al.live){al.live=true;first=true}
  if(!(p.n>0)||!p.aed||p.n>1e6){(al.review=al.review||[]).push({id:id,m:String(r.m||'').slice(0,60),a:String(r.a||'').slice(0,30),t:+r.t});return}
  last=save(a,String(r.m||''),p.n,+r.t)||last});
 if(first&&ui.sheet&&ui.sheet.type==='auto')ui.sheet=null;
 if(first)K.celebrate(t('Apple Pay is connected')+'! '+t('Your payments now show up by themselves.'));
 if(last){var un=K.unusual&&K.unusual(a,last),c=K.calc(a);K.toast(un||(t('Logged')+' AED '+fmt(last.amount)+' · '+last.label+'. '+t('Safe to spend')+': '+fmt(c.free)))}return ch};
K.tapReview=function(a){var q=a.auto&&a.auto.review||[];if(!q.length)return '';var r=q[0];return '<div class="card" style="margin-top:14px;border-color:#5A4A1C"><p style="font-weight:700">'+t('How much was this in AED?')+'</p><p class="tx2" style="font-size:13px;margin-top:4px">'+(esc(r.m)||t('Apple Pay'))+(r.a?' · '+esc(r.a):'')+' · '+K.dshort(r.t)+'</p><form data-f="tap-fix" novalidate style="display:flex;gap:8px;margin-top:10px"><input class="inp num" name="amount" inputmode="decimal" placeholder="0.00" aria-label="AED" style="flex:1;min-width:0"><button class="btn" style="width:auto;padding:0 18px">'+t('Add')+'</button><button type="button" class="btn2" style="width:auto;padding:0 14px" data-a="tap-drop" aria-label="'+t('Ignore')+'">'+ic(I.x,'#8B949E',16)+'</button></form></div>'};
K.F['tap-fix']=function(f){var a=K.acct(),n=num(f.amount.value);if(!(n>0&&n<1e6)){K.toast(t('Enter an amount.'));return K.render()}var r=a.auto.review.shift();save(a,r.m,n,r.t);K.save();K.render()};
K.A['tap-drop']=function(){K.acct().auto.review.shift();K.save();K.render()};
var iphone=function(){return /iPhone/.test(navigator.userAgent)},android=function(){return /Android/.test(navigator.userAgent)};
var STEPS=5;
function btn2(a,l,x){return '<button class="btn2" style="min-height:44px;font-size:14px"'+(x||'')+' data-a="'+a+'">'+l+'</button>'}
/* Khabbi's own permission card. home=true: the one-time question on Home */
K.autoCard=function(a,home){if(!K.live.on()||android())return '';var al=a.auto;
 if(al&&al.live)return home?'':'<button class="card promo" data-a="auto-open" style="margin-top:14px">'+ic(PHONE,'#3DDC97',22)+'<span class="grow" style="text-align:start"><b>'+t('Apple Pay is connected')+'</b><br><span class="mut" style="font-size:13px">'+t('Last payment received')+': '+K.dlabel(al.at)+'</span></span></button>';
 if(al&&al.ok)return '<button class="card promo" data-a="auto-open" style="margin-top:14px;border-color:#5A4A1C">'+ic(PHONE,'#FFC83D',22)+'<span class="grow" style="text-align:start"><b>'+t('Finish your Apple Pay setup')+'</b><br><span class="mut" style="font-size:13px">'+t('Step')+' '+Math.min(STEPS,(al.step||0)+1)+' '+t('of')+' '+STEPS+'</span></span>'+ic('<path d="M9 5l7 7-7 7"/>','#8B949E',18)+'</button>';
 if(!iphone())return home?'':'<div class="card" style="margin-top:14px;display:flex;gap:12px;align-items:center">'+ic(PHONE,'#8B949E',22)+'<p class="tx2" style="font-size:13px;line-height:1.45">'+t('Apple Pay can log itself here. Open Khabbi on your iPhone to allow it.')+'</p></div>';
 if(home&&a.autoNo)return '';
 return '<div class="card" style="margin-top:14px;border-color:#1E4A35"><div style="display:flex;gap:12px">'+ic(PHONE,'#3DDC97',24)+'<div class="grow"><p style="font-weight:700;line-height:1.35">'+t('Allow Khabbi to log your Apple Pay payments?')+'</p><p class="tx2" style="font-size:13px;margin-top:5px;line-height:1.45">'+t('When you tap to pay in a shop, the shop name and amount show up here. Never your card number or balance.')+'</p></div></div><div style="display:grid;grid-template-columns:'+(home?'1fr 1fr':'1fr')+';gap:10px;margin-top:12px">'+(home?btn2('auto-no',t('Not now')):'')+'<button class="btn" style="min-height:44px;font-size:14px;background:#3DDC97" data-a="auto-allow">'+t('Allow')+'</button></div></div>'};
K.A['auto-no']=function(){K.acct().autoNo=true;K.save();K.toast(t('No problem. You can allow it any time in Money, Feed.'));K.render()};
K.A['auto-allow']=function(){var a=K.acct(),al=a.auto;if(!al||!K.live.okKey(al.key))al=a.auto={key:K.live.newKey(),last:0};al.ok=Date.now();al.step=al.step||0;K.save();K.openSheet('auto',{nofocus:true});
 K.live.log(al.key,'Khabbi test','AED 1.00').then(function(){return K.live.pullTaps(a)}).then(function(){if(ui.sheet&&ui.sheet.type==='auto')K.render()}).catch(function(){K.toast(t('No answer. Try again in a minute.'))})};
K.A['auto-open']=function(){var a=K.acct();if(!a.auto||!a.auto.ok)return K.A['auto-allow']();K.openSheet('auto',{nofocus:true})};
K.A['auto-step']=function(el){var al=K.acct().auto;al.step=Math.max(0,Math.min(STEPS-1,(al.step||0)+(+el.dataset.d)));K.save();K.render()};
K.sheets.auto=function(a){var al=a.auto;if(!al)return '';var b=function(x){return '<b style="color:#EAECEF">'+x+'</b>'},cp=function(w,l){return '<button class="btn2" style="margin-top:12px;min-height:46px;font-size:14px" data-a="auto-copy" data-w="'+w+'">'+l+'</button>'},
 open='<a class="btn" style="margin-top:14px;text-decoration:none;display:flex;align-items:center;justify-content:center" href="shortcuts://">'+t('Open the Shortcuts app')+'</a>',P=function(h){return '<p class="tx2" style="font-size:15px;line-height:1.6;margin-top:10px">'+h+'</p>'},
 off='<button class="link" style="padding:16px 0 0;font-size:13px;color:#FF6B6B" data-a="auto-off">'+t('Turn off and delete my key')+'</button>',
 fine='<p class="mut" style="font-size:12px;margin-top:16px;line-height:1.5">'+t('Works for tapping your phone in shops. Online payments and taps your bank doesn\'t report to Apple Wallet still come from your statement. Only the shop name and amount are sent, and they\'re deleted from our server once your phone has them. Keep your key private: anyone who has it could see payments that haven\'t arrived yet, or send fake ones.')+'</p>';
 if(al.live)return '<h2 style="font-size:22px;padding-inline-end:48px">'+t('Apple Pay is connected')+'</h2>'+P(t('Last payment received')+': '+K.dlabel(al.at))+fine+off;
 var i=Math.min(STEPS-1,al.step||0),S=[
  [t('Start a new automation'),P(t('Tap')+' '+b('Automation')+' '+t('at the bottom, then')+' '+b('+')+', '+t('then')+' '+b('Transaction')+' ('+t('it may be called')+' '+b('Wallet')+').')+open],
  [t('Pick your card'),P(t('Choose the card you pay with. Select')+' '+b('Run Immediately')+' '+t('so it never asks you again, then tap')+' '+b('Next')+' '+t('and')+' '+b('New Blank Automation')+'.')],
  [t('Tell it where to send'),P(t('Search for')+' '+b('Get Contents of URL')+' '+t('and add it. Paste this into the URL box:'))+cp('url',t('Copy the URL'))+P(t('Now tap the small blue arrow next to the URL (or')+' '+b('Show More')+'). '+t('Change')+' '+b('Method')+' '+t('to')+' '+b('POST')+'. '+t('Then a new line appears:')+' '+b('Request Body')+'. '+t('Set it to')+' '+b('JSON')+'.')+'<p class="mut" style="font-size:13px;margin-top:8px;line-height:1.45">'+t('No arrow? Close the keyboard first.')+'</p>'],
  [t('Add 3 Text fields'),P(t('In the same block, tap')+' '+b('Add new field')+', '+t('then')+' '+b('Text')+'. '+t('Do it 3 times. Names go on the left, in small letters:'))+'<div class="card" style="margin-top:12px;padding:6px 16px">'+[['k',t('your private key')],['m','Shortcut Input → '+b('Merchant')],['a','Shortcut Input → '+b('Amount')]].map(function(r){return '<div class="row" style="padding:10px 0"><span class="ico num" style="width:34px;height:34px;font-weight:700">'+r[0]+'</span><p class="grow tx2" style="font-size:14px">'+r[1]+'</p></div>'}).join('')+'</div>'+cp('key',t('Copy my private key'))+P(t('For m and a, tap the empty box and pick')+' '+b('Shortcut Input')+' '+t('above the keyboard. Then tap the blue')+' '+b('Shortcut Input')+' '+t('again and choose Merchant or Amount. Finish with')+' '+b('Done')+'.')],
  [t('Pay for something'),'<div style="display:flex;justify-content:center;margin-top:12px">'+K.sanam('happy',K.hump(K.calc(a)),110,'bob')+'</div>'+P(t('Tap your phone to pay in any shop, then come back here. I\'m watching for it.'))+'<p class="mut" style="font-size:13px;margin-top:10px">'+t('Waiting for your first payment')+' <span class="dots"><i></i><i></i><i></i></span></p>']];
 return '<p class="mut" style="font-size:13px">'+t('Step')+' '+(i+1)+' '+t('of')+' '+STEPS+(al.tested?' · <span style="color:#3DDC97">'+t('Khabbi is ready')+'</span>':'')+'</p><div style="margin-top:8px;padding-inline-end:48px">'+K.bar((i+1)/STEPS,'#3DDC97')+'</div><h2 style="font-size:22px;margin-top:14px">'+S[i][0]+'</h2>'+S[i][1]+
 '<div style="display:grid;grid-template-columns:'+(i&&i<STEPS-1?'1fr 1fr':'1fr')+';gap:10px;margin-top:18px">'+(i?btn2('auto-step',t('Back'),' data-d="-1"'):'')+(i<STEPS-1?'<button class="btn'+(i?'':'2')+'" style="min-height:44px;font-size:14px" data-a="auto-step" data-d="1">'+t('Done, next')+'</button>':'')+'</div>'+
 (i===0?'<p class="mut" style="font-size:12px;margin-top:14px;line-height:1.5">'+t('Apple doesn\'t let websites read payments, so this small one-time setup in Apple\'s own Shortcuts app does it. Button names stay in English to match the app.')+'</p>':'')+(i===STEPS-1?fine:'')+off};
K.A['auto-copy']=function(el){var x=el.dataset.w==='key'?K.acct().auto.key:K.live.logUrl();try{navigator.clipboard.writeText(x).then(function(){K.toast(t('Copied'))},function(){K.toast(t('Copy failed'))})}catch(e){K.toast(t('Copy failed'))}};
K.A['auto-off']=function(){var a=K.acct();delete a.auto;K.save();ui.sheet=null;a.autoNo=true;K.save();K.toast(t('Turned off. Delete the automation in Shortcuts too.'));K.render()};
})(K);
