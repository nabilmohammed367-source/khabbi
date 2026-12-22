/* Sanam's built-in replies (used when Claude isn't available). Reads what the person says, uses their numbers, never repeats itself. */
(function(K){
"use strict";
var fmt=K.fmt,fmt0=K.fmt0,num=K.num,sum=K.sum;
function ar(){return K.db.lang==='ar'}
function L(en,a){return ar()?a:en}
function pick(arr,seed){return arr[Math.abs(seed)%arr.length]}
function facts(a,c,price,catKey){
 var daily=c.daily>0?c.daily:Math.max(1,c.perDay),days=price/daily,after=c.free-price,perAfter=after/c.p.left;
 var goal=a.plan.goal||0,gp=goal?Math.round(price/goal*100):0,cs=K.catStats(a,catKey||'shop');
 var coffee=(a.entries||[]).filter(function(e){return e.type==='spend'&&/coffee|cafe|café|starbucks|costa|tim hortons|karak/i.test(e.label||'')}),cavg=coffee.length?sum(coffee.map(function(e){return e.amount}))/coffee.length:18;
 var r=0.04/12,v=0;for(var m=0;m<60;m++)v=v*(1+r)+(m===0?price:0);
 return{days:days,after:after,perAfter:perAfter,goal:goal,gp:gp,goalName:a.plan.goalName,cs:cs,catChosen:!!(K.ui.ck&&K.ui.ck.catChosen),cushion:a.plan.cushion,streak:c.streak,left:c.p.left,free:c.free,stash:c.stashTotal,coffees:Math.max(1,Math.round(price/cavg)),cavg:cavg,inv5:v,price:price};
}
function d1(x){return x>=10?Math.round(x):Math.round(x*10)/10}
/* each argument: key + builder; only used once per chat */
function args(f,item){
 var it=item||L('this','هذا');
 var list=[
  {k:'days',ok:f.days>=0.5,en:'That\'s '+d1(f.days)+' days of your free money in one go. What would those '+d1(f.days)+' days look like without it?',ar:'هذا '+d1(f.days)+' أيام من فلوسك المتاحة مرة وحدة. كيف بتكون هالأيام بدونه؟'},
  {k:'after',ok:f.after>=0,en:'After buying it you\'d have AED '+fmt(f.after)+' for '+f.left+' days, about AED '+fmt(f.perAfter)+' a day. Could you live on that until payday?',ar:'بعد ما تشتريه بيبقى معك '+fmt(f.after)+' درهم لـ '+f.left+' أيام، تقريبًا '+fmt(f.perAfter)+' باليوم. تقدر تمشي فيها لين الراتب؟'},
  {k:'cushion',ok:f.after<0,en:'Honest moment: it\'s AED '+fmt(-f.after)+' more than your free money, so it would come out of your cushion. Is it worth breaking your safety net for?',ar:'بصراحة: هو أكثر من فلوسك المتاحة بـ '+fmt(-f.after)+' درهم، يعني بيطلع من الاحتياطي. يستاهل تكسر شبكة الأمان عشانه؟'},
  {k:'goal',ok:f.gp>=2,en:'Put that money in my hump instead and you\'d be '+f.gp+'% closer to '+(f.goalName||'your goal')+'. Which one will you still care about next month?',ar:'لو حطيتها في سنامي بتصير أقرب '+f.gp+'% من '+(f.goalName||'هدفك')+'. أيهم بيهمك أكثر الشهر الجاي؟'},
  {k:'cat',ok:f.cs.n>=2&&f.catChosen,en:'You\'ve already spent AED '+fmt0(f.cs.total)+' on this kind of thing recently ('+f.cs.n+' times). Is this one really different?',ar:'صرفت قريب '+fmt0(f.cs.total)+' درهم على نفس النوع ('+f.cs.n+' مرات). هذا فعلًا مختلف؟'},
  {k:'coffee',ok:f.coffees>=3,en:'Fun fact: that\'s about '+f.coffees+' coffees. Would you rather have '+it+' or a month of little treats?',ar:'معلومة: هذا تقريبًا '+f.coffees+' قهوة. تفضّل '+it+' ولا شهر من الأشياء الصغيرة الحلوة؟'},
  {k:'uses',ok:f.price>=40,en:'Try the price-per-use test: how many times will you actually use it? If it\'s less than '+Math.max(3,Math.round(f.price/10))+' times, that\'s more than AED 10 a use.',ar:'جرّب اختبار السعر لكل استخدام: كم مرة بتستخدمه فعلًا؟ إذا أقل من '+Math.max(3,Math.round(f.price/10))+' مرات، يعني أكثر من 10 دراهم كل مرة.'},
  {k:'streak',ok:f.streak>=2,en:'You\'re on a '+f.streak+'-day streak under plan. This would probably break it. Worth it?',ar:'أنت ماشي '+f.streak+' أيام متتالية تحت الخطة. هذا غالبًا بيكسرها. يستاهل؟'},
  {k:'invest',ok:f.price>=30,en:'Just for fun: if that AED '+fmt0(f.price)+' grew at a pretend 4% a year, in 5 years it would be about AED '+fmt0(f.inv5)+'. Not a promise, just a thought. Still tempted?',ar:'بس للتفكير: لو '+fmt0(f.price)+' درهم كبرت بنمو افتراضي 4% بالسنة، بعد 5 سنين تصير تقريبًا '+fmt0(f.inv5)+'. مو وعد، بس فكرة. لسا تبيه؟'},
  {k:'wait',ok:true,en:'Here\'s my favourite trick: put it on your wishlist for 48 hours. If you still want it after, buy it with zero guilt. Deal?',ar:'حيلتي المفضلة: حطه في قائمة الرغبات 48 ساعة. إذا لسا تبيه بعدها، اشتره بدون أي ذنب. اتفقنا؟'},
  {k:'cheaper',ok:f.price>=25,en:'Is there a cheaper version that does 80% of the job? Second-hand, last season, or a store brand?',ar:'فيه نسخة أرخص تسوي 80% من الشغل؟ مستعمل، موديل قديم، أو ماركة أرخص؟'}
 ];
 return list.filter(function(x){return x.ok});
}
var INTENTS=[
 {k:'agree',re:/you win|you'?re right|fine|okay i'?ll skip|skip it|won'?t buy|not buying|no i won|ok no|alright|معك حق|خلاص|ماشي|ما بشتري|بتركه|غلبتني/i},
 {k:'buy',re:/buy(ing)? it anyway|getting it|i want it|i'?m buying|i will buy|just buy|ordered|بشتري|بشتريه|أبيه|بطلبه/i},
 {k:'need',re:/need|must|have to|necessary|essential|required|important|محتاج|لازم|ضروري|مهم/i},
 {k:'sale',re:/sale|discount|offer|deal|promo|% off|cheaper now|خصم|عرض|تخفيض|تنزيلات/i},
 {k:'deserve',re:/deserve|treat|reward|worked hard|bad day|sad|stress|أستاهل|يستاهل|مكافأة|تعبان|زهقان/i},
 {k:'others',re:/everyone|all my friends|friends have|people have|trend|الكل|ربعي|أصحابي|الناس/i},
 {k:'small',re:/\bonly\b|just \d|cheap|small|not much|tiny|بس \d|رخيص|مو واجد|شي بسيط/i},
 {k:'gift',re:/gift|present|birthday|for my (mum|mom|dad|sister|brother|friend)|هدية|عيد ميلاد/i},
 {k:'broken',re:/broke|broken|replace|old one|stopped working|cracked|خربان|انكسر|خرب|قديم/i},
 {k:'convince',re:/convince|go on|why|tell me|try|really\?|أقنعني|ليش|قول|جرب/i}
];
function intent(text){if(!text)return null;for(var i=0;i<INTENTS.length;i++)if(INTENTS[i].re.test(text))return INTENTS[i].k;return null}
function tmoo(a,c,ch,text){
 ch.used=ch.used||{};ch.turn=(ch.turn||0)+1;
 var f=facts(a,c,ch.price,K.catKey((K.ui.ck&&K.ui.ck.cat)||'shop')),it=ch.item||L('it','هذا'),seed=Math.round(ch.price*7)+ch.turn;
 var pool=args(f,it).filter(function(x){return !ch.used[x.k]}),take=function(pref){var x=null;(pref||[]).some(function(k){x=pool.filter(function(p){return p.k===k})[0];return !!x});x=x||pool[0];if(x){ch.used[x.k]=1;pool=pool.filter(function(p){return p!==x})}return x?(ar()?x.ar:x.en):''};
 var k=intent(text),out='';
 if(!text){
  out=pick([L('Ooh, '+it+' for AED '+fmt(ch.price)+'? Let\'s think before your thumb taps "buy".','أوه، '+it+' بـ '+fmt(ch.price)+' درهم؟ خلّنا نفكر قبل ما يضغط إصبعك "اشترِ".'),L('Hold on, let me look at your numbers first.','لحظة، خلّني أشوف أرقامك أول.'),L('Okay, '+it+'. I\'m not saying no, I\'m saying let\'s check.','طيب، '+it+'. ما أقول لا، أقول خلّنا نتأكد.')],seed)+' '+take(f.after<0?['cushion']:['days','after']);
 }else if(k==='agree'){
  out=pick([L('That\'s my favourite person! You just kept AED '+fmt(ch.price)+'. Tap "You win, skip it" and I\'ll offer to put it in my hump.','هذا أحلى شخص! حافظت على '+fmt(ch.price)+' درهم. اضغط "غلبتني، بتركه" وبعرض عليك تحطها في سنامي.'),L('Proud of you. Future you just high-fived present you. Hit "You win, skip it" below.','فخور فيك. أنت المستقبلي يصفق لك الحين. اضغط "غلبتني، بتركه" تحت.')],seed);
  return out;
 }else if(k==='buy'){
  out=L('Your money, your call, and I won\'t judge. If you buy it, you\'ll have about AED '+fmt(Math.max(0,f.perAfter))+' a day left, so keep the next few days light. Want me to cool it off 48 hours first, just in case?','فلوسك وقرارك، وما بحكم عليك. إذا اشتريته بيبقى لك تقريبًا '+fmt(Math.max(0,f.perAfter))+' باليوم، فخفف الأيام الجاية. تبي أخليه يتمهل 48 ساعة أول، احتياط؟');
  return out;
 }else if(k==='need'){
  out=pick([L('Fair question to ask yourself: need or want? If it broke today, would you replace it today? If it can wait a week, it\'s a want.','سؤال حلو تسأله لنفسك: حاجة ولا رغبة؟ لو خرب اليوم، بتشتري بداله اليوم؟ إذا يقدر ينتظر أسبوع، فهو رغبة.'),L('If you truly need it, I\'m on your side. Then the question is the price, not the purchase.','إذا فعلًا تحتاجه، أنا معك. وقتها السؤال عن السعر، مو عن الشراء.')],seed)+' '+take(['cheaper','after','uses']);
 }else if(k==='sale'){
  var still=ch.price;out=L('A sale only saves money if you were going to buy it anyway. Even on sale, AED '+fmt(still)+' still leaves your account. And sales always come back: White Friday, DSF, 11.11.','الخصم يوفّر بس إذا كنت بتشتريه أصلًا. حتى مع الخصم، '+fmt(still)+' درهم بتطلع من حسابك. والخصومات ترجع دائمًا: الجمعة البيضاء، مهرجان دبي، 11.11.')+' '+take(['wait','days']);
 }else if(k==='deserve'){
  var small=Math.max(5,Math.round(Math.min(ch.price*0.15,Math.max(5,c.daily*0.4))));
  out=L('You do deserve a treat, honestly. But a treat doesn\'t have to cost AED '+fmt0(ch.price)+'. What about something around AED '+small+' today, and the big one goes on the wishlist?','تستاهل تدلع نفسك، صدق. بس الدلع ما لازم يكلف '+fmt0(ch.price)+' درهم. وش رايك بشي حول '+small+' درهم اليوم، والكبير يروح قائمة الرغبات؟');
 }else if(k==='others'){
  out=L('Everyone having it is a feeling, not a reason. Their bank accounts aren\'t yours, and most people buying it are quietly stressed about money too.','إن الكل عنده شعور، مو سبب. حساباتهم مو حسابك، وأغلب اللي يشترونه متضايقين من فلوسهم بصمت.')+' '+take(['goal','days']);
 }else if(k==='small'){
  var wk=ch.price*3*4.3;out=L('Small, sure. But small things are sneaky: three of these a week is about AED '+fmt0(wk)+' a month.','صغير، صح. بس الأشياء الصغيرة خبيثة: ثلاثة منها بالأسبوع تقريبًا '+fmt0(wk)+' درهم بالشهر.')+' '+take(['coffee','cat']);
 }else if(k==='gift'){
  out=L('Gifts are lovely. Set a gift budget first (maybe AED '+fmt0(Math.min(ch.price,Math.max(20,c.daily*1.5)))+'), then find the best thing under it. A thoughtful gift beats an expensive one.','الهدايا حلوة. حدد ميزانية للهدية أول (يمكن '+fmt0(Math.min(ch.price,Math.max(20,c.daily*1.5)))+' درهم)، بعدين دوّر أحسن شي تحتها. الهدية المدروسة أحلى من الغالية.');
 }else if(k==='broken'){
  out=L('Ah, if it\'s broken that\'s different. Check a repair price first; it\'s often a fraction. If you replace it, a refurbished or last-season one can save a lot.','إذا خربان فالموضوع مختلف. شيّك سعر التصليح أول، غالبًا أرخص بواجد. وإذا بتبدله، المجدد أو موديل السنة الماضية يوفّر واجد.')+' '+take(['after']);
 }else if(k==='convince'){
  out=take(['cushion','goal','days','invest','streak'])||L('Okay, last try: would you buy it if you had to pay in cash, right now, from your hand?','طيب، آخر محاولة: بتشتريه لو لازم تدفع كاش الحين من يدك؟');
 }else{
  out=pick([L('Hmm, I hear you.','همم، أفهمك.'),L('Okay, think about this one:','طيب، فكر في هذي:'),L('Fair enough. But here\'s the thing:','معقول. بس الموضوع:'),L('Got it.','فهمت.')],seed)+' '+take(null);
 }
 if(!pool.length&&ch.turn>3)out+=' '+L('I\'ve said my piece. Your call now: skip it, cool off 48 hours, or buy it guilt-free.','قلت اللي عندي. القرار لك الحين: اتركه، تمهل 48 ساعة، أو اشتره بدون ذنب.');
 return out.trim();
}
function ask(a,c,ch,q){
 ch.turn=(ch.turn||0)+1;var low=(q||'').toLowerCase(),an=K.analyze(a),m,mode=ch.mode||'normal',seed=ch.turn;
 var tone=function(s){if(mode==='roast')return pick([L('Okay, roast time. ','وقت الانتقاد. '),L('Brace yourself. ','استعد. ')],seed)+s;if(mode==='hype')return pick([L('Let\'s gooo! ','يلا! '),L('Love this question! ','أحب هالسؤال! ')],seed)+s;return s};
 if((m=low.match(/(\d+(?:\.\d+)?)/))&&/afford|buy|spend|can i|أقدر|اشتري|أشتري|أصرف/.test(low)){var p=+m[1],after=c.free-p;return tone(after>=0?L('Yes, you can. You\'d have AED '+fmt(after)+' left for '+c.p.left+' days (about AED '+fmt(after/c.p.left)+' a day)'+(after/c.p.left<c.daily*.5?', which is tight.':'.'),'إي، تقدر. بيبقى معك '+fmt(after)+' درهم لـ '+c.p.left+' أيام (تقريبًا '+fmt(after/c.p.left)+' باليوم)'+(after/c.p.left<c.daily*.5?'، وهذا ضيق.':'.')):L('Not really. That\'s AED '+fmt(-after)+' more than your free money until payday.','مو فعلًا. هذا أكثر من فلوسك المتاحة لين الراتب بـ '+fmt(-after)+' درهم.'))}
 if(/\bleft\b|remaining|safe to spend|per day|a day\b|باقي|متبقي|كم معي/.test(low)&&!/how do|كيف/.test(low))return tone(c.free>=0?L('You have AED '+fmt(c.free)+' safe to spend for '+c.p.left+' days, about AED '+fmt(Math.max(0,c.perDay))+' a day.','عندك '+fmt(c.free)+' درهم متاحة لـ '+c.p.left+' أيام، تقريبًا '+fmt(Math.max(0,c.perDay))+' باليوم.'):L('You\'re AED '+fmt(-c.free)+' over your free money, with '+c.p.left+' days to payday. Essentials only for now.','أنت فوق فلوسك الحرة بـ '+fmt(-c.free)+' درهم، وباقي '+c.p.left+' أيام للراتب. الأساسيات بس الآن.'));
 var whereQ=/where.*(money|going|go\b)|spend(ing)? (the )?most|biggest|\btop\b|وين|أكثر شي/.test(low);
 var keys=whereQ?[]:Object.keys(K.CATS);for(var i=0;i<keys.length;i++){var k=keys[i],n=K.CATS[k].n.toLowerCase(),arn=K.L[K.CATS[k].n]||'##';if(low.indexOf(n.split(' ')[0])>-1||low.indexOf(k)>-1||(arn&&q.indexOf(arn.split(' ')[0])>-1)){var cs=K.catStats(a,k);
  if(mode==='roast'&&cs.total>0)return tone(L('AED '+fmt0(cs.total)+' on '+K.CATS[k].n+' in a month ('+cs.n+' times)? Your wallet filed a complaint. Try cutting it by a third this month.','صرفت '+fmt0(cs.total)+' درهم على '+t2(K.CATS[k].n)+' في شهر ('+cs.n+' مرات)؟ محفظتك قدمت شكوى. جرّب تقللها الثلث هالشهر.'));
  return tone(L('In your last month of data you spent AED '+fmt0(cs.total)+' on '+K.CATS[k].n+' ('+cs.n+' times).','في آخر شهر من بياناتك صرفت '+fmt0(cs.total)+' درهم على '+t2(K.CATS[k].n)+' ('+cs.n+' مرات).'))}}
 if(an.hasData){var mm=Object.keys(an.byMerch).map(function(k){return an.byMerch[k]}).filter(function(x){return x.n&&low.indexOf(x.n.toLowerCase().split(' ')[0])>-1})[0];if(mm)return tone(L('You spent AED '+fmt0(mm.total)+' at '+mm.n+' ('+mm.count+' times).','صرفت '+fmt0(mm.total)+' درهم في '+mm.n+' ('+mm.count+' مرات).'))}
 if((whereQ||/where|going|most|biggest|top|وين|أكثر/.test(low))&&an.hasData){var top=Object.keys(an.byCat).sort(function(x,y){return an.byCat[y]-an.byCat[x]}).slice(0,3);return tone(L('Your top 3: ','أكثر 3: ')+top.map(function(k){return t2(K.CATS[k].n)+' AED '+fmt0(an.byCat[k])}).join(', ')+'. '+L('Want tips on the first one?','تبي نصايح على الأول؟'))}
 if(/subscri|netflix|اشتراك/.test(low)){var subs=K.subsList(a).filter(function(s){return s.status!=='cancel'}),tot=sum(subs.map(function(s){return s.amount}));return tone(subs.length?L('You have '+subs.length+' subscriptions: AED '+fmt0(tot)+' a month, AED '+fmt0(tot*12)+' a year. Open Money → Bills to cancel any you don\'t use.','عندك '+subs.length+' اشتراكات: '+fmt0(tot)+' درهم بالشهر، '+fmt0(tot*12)+' بالسنة. افتح الفلوس ← الفواتير وألغِ اللي ما تستخدمه.'):L('I don\'t see any subscriptions yet. Add a statement and I\'ll find them.','ما أشوف اشتراكات بعد. أضف كشفًا وبلقاها.'))}
 if(/stash|goal|save|saving|hump|ادخار|هدف|سنام|أدخر/.test(low))return tone(L('Your stash is AED '+fmt(c.stashTotal)+(c.goal?', '+Math.round(c.prog*100)+'% of your AED '+fmt0(c.goal)+' goal. Stashing AED '+fmt0(Math.max(5,(c.goal-c.stashTotal)/8))+' a week gets you there in about two months.':'. Set a goal in your plan and I\'ll track it.'),'ادخارك '+fmt(c.stashTotal)+' درهم'+(c.goal?'، '+Math.round(c.prog*100)+'% من هدف '+fmt0(c.goal)+'. لو ادخرت '+fmt0(Math.max(5,(c.goal-c.stashTotal)/8))+' درهم بالأسبوع بتوصل خلال شهرين تقريبًا.':'. حط هدفًا في خطتك وبتابعه.')));
 if(/save more|tip|advice|help|cut|less|نصيحة|وفر|أقلل/.test(low)){var tp=K.tips(a,an).filter(function(x){return x.save});if(tp.length){var x=tp[(ch.turn-1)%tp.length];return tone(x.title.replace(/<[^>]+>/g,'')+'. '+x.body.replace(/<[^>]+>/g,''))}}
 if(/streak|سلسلة/.test(low))return tone(L('You\'re on a '+c.streak+'-day streak under your daily plan. Stay under AED '+fmt0(c.daily)+' today to keep it.','أنت '+c.streak+' أيام متتالية تحت خطتك. خلك تحت '+fmt0(c.daily)+' درهم اليوم عشان تكملها.'));
 ch.miss=true;
 if(mode==='roast'&&an.hasData){var tk=Object.keys(an.byCat).sort(function(x,y){return an.byCat[y]-an.byCat[x]})[0];return tone(L('AED '+fmt0(an.byCat[tk])+' on '+K.CATS[tk].n+' last month. I\'m a camel and even I know that\'s a lot. Cut it by a third and stash the rest.','صرفت '+fmt0(an.byCat[tk])+' درهم على '+t2(K.CATS[tk].n)+' الشهر الماضي. أنا جمل وحتى أنا أعرف إنه واجد. قللها الثلث وادخر الباقي.'))}
 if(mode==='hype')return tone(L('You have AED '+fmt(c.free)+' safe to spend and '+(c.streak?'a '+c.streak+'-day streak':'a fresh start')+'. You\'re doing better than you think!','عندك '+fmt(c.free)+' درهم متاحة و'+(c.streak?'سلسلة '+c.streak+' أيام':'بداية جديدة')+'. أنت أحسن مما تتوقع!'));
 return pick([L('Right now you have AED '+fmt(c.free)+' safe to spend for '+c.p.left+' days, about AED '+fmt(Math.max(0,c.perDay))+' a day.','الآن عندك '+fmt(c.free)+' درهم متاحة لـ '+c.p.left+' أيام، تقريبًا '+fmt(Math.max(0,c.perDay))+' باليوم.'),L('I can answer things like "can I afford 60?", "how much on delivery?", "where is my money going?" or "how\'s my stash?".','أقدر أجاوب على أسئلة مثل "أقدر أصرف 60؟"، "كم صرفت على التوصيل؟"، "وين تروح فلوسي؟" أو "كيف ادخاري؟".')],seed);
}
function t2(s){return K.t(s)}
K.brain={tmoo:tmoo,ask:ask};
})(K);
