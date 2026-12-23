/* Sign in, sign up and plan setup */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,num=K.num,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,db=K.db;
var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function newCode(){return String(Math.floor(100000+Math.random()*900000))}

K.V.auth_welcome=function(){
 return '<div class="pad" style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-top:36px;padding-bottom:30px">'+
 '<div style="display:flex;justify-content:flex-end"><button class="chip" data-a="lang">'+ic(I.globe,'#B7BDC6',14)+(db.lang==='ar'?'English':'العربية')+'</button></div>'+
 '<div style="display:flex;justify-content:center">'+K.sanam('happy',58,240,'bob')+'</div>'+
 '<h1 style="font-size:46px;text-align:center;margin-top:16px">khabbi</h1>'+
 '<p class="tx2" style="text-align:center;font-size:17px;margin-top:6px">'+t('Payday sorted. Stash the rest.')+'</p>'+
 '<div class="bubble" style="margin-top:20px">'+t('Hi, I\'m <b>Sanam</b>! My hump is your stash. Upload last month\'s statement and I\'ll learn your habits, find money leaks and discounts, and tell you straight if you can afford something.')+'</div>'+
 '<div style="margin-top:14px;display:flex;flex-direction:column;gap:8px">'+[[I.users,'#7FD3FF',t('Friends vote before you buy')],[I.chat,'#FFC83D',t('Sanam talks you out of impulse buys')],[I.shield,'#3DDC97',t('Your money stays in your bank. Khabbi never holds it')]].map(function(x){return '<div style="display:flex;gap:10px;align-items:center;font-size:14px;color:#B7BDC6">'+ic(x[0],x[1],18)+'<span>'+x[2]+'</span></div>'}).join('')+'</div>'+
 (K.live&&K.live.on()&&/iPhone/.test(navigator.userAgent)&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'<div class="card" style="margin-top:18px;border-color:#5A4A1C"><p style="font-weight:700;font-size:14px">'+t('On iPhone, do this first')+'</p><p class="tx2" style="font-size:13px;line-height:1.5;margin-top:4px">'+t('In Safari, tap Share (it may be inside the ••• button), then Add to Home Screen. Open Khabbi from the new icon and sign up there. The icon can\'t see an account you make on this page.')+'</p></div>':'')+
 '<div style="display:flex;flex-direction:column;gap:10px;margin-top:22px">'+
 '<button class="btn" data-a="go-signup">'+t('Create account')+'</button>'+
 '<button class="btn2" data-a="go-signin">'+t('I already have an account')+'</button><button class="btn2" style="border-color:#5A4A1C" data-a="sanam-open">'+ic(I.chat,'#FFC83D',18)+'&nbsp;'+t('Just chat with Sanam')+'</button></div>'+
 '<p class="demo">'+(K.live&&K.live.on()?t('Early version: your budget stays on this phone. Only features you turn on or share (backup, votes, Jam\'iya, Apple Pay) go online.'):t('Demo version: your data stays in this browser.'))+'<br>'+t('Khabbi helps you plan. It isn\'t financial advice.')+'</p>'+(K.legalLinks?K.legalLinks():'')+'</div>';
};
function authHead(title,sub,back){
 return '<div class="top">'+(back?K.backBtn(back):'<span></span>')+'<span style="width:38px">'+K.head(34)+'</span></div>'+
 '<h1 style="font-size:30px;margin-top:22px">'+title+'</h1><p class="tx2" style="margin-top:6px;font-size:15px;line-height:1.45">'+sub+'</p>';
}
K.V.auth_signup=function(){
 return '<div class="pad">'+authHead(t('Create your account'),t('Takes a minute. No bank login needed.'),'go-welcome')+
 '<form data-f="signup" novalidate><label class="field"><span>'+t('Your first name')+'</span><input class="inp" name="name" autocomplete="given-name" maxlength="40" value="'+esc(ui.pre&&ui.pre.name||'')+'"></label>'+
 '<label class="field"><span>'+t('Email')+'</span><input class="inp" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" value="'+esc(ui.pre&&ui.pre.email||'')+'"></label>'+
 '<p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:12px">'+t('Send me a code')+'</button></form>'+
 '<p class="demo">'+t('We\'ll email you a 6-digit code. No passwords to remember.')+'</p>'+(K.agreeLine?K.agreeLine():'')+'</div>';
};
K.V.auth_signin=function(){
 return '<div class="pad">'+authHead(t('Welcome back'),t('Enter your email and we\'ll send you a sign-in code.'),'go-welcome')+
 '<form data-f="signin" novalidate><label class="field"><span>'+t('Email')+'</span><input class="inp" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" value="'+esc(ui.pre&&ui.pre.email||'')+'"></label>'+
 '<p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:12px">'+t('Send me a code')+'</button></form>'+
 '<div style="text-align:center;margin-top:8px"><button class="link" data-a="go-signup">'+t('New here? Create an account')+'</button></div></div>';
};
K.V.auth_code=function(){
 var p=ui.pending;
 return '<div class="pad">'+authHead(t('Check your email'),t('We sent a 6-digit code to')+' <b style="color:#EAECEF">'+esc(p.email)+'</b>.',p.mode==='signup'?'go-signup':'go-signin')+
 '<div class="card" style="margin-top:18px;display:flex;align-items:center;gap:12px;background:var(--goldbg);border-color:#4A3A12">'+ic(I.star,'#FFC83D',20)+'<p style="font-size:14px;color:#F3E2B0">'+t('Demo: no real email is sent. Your code is')+' <b class="num" style="color:#FFC83D;font-size:17px;letter-spacing:.08em">'+p.code+'</b></p></div>'+
 '<form data-f="code" novalidate><label class="field"><span>'+t('6-digit code')+'</span><input class="inp num" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="font-size:26px;letter-spacing:.4em;text-align:center;height:62px"></label>'+
 '<p class="err" role="alert">'+(ui.err||'')+'</p><button class="btn" style="margin-top:12px">'+(p.mode==='signup'?t('Create account'):t('Sign in'))+'</button></form>'+
 '<div style="text-align:center;margin-top:8px"><button class="link" data-a="resend">'+t('Send a new code')+'</button></div></div>';
};

