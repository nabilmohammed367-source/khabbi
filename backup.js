/* Locked backup. The code is made on the phone and never sent: it makes (1) the name of the locked box and (2) the key that opens it.
   The server only ever sees scrambled text. Lose the code and the phone, and nobody can open the backup, us included. */
(function(K){
"use strict";
var esc=K.esc,t=K.t,ic=K.ic,I=K.I,ui=K.ui,db=K.db,ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ',MAX=390000;
var on=function(){return K.live.on()&&!!(window.crypto&&crypto.subtle)};
var te=new TextEncoder(),td=new TextDecoder();
function b64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function un64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function newCode(){var b=crypto.getRandomValues(new Uint8Array(20)),s='';b.forEach(function(x){s+=ABC[x&31]});return s}
function clean(s){return String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1')}
function show(c){return c.match(/.{4}/g).join('-')}
function keys(code){return crypto.subtle.importKey('raw',te.encode(code),'HKDF',false,['deriveBits','deriveKey']).then(function(m){var p=function(i){return{name:'HKDF',hash:'SHA-256',salt:te.encode('khabbi-backup-v1'),info:te.encode(i)}};
 return Promise.all([crypto.subtle.deriveBits(p('box'),m,192),crypto.subtle.deriveKey(p('key'),m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])])}).then(function(r){return{id:b64(new Uint8Array(r[0])).replace(/\+/g,'-').replace(/\//g,'_'),key:r[1]}})}
function pipe(u,S){return new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer().then(function(x){return new Uint8Array(x)})}
function lock(code,str){var u=te.encode(str),z=!!window.CompressionStream;return Promise.all([keys(code),z?pipe(u,new CompressionStream('gzip')):u]).then(function(r){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},r[0].key,r[1]).then(function(c){return{id:r[0].id,blob:'v1.'+(z?'g':'p')+'.'+b64(iv)+'.'+b64(new Uint8Array(c))}})})}
function unlock(k,blob){var p=String(blob).split('.');if(p[0]!=='v1'||p.length!==4)return Promise.reject(Error('format'));return crypto.subtle.decrypt({name:'AES-GCM',iv:un64(p[2])},k.key,un64(p[3])).then(function(x){x=new Uint8Array(x);return p[1]==='g'?pipe(x,new DecompressionStream('gzip')):x}).then(function(u){return JSON.parse(td.decode(u))})}
function hash(s){return crypto.subtle.digest('SHA-256',te.encode(s)).then(function(h){return b64(new Uint8Array(h)).slice(0,22)})}
/* what goes in: everything except Sanam chats, photos and the code itself */
function pack(a){var c=JSON.parse(JSON.stringify(a));delete c.bk;delete c.sanam;delete c.chat;(c.votes||[]).forEach(function(v){delete v.img;if(v.pend)delete v.pend.img});return JSON.stringify({v:1,lang:db.lang,acct:c})}

var busy=false,timer=null;
function push(a,force){var bk=a&&a.bk;if(!on()||!bk||!a.plan||busy||(bk.clash&&!force))return Promise.resolve(false);busy=true;var str=pack(a),h;
 return hash(str).then(function(x){h=x;if(h===bk.h&&!force)return false;return lock(bk.code,str).then(function(r){if(r.blob.length>MAX){bk.err='big';K.save();return false}
  return K.live.rpc('khabbi_backup_put',{k:r.id,blob:r.blob,seen:bk.seen||0}).then(function(o){if(a.bk!==bk)return false;if(!o||!o.ok){bk.clash=o&&o.t||1;K.save();redraw();return false}bk.seen=o.t;bk.at=Date.now();bk.h=h;delete bk.err;delete bk.clash;K.save();redraw();return true})})})
 .catch(function(e){console.warn('backup',e.message);bk.err='net';return false}).then(function(r){busy=false;return r})}
function redraw(){if(ui.sheet&&ui.sheet.type==='backup'||!ui.sheet&&!ui.sanam&&!ui.legal&&!K.dirty())K.render()}
function later(ms){clearTimeout(timer);timer=setTimeout(function(){push(K.acct())},ms)}
K.saveHooks.push(function(){var a=K.acct();if(on()&&a&&a.bk)later(5000)});
document.addEventListener('visibilitychange',function(){var a=K.acct();if(a&&a.bk)push(a)});
window.addEventListener('online',function(){later(500)});if(K.acct()&&K.acct().bk)later(3000);

/* ---------- screens ---------- */
function ago(x){return K.dlabel(x)+', '+new Date(x).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
K.backupCard=function(a){if(!on())return '';var bk=a.bk,ok=bk&&bk.at&&!bk.clash&&!bk.err;return '<button class="card promo" data-a="bk-open" style="margin-top:12px'+(ok?'':';border-color:#5A4A1C')+'">'+ic(I.shield,ok?'#3DDC97':'#FFC83D',22)+'<span class="grow" style="text-align:start"><b>'+(!bk?t('Back up my Khabbi'):bk.clash?t('Backup needs your help'):bk.at?t('Backup is on'):t('Backing up…'))+'</b><br><span class="mut" style="font-size:13px">'+(!bk?t('Right now your data is only on this phone.'):bk.clash?t('Another phone saved a newer copy.'):bk.err==='net'?t('No connection. I\'ll try again by myself.'):bk.at?t('Last saved')+': '+ago(bk.at):'')+'</span></span></button>'};
K.backupAlerts=function(a){if(!on())return[];if(a.bk)return a.bk.clash?[{i:I.shield,col:'#FF6B6B',txt:t('Another phone saved a newer copy of your data. Tap to choose which one to keep.'),a:'bk-open',v:''}]:!a.bk.kept?[{i:I.shield,col:'#FFC83D',txt:t('Save your backup code somewhere safe. Without it, your backup can\'t be opened.'),a:'bk-open',v:''}]:[];
 return a.bkNo?[]:[{i:I.shield,col:'#FFC83D',txt:t('Your data is only on this phone. Back it up in 10 seconds, no email needed.'),a:'bk-open',v:''}]};
K.A['bk-open']=function(){K.openSheet('backup',{nofocus:true})};
K.sheets.backup=function(a){var bk=a.bk,H=function(x){return '<h2 style="font-size:22px;padding-inline-end:48px">'+x+'</h2>'},P=function(x){return '<p class="tx2" style="font-size:14px;line-height:1.55;margin-top:10px">'+x+'</p>'},B=function(c,k,l,s){return '<button class="'+c+'" style="margin-top:12px'+(s||'')+'" data-a="'+k+'">'+l+'</button>'};
 if(!bk)return H(t('Back up my Khabbi'))+P(t('If you lose your phone or delete the icon, your plan and spending are gone. A backup brings them back on any phone.'))+P(t('Khabbi locks your data on this phone first, then stores the locked copy. You get a code that opens it. We can\'t read your backup, and we can\'t recover a lost code.'))+B('btn','bk-on',ic(I.shield,'#0B0E11',18)+t('Turn on backup'))+B('btn2','bk-no',t('Not now'));
 if(bk.clash)return H(t('Which copy do you want?'))+P(t('Another phone using your code saved a newer copy. Pick one. The other is replaced.'))+B('btn','bk-take',t('Use the newer copy'))+B('btn2','bk-keep',t('Keep what\'s on this phone'));
 return H(t('Your backup code'))+'<div class="card" style="margin-top:14px;text-align:center;background:var(--goldbg);border-color:#4A3A12"><p class="num" dir="ltr" style="font-size:21px;line-height:1.7;color:#FFC83D;letter-spacing:.06em;user-select:all;-webkit-user-select:all">'+show(bk.code).slice(0,14)+'<br>'+show(bk.code).slice(15)+'</p></div>'+
 P(t('Take a screenshot or send it to yourself. On a new phone, open Khabbi, tap "I already have an account" and type this code.'))+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+B('btn2','bk-copy',t('Copy code'))+B('btn2','bk-send',t('Send it to myself'))+'</div>'+(bk.kept?'':B('btn','bk-kept',t('I\'ve saved my code')))+
 '<p class="mut" style="font-size:12px;margin-top:14px;line-height:1.5">'+(bk.err==='big'?t('Your data is too big to back up right now. Your phone still has everything.'):bk.err==='net'?t('No connection. I\'ll try again by myself.'):bk.at?t('Last saved')+': '+ago(bk.at)+'. '+t('It updates by itself.'):t('Backing up…'))+' '+t('Anyone with this code can open your backup, so don\'t post it. Chats with Sanam and vote photos aren\'t included.')+'</p>'+
 '<button class="link" style="padding:12px 0 0;font-size:13px;color:#FF6B6B" data-a="bk-off">'+(ui.bkOff?t('Tap again to delete the backup'):t('Turn off and delete my backup'))+'</button>'};
K.A['bk-on']=function(){var a=K.acct();if(a.bk)return;a.bk={code:newCode(),seen:0};K.save();K.render();push(a,true)};
K.A['bk-no']=function(){K.acct().bkNo=true;K.save();ui.sheet=null;K.toast(t('Okay. You can turn it on any time in Me.'));K.render()};
K.A['bk-kept']=function(){K.acct().bk.kept=true;K.save();ui.sheet=null;K.celebrate(t('Backed up! Your money plan is safe even if your phone isn\'t.'));K.render()};
K.A['bk-copy']=function(){try{navigator.clipboard.writeText(show(K.acct().bk.code)).then(function(){K.toast(t('Copied'))},function(){K.toast(t('Copy failed'))})}catch(e){K.toast(t('Copy failed'))}};
K.A['bk-send']=function(){K.share(t('My Khabbi backup code (keep it private)')+': '+show(K.acct().bk.code))};
K.A['bk-keep']=function(){var a=K.acct();a.bk.seen=a.bk.clash;delete a.bk.clash;K.save();K.render();push(a,true)};
K.A['bk-take']=function(){var a=K.acct();fetchCopy(a.bk.code).then(function(r){put(r,a.bk.code,db.session);ui.sheet=null;K.toast(t('Updated to the newer copy.'));K.render()}).catch(function(){K.toast(t('No connection. Try again in a minute.'))})};
function drop(a){return a.bk?keys(a.bk.code).then(function(k){return K.live.rpc('khabbi_backup_drop',{k:k.id})}):Promise.resolve()}
K.A['bk-off']=function(){if(!ui.bkOff){ui.bkOff=true;return K.render()}var a=K.acct();ui.bkOff=false;clearTimeout(timer);drop(a).then(function(){delete a.bk;a.bkNo=true;K.save();ui.sheet=null;K.toast(t('Backup deleted.'));K.render()}).catch(function(){K.toast(t('No connection. Try again in a minute.'))})};

/* ---------- restore ---------- */
function fetchCopy(code){var k;return keys(code).then(function(x){k=x;return K.live.rpc('khabbi_backup_get',{k:x.id})}).then(function(r){if(!r)throw Error('none');return unlock(k,r.d).then(function(d){if(!d||!d.acct||!d.acct.plan)throw Error('format');return{d:d,t:r.t}})})}
function put(r,code,slot){var c=r.d.acct;c.email=slot;c.entries=c.entries||[];c.seen=c.seen||[];c.bk={code:code,seen:r.t,at:r.t,kept:true};db.accounts[slot]=c;db.session=slot;K.save()}
K.V.auth_restore=function(){var here=Object.keys(db.accounts).filter(function(k){return db.accounts[k]&&db.accounts[k].plan});
 return '<div class="pad"><div class="top">'+K.backBtn('go-welcome')+'<span style="width:38px">'+K.head(34)+'</span></div><h1 style="font-size:30px;margin-top:22px">'+t('Welcome back')+'</h1>'+
 (here.length?'<p class="mut" style="font-size:13px;margin-top:16px">'+t('On this phone')+'</p>'+here.map(function(k){var a=db.accounts[k];return '<button class="card promo" data-a="open-acct" data-k="'+esc(k)+'" style="margin-top:8px">'+K.head(30)+'<span class="grow" style="text-align:start"><b>'+esc(a.name)+'</b>'+(/@/.test(k)?'<br><span class="mut" style="font-size:12px">'+esc(k)+'</span>':'')+'</span></button>'}).join(''):'')+
 '<form data-f="restore" novalidate><label class="field" style="margin-top:20px"><span>'+t('New phone? Type your backup code')+'</span><input class="inp num" dir="ltr" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" style="font-size:16px"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:12px"'+(ui.restoring?' disabled':'')+'>'+(ui.restoring?t('Opening your backup…'):t('Bring back my data'))+'</button></form>'+
 '<p class="demo">'+t('No code? Then the backup was never turned on, or the code is lost. We can\'t open it without the code.')+'</p></div>'};
K.A['open-acct']=function(el){if(!db.accounts[el.dataset.k])return;db.session=el.dataset.k;K.save();K.go(function(){ui.tab='home'})};
K.F.restore=function(f){var c=clean(f.code.value);if(c.length!==20){ui.err=t('The code has 20 letters and numbers. Check it and try again.');return K.render()}ui.err='';ui.restoring=true;K.render();
 fetchCopy(c).then(function(r){ui.restoring=false;var same=Object.keys(db.accounts).filter(function(k){return db.accounts[k].bk&&db.accounts[k].bk.code===c})[0];put(r,c,same||'u-'+K.uid());if(r.d.lang)db.lang=r.d.lang;K.save();K.go(function(){ui.tab='home'});K.celebrate(t('Welcome back! Everything is here.'));K.render()})
 .catch(function(e){ui.restoring=false;ui.err=e.message==='none'?t('No backup found for that code. Check each letter.'):/live|fetch|network|load/i.test(e.message)?t('No connection. Try again in a minute.'):t('That backup couldn\'t be opened.');K.render()})};

/* ---------- on the website: no email, just a name ---------- */
if(K.live.on()){
 var oldSignup=K.V.auth_signup;
 K.V.auth_signup=function(){return '<div class="pad"><div class="top">'+K.backBtn('go-welcome')+'<span style="width:38px">'+K.head(34)+'</span></div><h1 style="font-size:30px;margin-top:22px">'+t('What should Sanam call you?')+'</h1><p class="tx2" style="margin-top:6px;font-size:15px;line-height:1.45">'+t('No email, password or bank login.')+'</p><form data-f="signup" novalidate><label class="field"><span>'+t('Your first name')+'</span><input class="inp" name="name" autocomplete="given-name" maxlength="40"></label><p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:12px">'+t('Continue')+'</button></form>'+K.agreeLine()+'</div>'};
 K.F.signup=function(f){var n=f.name.value.trim();if(!n){ui.err=t('Add your first name.');return K.render()}var id='u-'+K.uid();ui.err='';db.accounts[id]={name:n,email:id,createdAt:Date.now(),agreed:K.LEGAL_DATE,plan:null,entries:[],seen:[],checks:0};db.session=id;K.save();K.go(function(){ui.step=0;ui.ob=null})};
 K.A['go-signin']=function(){K.go(function(){ui.auth='restore';ui.err=''})};
}

/* ---------- delete and download ---------- */
var oldDelete=K.A['delete'];
K.A['delete']=function(){var a=K.acct();if(!ui.confirmDel||!K.live.on()||!(a.bk||a.auto))return oldDelete();
 clearTimeout(timer);K.toast(t('Deleting…'));Promise.all([drop(a),a.auto?K.live.rpc('khabbi_inbox_done',{k:a.auto.key,upto:9007199254740991}):null]).then(oldDelete).catch(function(){ui.confirmDel=false;K.toast(t('No connection. Try again so your online backup is deleted too.'));K.render()})};
K.A['data-export']=function(){var s=JSON.stringify(JSON.parse(pack(K.acct())).acct,null,1),n='khabbi-my-data.json',f=null;try{f=new File([s],n,{type:'application/json'})}catch(e){}
 if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return void navigator.share({files:[f]}).catch(function(){});
 var l=document.createElement('a');l.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));l.download=n;l.click();setTimeout(function(){URL.revokeObjectURL(l.href)},4000)};
K._bk={push:push,newCode:newCode,lock:lock,pack:pack};
})(K);
