/* Live rooms: Jam'iya circles and friend votes update by themselves once a Supabase project is connected.
   CONF.key is the PUBLISHABLE (anon) key, which is meant to be public. Never put a secret/service_role key here. */
(function(K){
"use strict";
var CONF=window.KHABBI_LIVE||{url:'',key:''};
function on(){return !!(CONF.url&&CONF.key)}
function rpc(fn,body){return fetch(CONF.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:CONF.key},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw Error('live '+r.status);return r.status===204?null:r.text().then(function(x){return x?JSON.parse(x):null})})}
function newKey(){var b=new Uint8Array(18);crypto.getRandomValues(b);return btoa(String.fromCharCode.apply(null,b)).replace(/\+/g,'-').replace(/\//g,'_')}
var okKey=function(k){return typeof k==='string'&&/^[A-Za-z0-9_-]{22,64}$/.test(k)};
K.live={on:on,rpc:rpc,ai:function(){return !!(on()&&CONF.ai)},aiCheck:function(){if(!on()||CONF.asked)return Promise.resolve(false);CONF.asked=true;return fetch(CONF.url.replace(/\/+$/,'')+'/functions/v1/sanam',{headers:{apikey:CONF.key}}).then(function(r){return r.ok?r.json():null}).then(function(x){CONF.ai=!!(x&&x.ready);return CONF.ai}).catch(function(){return false})},chat:function(b){return fetch(CONF.url.replace(/\/+$/,'')+'/functions/v1/sanam',{method:'POST',headers:{'Content-Type':'application/json',apikey:CONF.key},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw Error('ai '+r.status);return r.json()}).then(function(x){return x&&x.text||null})},newKey:newKey,okKey:okKey,get:function(k){return rpc('khabbi_get',{k:k})},put:function(k,s,d){return rpc('khabbi_put',{k:k,s:s,d:d})},
 log:function(k,m,a){return rpc('khabbi_log',{k:k,m:m,a:a})},logUrl:function(){return CONF.url.replace(/\/+$/,'')+'/rest/v1/rpc/khabbi_log?apikey='+CONF.key},
 pullTaps:function(a){var al=a.auto;if(!al||!okKey(al.key))return Promise.resolve(false);return rpc('khabbi_inbox_get',{k:al.key}).then(function(rows){if(!rows||!rows.length||a.auto!==al)return false;var ch=K.tapApply(a,rows);K.save();return rpc('khabbi_inbox_done',{k:al.key,upto:al.last}).catch(function(){}).then(function(){return ch})})}};
if(!on())return;
var busy=false,again=false,late=false;
/* o.pend = changes waiting to be sent, o.seen = server time of the newest value we hold for each slot */
function flush(o){var ps=Object.keys(o.pend||{});return ps.reduce(function(pr,s){return pr.then(function(){var d=o.pend[s],str=JSON.stringify(d);return K.live.put(o.key,s,d).then(function(ts){(o.seen=o.seen||{})[s]=ts;if(JSON.stringify(o.pend[s])===str)delete o.pend[s]})})},Promise.resolve())}
function sync(){var a=K.acct();if(!a||document.visibilityState==='hidden')return;if(busy){again=true;return}busy=true;
 var jobs=(a.jamiyas||[]).filter(function(j){return okKey(j.key)}).map(function(j){return{o:j,apply:K.jamApply}}).concat((a.votes||[]).filter(function(v){return okKey(v.key)&&Date.now()-v.at<14*K.DAY}).map(function(v){return{o:v,apply:K.voteApply}}));
 var changed=false,sent=false;
 jobs.reduce(function(pr,job){return pr.then(function(){var o=job.o;if(Object.keys(o.pend||{}).length)sent=true;
   return flush(o).then(function(){return K.live.get(o.key)}).then(function(room){Object.keys(room||{}).forEach(function(s){var x=room[s];if((o.pend||{})[s]!==undefined||!(x.t>((o.seen||{})[s]||0)))return;(o.seen=o.seen||{})[s]=x.t;if(job.apply(o,s,x.d))changed=true;sent=true})}).catch(function(e){console.warn('live sync',e.message)})})},Promise.resolve())
 .then(function(){return K.live.pullTaps(a).then(function(ch){if(ch)changed=true}).catch(function(e){console.warn('taps',e.message)})})
 .then(function(){busy=false;if(sent)K.save();if(changed)late=true;if(late&&!K.ui.sheet&&!K.ui.sanam&&!K.dirty()){late=false;K.render()}if(again){again=false;soon()}});
}
var tm=null;function soon(){clearTimeout(tm);tm=setTimeout(sync,400)}
K.live.soon=soon;setInterval(sync,8000);document.addEventListener('visibilitychange',soon);soon();
})(K);