/* ---------- onboarding ---------- */
function obDraft(a){
 if(ui.ob)return ui.ob;
 var p=a.plan;
 ui.ob=p?{income:String(p.income),payday:String(p.payday),bills:p.bills.map(function(b){return{name:b.name,amount:String(b.amount),paidAt:b.paidAt||null}}),now:'',cushion:String(p.cushion),goalName:p.goalName||'',goal:p.goal?String(p.goal):''}
  :{income:'',payday:'1',now:'',bills:[{name:'Phone',amount:'',paid:false}],cushion:'',goalName:'',goal:''};
 return ui.ob;
}
K.obDraft=obDraft;
function obNums(o){var inc=num(o.income),bills=sum(o.bills.map(function(b){var n=num(b.amount);return n>0?n:0})),cu=num(o.cushion);return{inc:inc>0?inc:0,bills:bills,cu:cu>0?cu:0}}
function obSummary(o){
 var n=obNums(o),pd=parseInt(o.payday,10)||1,p=K.period({payday:pd}),nw=num(o.now);
 if(nw>=0&&o.now!==''){var unpaid=sum(o.bills.filter(function(b){return !b.paid}).map(function(b){var x=num(b.amount);return x>0?x:0})),f2=nw-unpaid-n.cu;
  return '<div class="card" style="margin-top:16px"><p class="mut" style="font-size:13px">'+t('Free until payday')+' ('+p.left+' '+t('days')+')</p><p class="num" style="font-size:30px;margin-top:4px;color:'+(f2>0?'#EAECEF':'#FF6B6B')+'">AED '+fmt(f2)+'</p>'+
  '<p style="margin-top:6px"><span class="pill '+(f2>0?'up':'down')+'">'+(f2>0?'≈ AED '+fmt(f2/p.left)+' '+t('a day'):t('Unpaid bills + cushion are more than you have'))+'</span></p><p class="mut" style="font-size:13px;margin-top:10px">'+t('After payday')+': AED '+fmt(n.inc-n.bills-n.cu)+' '+t('each month.')+'</p></div>'}
 var free=n.inc-n.bills-n.cu,cls=free>0?'up':'down';
 return '<div class="card" style="margin-top:16px"><p class="mut" style="font-size:13px">'+t('Free to spend each pay cycle')+'</p><p class="num" style="font-size:30px;margin-top:4px;color:'+(free>0?'#EAECEF':'#FF6B6B')+'">AED '+fmt(free)+'</p>'+
 '<p style="margin-top:6px"><span class="pill '+cls+'">'+(free>0?'≈ AED '+fmt(free/p.days)+' '+t('a day'):t('Bills + cushion are more than your income'))+'</span></p></div>';
}
K.V.onboard=function(a){
 var o=obDraft(a),s=ui.step,edit=!!a.plan;
 if(s===0)return K.V.importScreen(a,true);
 var top='<div class="top">'+(s>1||(!edit&&s===1)?K.backBtn('ob-back'):(edit?'<button class="ico" style="border:0;cursor:pointer" data-a="ob-cancel" aria-label="'+t('Cancel')+'">'+ic(I.x,'#EAECEF',20)+'</button>':'<span></span>'))+'<span class="mut" style="font-size:13px;font-weight:600">'+t('Step')+' '+s+' / 3</span></div>'+
 '<div class="steps"><i class="on"></i><i class="'+(s>1?'on':'')+'"></i><i class="'+(s>2?'on':'')+'"></i></div>';
 var body='',filled=o.fromStatement?'<p class="pill up" style="margin-top:14px">'+ic(I.check,'#3DDC97',14)+'&nbsp;'+t('Filled in from your statement. Check it looks right.')+'</p>':'';
 if(s===1){
  var opts='';for(var d=1;d<=28;d++)opts+='<option value="'+d+'"'+(String(d)===o.payday?' selected':'')+'>'+K.nth(d)+' '+t('of the month')+'</option>';
  body=K.talk('wink',t('Let\'s start with the money that comes in')+', '+K.first(a)+'. '+t('Allowance, salary or both.'))+filled+
  '<h1 style="font-size:26px;margin-top:20px">'+t('When does money come in?')+'</h1>'+
  '<label class="field"><span>'+t('Monthly income (AED)')+'</span><input class="inp num" data-ob="income" inputmode="decimal" placeholder="e.g. 1500" value="'+esc(o.income)+'" style="font-size:22px"></label>'+
  '<label class="field"><span>'+t('Payday')+'</span><select class="inp" data-ob="payday">'+opts+'</select></label>'+
  (edit?'':'<label class="field"><span>'+t('Money you have right now (AED)')+'</span><input class="inp num" data-ob="now" inputmode="decimal" placeholder="'+t('Leave empty if you were just paid')+'" value="'+esc(o.now)+'"></label><p class="mut" style="font-size:12px;margin-top:6px;line-height:1.4">'+t('Payday isn\'t today? Tell me what\'s left so the first month is right.')+'</p>');
 }else if(s===2){
  var rows=o.bills.map(function(b,i){return '<div style="display:flex;gap:8px;margin-top:10px"><label class="sr" for="bn'+i+'">'+t('Bill name')+'</label><input id="bn'+i+'" class="inp" data-bi="'+i+'" data-bk="name" value="'+esc(b.name)+'" placeholder="'+t('Name')+'" maxlength="30" style="flex:1.3"><label class="sr" for="ba'+i+'">'+t('Amount')+'</label><input id="ba'+i+'" class="inp num" data-bi="'+i+'" data-bk="amount" inputmode="decimal" value="'+esc(b.amount)+'" placeholder="AED" style="flex:1">'+(edit?'':'<button class="chip'+(b.paid?' on':'')+'" style="height:52px;border-radius:14px;padding:0 10px" data-a="bill-paid" data-i="'+i+'" aria-pressed="'+!!b.paid+'">'+t('Paid')+'</button>')+'<button class="ico" style="border:0;cursor:pointer;width:52px;height:52px" data-a="bill-del" data-i="'+i+'" aria-label="'+t('Remove')+' '+esc(b.name||'')+'">'+ic(I.x,'#8B949E',18)+'</button></div>'}).join('');
  var sugg=['Phone','Transport','Gym','Subscriptions','Rent share','Family'].filter(function(n){return !o.bills.some(function(b){return b.name===n})});
  body=K.talk('happy',(edit?'':t('Already paid one this month? Tap <b>Paid</b>.')+' ')+t('Bills are money that\'s already spoken for. I\'ll keep it aside so you don\'t spend it by accident.'))+filled+
  '<h1 style="font-size:26px;margin-top:20px">'+t('Your fixed bills')+'</h1>'+
  '<div class="chips" style="margin-top:12px">'+sugg.map(function(n){return '<button class="chip" data-a="bill-add" data-n="'+esc(n)+'">'+ic(I.plus,'#B7BDC6',14)+t(n)+'</button>'}).join('')+'</div>'+
  rows+'<button class="btn2" style="margin-top:12px" data-a="bill-add" data-n="">'+ic(I.plus,'#EAECEF',18)+'&nbsp;'+t('Add a bill')+'</button>'+
  '<p class="mut" style="margin-top:12px;font-size:14px" id="ob-bills">'+t('Bills total')+': <b style="color:#EAECEF">AED '+fmt(obNums(o).bills)+'</b></p>';
 }else{
  var n=obNums(o),sug=Math.max(10,Math.round(n.inc*.05/5)*5);
  body=K.talk('happy',t('A cushion is money we never touch, just in case. And your stash goal is what makes my hump grow!'))+
  '<h1 style="font-size:26px;margin-top:20px">'+t('Cushion and stash goal')+'</h1>'+
  '<label class="field"><span>'+t('Cushion (AED)')+' · '+t('we suggest')+' '+sug+'</span><input class="inp num" data-ob="cushion" inputmode="decimal" placeholder="'+sug+'" value="'+esc(o.cushion)+'"></label>'+
  '<label class="field"><span>'+t('What are you saving for?')+'</span><input class="inp" data-ob="goalName" maxlength="30" placeholder="'+t('e.g. New phone')+'" value="'+esc(o.goalName)+'"></label>'+
  '<label class="field"><span>'+t('Goal amount (AED)')+'</span><input class="inp num" data-ob="goal" inputmode="decimal" placeholder="e.g. 1000" value="'+esc(o.goal)+'"></label>'+
  '<div id="ob-sum">'+obSummary(o)+'</div>';
 }
 return '<div class="pad" style="padding-bottom:30px">'+top+body+'<p class="err" role="alert">'+(ui.err||'')+'</p>'+
 '<button class="btn" style="margin-top:14px" data-a="ob-next">'+(s<3?t('Continue'):(edit?t('Save plan'):t('Start using Khabbi')))+'</button></div>';
};

