/* Keeps your Khabbi data in your Claude account too, so it follows you between Chrome, Safari and your phone. */
(function(K){
"use strict";
var ready=false,timer=null,ref=null,status='local';
K.cloudStatus=function(){return status};
function use(n){return(window.claude&&window.claude.use?Promise.resolve(window.claude.use(n)):Promise.resolve(null)).catch(function(){return null})}
Promise.all([use('db'),use('user')]).then(function(r){
 var db=r[0],user=r[1];if(!db||!user)return;
 return user.id().then(function(id){
  if(!id)return;ref=db.doc('data/users/'+id+'/khabbi');
  var done=false,to=setTimeout(function(){if(!done){done=true;ready=true}},10000);
  return ref.get().then(function(snap){
   if(done&&!ready)return;done=true;clearTimeout(to);
   if(snap.exists&&!(snap.metadata&&snap.metadata.fromCache&&!snap.data())){
    var remote=null;try{remote=JSON.parse(snap.data().blob||'null')}catch(e){}
    if(remote&&remote.accounts&&(remote.savedAt||0)>(K.db.savedAt||0)){
     var focused=document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
     K.replaceDb(remote);if(!focused)K.render();
    }else if((K.db.savedAt||0)>(remote&&remote.savedAt||0))push();
   }else if(K.db.savedAt)push();
   ready=true;status='synced';
  }).catch(function(e){console.warn('cloud read',e);ready=true});
 });
}).catch(function(e){console.warn(e)});
function push(){if(!ref)return;var blob=JSON.stringify(K.db);if(blob.length>900000){status='local';return}
 ref.set({blob:blob,savedAt:K.db.savedAt||Date.now()}).then(function(){status='synced'}).catch(function(e){console.warn('cloud write',e);status='local'})}
K.saveHooks.push(function(){if(!ready||!ref)return;clearTimeout(timer);timer=setTimeout(push,1200)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&ready&&ref){clearTimeout(timer);push()}});
})(K);
