/* Privacy policy and terms, in English and Arabic. If the app starts storing something new, change this file too. */
(function(K){
"use strict";
var t=K.t,ui=K.ui,esc=K.esc;
K.LEGAL_DATE='2026-12-23';
K.CONTACT=''; /* the contact email shown in both documents */
var DOC={
privacy:{en:['Privacy policy','Updated 23 December 2026',[
['The short version','Your budget, spending and statements stay on your phone. Khabbi never holds your money and never asks for your bank password. We don\'t sell your data or show ads. A few features send small pieces of data online, and only if you use them.'],
['Who we are','Khabbi is an early-stage app run by an independent developer in Dubai, United Arab Emirates. "We" means that developer.'],
['What stays on your phone','Your first name, income, bills, spending, statements you add, goals, wishlist and chats with Sanam. Statements are read on your phone. If you delete the app icon or clear your browser, this data is gone unless you turned on backup.'],
['What goes online, and when',[
'<b>Backup, if you turn it on.</b> Your data is locked on your phone before it is uploaded. Only your backup code opens it. We never receive the code, so we can\'t read your backup.',
'<b>Friend votes, if you ask for one.</b> The name each voter types, their choice and reason, and a photo if you add one. The item and price travel inside the link you send.',
'<b>Jam\'iya, if you invite people.</b> Who has paid each round. The names and amounts travel inside the invite link. Anyone with a link can open it, so only share it with your group.',
'<b>Apple Pay logging, if you allow it.</b> The shop name and amount of each tap. Your card number and balance are never sent.']],
['Things every website receives','Our hosting companies see your IP address and browser type when your phone connects, as any website does. The app\'s font loads from Google, which also sees your IP address. We don\'t use advertising or tracking tools.'],
['Why we use it','Only to run the feature you chose. We rely on your consent, and you can withdraw it by turning the feature off or deleting your data.'],
['Who helps us run Khabbi','GitHub hosts the website and Supabase stores the online data in Ireland, so data that goes online leaves the UAE. If you use the version of Khabbi inside Claude, your data is saved in Claude and AI replies are handled by Anthropic. If AI replies are switched on for this website, the chat will say so before you send a message.'],
['How long we keep it',[
'Backups: until you delete them, or 12 months after the last save.',
'Apple Pay taps: deleted once your phone has them, or after about 60 days.',
'Votes: about 60 days. Vote photos: about 30 days.',
'Jam\'iya payment ticks: about 12 months after the last change.']],
['Your choices','In Me you can edit your plan, download your data, turn off backup, or delete everything. Deleting removes your data from this phone, your online backup and any waiting Apple Pay taps. Votes and Jam\'iya ticks you shared with friends stay until they expire. You can also ask us what we hold, or ask us to correct or delete it.'],
['Safety','Everything online travels over an encrypted connection. Backups are locked even from us. Votes, Jam\'iya ticks and waiting Apple Pay taps are not locked that way, so we could see them. We only look if we need to fix a problem or the law requires it. No system is perfect, so keep your backup code and private links to yourself. If a breach puts you at risk, we will tell you in the app.'],
['Children','Khabbi is not for anyone under 13. If you are 13 to 17, use it only with a parent or guardian\'s permission. If you think a child under 13 has used Khabbi, contact us and we will delete what we can.'],
['Changes','If we change something important, we will tell you in the app before it applies to you.'],
['Contact','@@']]],
ar:['سياسة الخصوصية','آخر تحديث 23 ديسمبر 2026',[
['باختصار','ميزانيتك وصرفك وكشوفاتك تبقى على هاتفك. خبّي لا يحتفظ بأموالك ولا يطلب كلمة سر البنك أبدًا. لا نبيع بياناتك ولا نعرض إعلانات. بعض الميزات ترسل بيانات بسيطة أونلاين، وفقط إذا استخدمتها.'],
['من نحن','خبّي تطبيق في مرحلة مبكرة يديره مطوّر مستقل في دبي، الإمارات العربية المتحدة. كلمة "نحن" تعني هذا المطوّر.'],
['ما يبقى على هاتفك','اسمك الأول ودخلك وفواتيرك وصرفك والكشوفات التي تضيفها وأهدافك وقائمة رغباتك ومحادثاتك مع سنام. تُقرأ الكشوفات على هاتفك. إذا حذفت أيقونة التطبيق أو مسحت المتصفح تضيع هذه البيانات، إلا إذا فعّلت النسخ الاحتياطي.'],
['ما يُرسل أونلاين ومتى',[
'<b>النسخة الاحتياطية، إذا فعّلتها.</b> تُقفل بياناتك على هاتفك قبل رفعها، ولا يفتحها إلا رمزك. لا يصلنا الرمز أبدًا، لذلك لا نستطيع قراءة نسختك.',
'<b>تصويت الأصدقاء، إذا طلبته.</b> الاسم الذي يكتبه كل مصوّت واختياره وسببه، والصورة إذا أضفتها. اسم الشيء وسعره موجودان داخل الرابط الذي ترسله.',
'<b>الجمعية، إذا دعوت أشخاصًا.</b> من دفع في كل دور. الأسماء والمبالغ موجودة داخل رابط الدعوة. أي شخص لديه الرابط يستطيع فتحه، فشاركه مع مجموعتك فقط.',
'<b>تسجيل Apple Pay، إذا سمحت به.</b> اسم المحل ومبلغ كل دفعة. لا يُرسل رقم بطاقتك أو رصيدك أبدًا.']],
['ما يصل إلى أي موقع','ترى شركات الاستضافة عنوان IP ونوع المتصفح عند اتصال هاتفك، مثل أي موقع. ويُحمّل خط التطبيق من Google التي ترى عنوان IP أيضًا. لا نستخدم أدوات إعلانات أو تتبع.'],
['لماذا نستخدمها','فقط لتشغيل الميزة التي اخترتها. نعتمد على موافقتك، ويمكنك سحبها بإيقاف الميزة أو حذف بياناتك.'],
['من يساعدنا في تشغيل خبّي','تستضيف GitHub الموقع، وتخزّن Supabase البيانات الأونلاين في أيرلندا، أي أن البيانات التي تُرسل أونلاين تخرج من الإمارات. إذا استخدمت نسخة خبّي داخل Claude تُحفظ بياناتك في Claude وتتولى Anthropic ردود الذكاء الاصطناعي. وإذا فُعّلت ردود الذكاء الاصطناعي في هذا الموقع، ستخبرك المحادثة قبل أن ترسل رسالة.'],
['مدة الاحتفاظ',[
'النسخ الاحتياطية: حتى تحذفها، أو 12 شهرًا بعد آخر حفظ.',
'دفعات Apple Pay: تُحذف بعد وصولها لهاتفك، أو بعد 60 يومًا تقريبًا.',
'التصويتات: 60 يومًا تقريبًا. صور التصويت: 30 يومًا تقريبًا.',
'علامات الدفع في الجمعية: 12 شهرًا تقريبًا بعد آخر تغيير.']],
['خياراتك','من "أنا" يمكنك تعديل خطتك أو تنزيل بياناتك أو إيقاف النسخ الاحتياطي أو حذف كل شيء. الحذف يزيل بياناتك من هذا الهاتف ونسختك الأونلاين ودفعات Apple Pay المنتظرة. التصويتات وعلامات الجمعية التي شاركتها مع أصدقائك تبقى حتى تنتهي مدتها. ويمكنك أيضًا أن تسألنا عمّا لدينا أو تطلب تصحيحه أو حذفه.'],
['الأمان','كل ما يُرسل أونلاين يمر عبر اتصال مشفّر. النسخ الاحتياطية مقفلة حتى عنّا. أما التصويتات وعلامات الجمعية ودفعات Apple Pay المنتظرة فليست مقفلة بهذه الطريقة، أي يمكننا رؤيتها، ولا نطّلع عليها إلا لإصلاح مشكلة أو إذا طلب القانون ذلك. لا يوجد نظام كامل، فاحتفظ برمزك وروابطك الخاصة لنفسك. وإذا حدث اختراق يعرّضك للخطر فسنخبرك داخل التطبيق.'],
['الأطفال','خبّي ليس لمن هم دون 13 سنة. إذا كان عمرك بين 13 و17 فاستخدمه فقط بإذن أحد الوالدين أو ولي الأمر. إذا كنت تعتقد أن طفلًا دون 13 استخدم خبّي فتواصل معنا وسنحذف ما نستطيع.'],
['التغييرات','إذا غيّرنا شيئًا مهمًا فسنخبرك داخل التطبيق قبل أن يسري عليك.'],
['التواصل','@@']]]},
terms:{en:['Terms of use','Updated 23 December 2026',[
['The short version','Khabbi helps you think before you spend. It is an early version, it can be wrong, and your money decisions are yours. By using Khabbi you agree to these terms.'],
['Who can use it','You must be 13 or older. If you are under 18, you need a parent or guardian\'s permission.'],
['What Khabbi is not','Khabbi is not a bank, wallet, broker or licensed financial adviser. It doesn\'t hold, move or invest money. Nothing in the app, including what Sanam says, is financial, legal or tax advice.'],
['Check the numbers','Khabbi works from what you type, the statements you add and what Apple Pay reports. It can misread a statement or miss a payment. Check your bank before any decision that matters.'],
['Jam\'iya','Khabbi only keeps track of who says they paid. We are not part of your circle, we don\'t collect or guarantee payments, and we can\'t recover money if someone stops paying. Only join with people you trust.'],
['Challenges and prizes','Hump coins have no cash value. The Jet Ski Race is a demo, and no prize is on offer yet. If we run a real giveaway, we will publish its own rules first.'],
['Deals','Offers come from other companies and change often. Check the price and conditions with them before you buy.'],
['Your backup code','You are responsible for keeping your backup code. We can\'t recover it or open your backup without it.'],
['Use it fairly','Only add your own data, or data you\'re allowed to use. Don\'t upload other people\'s private photos, send harmful content, try to break into Khabbi, or overload it.'],
['Changes and interruptions','This is an early version. Features can change, stop working or be removed. We will try to warn you in the app before shutting Khabbi down, so you can download your data.'],
['Responsibility','We provide Khabbi as it is. As far as the law allows, we are not responsible for losses that come from relying on it, from lost data, or from arrangements between you and other people. Nothing here removes rights the law gives you.'],
['Ending','You can stop any time and delete your data in Me. We may block use that breaks these terms.'],
['Law','These terms follow the laws of the United Arab Emirates as applied in the Emirate of Dubai.'],
['Contact','@@']]],
ar:['شروط الاستخدام','آخر تحديث 23 ديسمبر 2026',[
['باختصار','خبّي يساعدك تفكر قبل أن تصرف. هذه نسخة مبكرة وقد تخطئ، وقراراتك المالية لك وحدك. باستخدامك خبّي فأنت توافق على هذه الشروط.'],
['من يستطيع استخدامه','يجب أن يكون عمرك 13 سنة أو أكثر. إذا كنت دون 18 فتحتاج إلى إذن أحد الوالدين أو ولي الأمر.'],
['ما ليس خبّي','خبّي ليس بنكًا أو محفظة أو وسيطًا أو مستشارًا ماليًا مرخصًا. لا يحتفظ بالأموال ولا ينقلها ولا يستثمرها. لا شيء في التطبيق، بما فيه كلام سنام، يُعد نصيحة مالية أو قانونية أو ضريبية.'],
['تأكد من الأرقام','يعتمد خبّي على ما تكتبه والكشوفات التي تضيفها وما يرسله Apple Pay. قد يخطئ في قراءة كشف أو تفوته دفعة. راجع بنكك قبل أي قرار مهم.'],
['الجمعية','خبّي يتابع فقط من يقول إنه دفع. لسنا طرفًا في جمعيتك، ولا نجمع المدفوعات أو نضمنها، ولا نستطيع استرجاع المال إذا توقف أحد عن الدفع. ادخلها فقط مع من تثق بهم.'],
['التحديات والجوائز','عملات السنام ليس لها قيمة نقدية. سباق الجت سكي تجريبي ولا توجد جائزة متاحة حاليًا. وإذا أطلقنا سحبًا حقيقيًا فسننشر قواعده الخاصة أولًا.'],
['العروض','العروض من شركات أخرى وتتغير كثيرًا. تأكد من السعر والشروط معهم قبل الشراء.'],
['رمز النسخة الاحتياطية','أنت مسؤول عن حفظ رمزك. لا نستطيع استرجاعه ولا فتح نسختك بدونه.'],
['استخدمه بإنصاف','أضف بياناتك فقط أو بيانات يحق لك استخدامها. لا ترفع صورًا خاصة بغيرك، ولا ترسل محتوى ضارًا، ولا تحاول اختراق خبّي أو إرهاقه.'],
['التغييرات والانقطاع','هذه نسخة مبكرة، وقد تتغير الميزات أو تتوقف أو تُزال. سنحاول تنبيهك داخل التطبيق قبل إيقاف خبّي حتى تنزّل بياناتك.'],
['المسؤولية','نقدّم خبّي كما هو. وبقدر ما يسمح القانون، لسنا مسؤولين عن خسائر ناتجة عن الاعتماد عليه أو ضياع البيانات أو الاتفاقات بينك وبين الآخرين. لا شيء هنا يلغي حقوقك التي يمنحها القانون.'],
['الإنهاء','يمكنك التوقف في أي وقت وحذف بياناتك من "أنا". وقد نوقف أي استخدام يخالف هذه الشروط.'],
['القانون','تخضع هذه الشروط لقوانين دولة الإمارات العربية المتحدة المطبقة في إمارة دبي.'],
['التواصل','@@']]]}};
function contact(){return K.CONTACT?(K.db.lang==='ar'?'راسلنا على ':'Email us at ')+'<a href="mailto:'+esc(K.CONTACT)+'">'+esc(K.CONTACT)+'</a>.':(K.db.lang==='ar'?'هذه نسخة اختبار، فتواصل مع الشخص الذي أرسل لك خبّي. سنضيف بريدًا للتواصل هنا قبل الإطلاق العام.':'This is a test version, so contact the person who sent you Khabbi. We will add a contact email here before the public launch.')}
K.V.legal=function(){var k=ui.legal==='terms'?'terms':'privacy',d=DOC[k][K.db.lang==='ar'?'ar':'en'],o=k==='terms'?'privacy':'terms';
 return '<div class="pad" style="padding-bottom:40px"><div class="top">'+K.backBtn('legal-close')+'<button class="chip" data-a="lang">'+(K.db.lang==='ar'?'English':'العربية')+'</button></div><h1 style="font-size:28px;margin-top:18px">'+d[0]+'</h1><p class="mut" style="font-size:13px;margin-top:4px">'+d[1]+'</p>'+
 d[2].map(function(s,i){var b=s[1]==='@@'?contact():s[1],p='class="tx2" style="font-size:15px;line-height:1.6;margin-top:6px"';return '<div'+(i===0?' class="card" style="margin-top:16px"':' style="margin-top:22px"')+'><h2 style="font-size:17px">'+s[0]+'</h2>'+(Array.isArray(b)?'<ul style="margin:6px 0 0;padding-inline-start:20px">'+b.map(function(x){return '<li '+p+'>'+x+'</li>'}).join('')+'</ul>':'<p '+p+'>'+b+'</p>')+'</div>'}).join('')+
 '<button class="btn2" style="margin-top:26px" data-a="legal" data-v="'+o+'">'+t(o==='terms'?'Terms of use':'Privacy policy')+'</button></div>'};
K.A.legal=function(el){ui.legal=el.dataset.v;K.render();window.scrollTo(0,0)};
K.A['legal-close']=function(){ui.legal=null;K.render()};
var lk=function(v,l){return '<button class="link" style="font-size:inherit;padding:0;display:inline;min-height:0" data-a="legal" data-v="'+v+'">'+t(l)+'</button>'};
K.agreeLine=function(){return '<p class="demo">'+t('By continuing, you confirm you\'re 13 or older (with a parent\'s permission if you\'re under 18) and agree to the')+' '+lk('terms','Terms of use')+'. '+t('Read the')+' '+lk('privacy','Privacy policy')+'.</p>'};
K.legalLinks=function(){return '<p class="demo" style="margin-top:14px">'+lk('privacy','Privacy policy')+' · '+lk('terms','Terms of use')+'</p>'};
function hash(){var m=/^#(privacy|terms)$/.exec(location.hash||'');if(!m)return false;ui.legal=m[1];try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}return true}
hash();window.addEventListener('hashchange',function(){if(hash())K.render()});
})(K);