/* ---------- actions ---------- */
var A=K.A,F=K.F;
A['go-welcome']=function(){K.go(function(){ui.auth='welcome'})};
A['go-signup']=function(){K.go(function(){ui.auth='signup'})};
A['go-signin']=function(){K.go(function(){ui.auth='signin'})};
A.lang=function(){db.lang=db.lang==='ar'?'en':'ar';K.save();K.render()};
A.resend=function(){ui.pending.code=newCode();ui.err='';K.toast(t('New code sent'));K.render()};
A['ob-back']=function(){if(ui.step===1&&!K.acct().plan){K.go(function(){ui.step=0})}else K.go(function(){ui.step--})};
A['ob-cancel']=function(){K.go(function(){ui.editing=false;ui.ob=null;ui.step=1})};
A['bill-add']=function(el){ui.ob.bills.push({name:el.dataset.n||'',amount:'',paid:false});K.render();var ins=document.querySelectorAll('[data-bk="amount"]');if(ins.length)ins[ins.length-1].focus()};
A['bill-del']=function(el){ui.ob.bills.splice(+el.dataset.i,1);K.render()};
A['bill-paid']=function(el){var b=ui.ob.bills[+el.dataset.i];b.paid=!b.paid;K.render()};
A['ob-next']=function(){
 var o=ui.ob,a=K.acct();ui.err='';
 if(ui.step===1){var inc=num(o.income);if(!(inc>0&&inc<1e7)){ui.err=t('Enter your monthly income, for example 1500.');return K.render()}if(o.now!==''&&!(num(o.now)>=0)){ui.err=t('Money right now must be a number, or leave it empty.');return K.render()}}
 if(ui.step===2){for(var i=0;i<o.bills.length;i++){var b=o.bills[i],n=num(b.amount);if(!b.name.trim()&&!b.amount)continue;if(!b.name.trim()){ui.err=t('Give every bill a name.');return K.render()}if(!(n>0&&n<1e7)){ui.err=t('Enter an amount for')+' '+esc(b.name)+'.';return K.render()}}}
 if(ui.step===3){
  var cu=o.cushion===''?0:num(o.cushion),g=o.goal===''?0:num(o.goal);
  if(!(cu>=0)){ui.err=t('Cushion must be a number (0 is fine).');return K.render()}
  if(!(g>=0)){ui.err=t('Goal must be a number, or leave it empty.');return K.render()}
  var old=a.plan,bills=o.bills.filter(function(b){return b.name.trim()&&num(b.amount)>0}).map(function(b){return{name:b.name.trim(),amount:K.r2(num(b.amount)),paidAt:b.paidAt||(b.paid?Date.now():null)}});
  a.plan={income:K.r2(num(o.income)),payday:parseInt(o.payday,10)||1,bills:bills,cushion:K.r2(cu),goalName:o.goalName.trim(),goal:K.r2(g)};
  if(old&&old.start)a.plan.start=old.start;
  if(!old){a.planAt=Date.now();if(o.now!==''){var pp=K.period(a.plan);a.plan.start={cycle:+pp.prev,day:+pp.today,balance:K.r2(num(o.now)),reserved:sum(bills.filter(function(b){return !b.paidAt}).map(function(b){return b.amount}))}}}
  if(o.bnpl&&o.bnpl.length&&!old){a.bnpl=(a.bnpl||[]).concat(o.bnpl)}
  K.save();var wasEdit=!!old;ui.ob=null;ui.editing=false;ui.step=1;ui.tab='home';
  K.celebrate(wasEdit?t('Plan updated! I\'ve redone the maths for you.'):t('We\'re all set')+', '+esc(a.name)+'! '+t('This is your money until payday. Check with me before you buy.'));
  K.toast(wasEdit?t('Plan saved'):t('Welcome to Khabbi'));K.render();window.scrollTo(0,0);return;
 }
 K.go(function(){ui.step++});
};
F.signup=function(f){var name=f.name.value.trim(),email=f.email.value.trim().toLowerCase();ui.pre={name:name,email:email};
 if(!name){ui.err=t('Enter your first name.');return K.render()}
 if(!EMAIL.test(email)){ui.err=t('Enter a valid email address.');return K.render()}
 if(db.accounts[email]){ui.err=t('There\'s already an account with this email. Sign in instead.');return K.render()}
 ui.pending={mode:'signup',name:name,email:email,code:newCode()};K.go(function(){ui.auth='code'})};
F.signin=function(f){var email=f.email.value.trim().toLowerCase();ui.pre={email:email};
 if(!EMAIL.test(email)){ui.err=t('Enter a valid email address.');return K.render()}
 if(!db.accounts[email]){ui.err=t('No account with this email yet. Create one below.');return K.render()}
 ui.pending={mode:'signin',email:email,code:newCode()};K.go(function(){ui.auth='code'})};
F.code=function(f){var v=f.code.value.replace(/\D/g,'');
 if(v!==ui.pending.code){ui.err=t('That code doesn\'t match. Check it and try again.');return K.render()}
 var p=ui.pending;if(p.mode==='signup'){db.accounts[p.email]={name:p.name,email:p.email,createdAt:Date.now(),plan:null,entries:[],seen:[],checks:0}}
 db.session=p.email;K.save();ui.pending=null;ui.pre=null;ui.tab='home';ui.ob=null;
 var a=K.acct();ui.step=a.plan?1:0;if(a.plan)K.celebrate(t('Welcome back')+', '+esc(a.name)+'!');
 K.go(function(){})};
K.inputs.push(function(el){
 if(el.dataset.ob!=null&&ui.ob){ui.ob[el.dataset.ob]=el.value;var s=document.getElementById('ob-sum');if(s)s.innerHTML=obSummary(ui.ob)}
 if(el.dataset.bi!=null&&ui.ob){ui.ob.bills[+el.dataset.bi][el.dataset.bk]=el.value;var b=document.getElementById('ob-bills');if(b)b.innerHTML=t('Bills total')+': <b style="color:#EAECEF">AED '+fmt(obNums(ui.ob).bills)+'</b>'}
});
K.changes.push(function(el){if(el.dataset.ob!=null&&ui.ob)ui.ob[el.dataset.ob]=el.value});
})(K);
