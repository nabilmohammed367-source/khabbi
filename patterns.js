/* Pattern learning: forecast, danger days, unusual spends, late-night spending, category limits, month vs month */
(function(K){
"use strict";
var esc=K.esc,fmt=K.fmt,fmt0=K.fmt0,sum=K.sum,t=K.t,ic=K.ic,I=K.I,ui=K.ui,DAY=K.DAY;
var WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function spends(a,days){var cut=Date.now()-(days||90)*DAY;return(a.entries||[]).filter(function(e){return e.type==='spend'&&e.ts>=cut})}
function median(xs){if(!xs.length)return 0;var s=xs.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}

/* forecast to payday */
function forecast(a,c,an){
 var el=Math.max(1,Math.round((c.p.today-c.s0)/DAY)+1),pace=c.spent/el,src='cycle';
 if(el<3||pace<=0){if(an&&an.hasData&&an.avgDay>0){pace=an.avgDay;src='history'}else return null}
 var end=c.free-pace*c.p.left,out=null;
 if(end<0&&pace>0){var d=Math.floor(Math.max(0,c.free)/pace);out=new Date(+c.p.today+d*DAY)}
 return{pace:pace,end:end,runOut:out,early:out?Math.round((c.p.next-out)/DAY):0,src:src};
}
K.forecast=forecast;

/* unusual spend for one new entry */
K.unusual=function(a,e){
 if(!e||e.type!=='spend')return null;var k=K.catKey(e.cat);
 var same=spends(a,90).filter(function(x){return x.id!==e.id&&K.catKey(x.cat)===k}).map(function(x){return x.amount});
 if(same.length<4)return null;var md=median(same);
 if(md>0&&e.amount>=Math.max(30,md*3))return t('Heads up: that\'s')+' '+Math.round(e.amount/md)+'× '+t('your usual')+' '+t(K.cat(k).n)+' '+t('spend')+' (AED '+fmt0(md)+').';
 return null;
};

/* late-night spending (only entries with a known time) */
function lateNight(a){var l=spends(a,45).filter(function(e){if(!e.time)return false;var h=new Date(e.ts).getHours();return h>=22||h<4});return{n:l.length,total:sum(l.map(function(e){return e.amount})),del:l.filter(function(e){return K.catKey(e.cat)==='delivery'||K.catKey(e.cat)==='eat'}).length}}

/* month vs previous month by category */
function monthChange(a){
 var sp=(a.entries||[]).filter(function(e){return e.type==='spend'});if(!sp.length)return[];var to=Math.max.apply(null,sp.map(function(e){return e.ts})),m1=to-30*DAY,m0=to-60*DAY;
 var cur={},prev={};sp.forEach(function(e){var k=K.catKey(e.cat);if(e.ts>m1)cur[k]=(cur[k]||0)+e.amount;else if(e.ts>m0)prev[k]=(prev[k]||0)+e.amount});
 if(!Object.keys(prev).length)return[];
 return Object.keys(cur).filter(function(k){return prev[k]>=20&&cur[k]>=20}).map(function(k){return{k:k,cur:cur[k],prev:prev[k],pct:Math.round((cur[k]-prev[k])/prev[k]*100)}}).filter(function(x){return Math.abs(x.pct)>=15}).sort(function(x,y){return Math.abs(y.pct)-Math.abs(x.pct)}).slice(0,4);
}

/* category limits */
function suggestLimits(an){var out={};if(!an.hasData)return out;var m=an.w.months;Object.keys(an.byCat).forEach(function(k){if(['bills','subs','bnpl','cash','income','jamiya','fees'].indexOf(k)>-1)return;var mo=an.byCat[k]/m;if(mo<30)return;out[k]=Math.max(10,Math.round(mo*0.9/10)*10)});return out}
function cycleSpend(a,c){var o={};(a.entries||[]).forEach(function(e){if(e.type==='spend'&&e.ts>=+c.s0&&(e.src!=='stmt'||e.ts>=(a.planAt||0))){var k=K.catKey(e.cat);o[k]=(o[k]||0)+e.amount}});return o}

/* alerts on Home */
K.patternAlerts=function(a,c){
 var out=[],an=K.analyze(a);
 var f=forecast(a,c,an);if(f&&f.runOut&&f.early>=2)out.push({i:I.alert,col:'#FF6B6B',txt:t('At your pace you\'ll run out around')+' '+K.dshort(f.runOut)+', '+f.early+' '+t('days before payday.'),a:'seg-to',v:'insights'});
 if(an.hasData&&an.wavg){var tm=new Date(+c.p.today+DAY).getDay(),avg=an.avgDay;if(avg>0&&an.wavg[tm]>=avg*1.6&&an.wavg[tm]>=20)out.push({i:I.cal,col:'#FFC83D',txt:t('Tomorrow is')+' '+t(WD[tm])+'. '+t('You usually spend')+' AED '+fmt0(an.wavg[tm])+' '+t('that day')+' ('+(Math.round(an.wavg[tm]/avg*10)/10)+'× '+t('normal')+'). '+t('Plan for it.'),a:'seg-to',v:'insights'})}
 var lim=a.catLimits||{},cs=cycleSpend(a,c);Object.keys(lim).forEach(function(k){var u=(cs[k]||0)/lim[k];if(u>=1)out.push({i:I.alert,col:'#FF6B6B',txt:t('You\'ve gone over your')+' '+t(K.cat(k).n)+' '+t('limit')+' (AED '+fmt0(cs[k])+' / '+fmt0(lim[k])+').',a:'seg-to',v:'insights'});else if(u>=0.8)out.push({i:I.alert,col:'#FFC83D',txt:t('You\'ve used')+' '+Math.round(u*100)+'% '+t('of your')+' '+t(K.cat(k).n)+' '+t('limit')+'.',a:'seg-to',v:'insights'})});
 return out;
};

/* Insights section */
K.patternInsights=function(a,c,an){
 var f=forecast(a,c,an),ln=lateNight(a),mc=monthChange(a),lim=a.catLimits||{},sug=suggestLimits(an),cs=cycleSpend(a,c),h='';
 if(f){var good=f.end>=0;h+='<div class="card" style="margin-top:16px;border-color:'+(good?'#1E4A35':'#5A2A2C')+'"><p class="mut" style="font-size:12px">'+t('Payday forecast')+'</p>'+
  (good?'<p class="num" style="font-size:24px;color:#3DDC97;margin-top:2px">+AED '+fmt0(f.end)+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:4px">'+t('At your pace (about')+' AED '+fmt0(f.pace)+' '+t('a day')+') '+t('you\'ll reach payday with this left over.')+'</p>':
  '<p class="num" style="font-size:24px;color:#FF6B6B;margin-top:2px">'+t('Runs out')+' '+K.dshort(f.runOut)+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:4px">'+t('At about')+' AED '+fmt0(f.pace)+' '+t('a day, your free money runs out')+' '+f.early+' '+t('days before payday. Spending')+' AED '+fmt0(Math.max(0,c.free)/c.p.left)+' '+t('a day gets you there.')+'</p>')+
  '<p class="mut" style="font-size:11px;margin-top:6px">'+(f.src==='history'?t('Based on your statement history.'):t('Based on this pay cycle so far.'))+'</p></div>'}
 if(an.hasData&&an.wavg){var mx=Math.max.apply(null,an.wavg)||1;h+='<h2 style="font-size:18px;margin-top:20px">'+t('Your week, by day')+'</h2><div class="card" style="margin-top:10px"><div style="display:flex;align-items:flex-end;gap:8px;height:90px">'+an.wavg.map(function(v,i){var hi=v>=an.avgDay*1.4;return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div title="AED '+fmt0(v)+'" style="width:100%;height:'+Math.max(4,Math.round(v/mx*70))+'px;border-radius:5px;background:'+(hi?'#FFC83D':'#2A313A')+'"></div><span style="font-size:11px;color:#8B949E">'+t(WD[i]).slice(0,3)+'</span></div>'}).join('')+'</div><p class="tx2" style="font-size:13px;margin-top:10px;line-height:1.45">'+t('Yellow days are your danger days. I\'ll warn you the day before.')+'</p></div>'}
 if(ln.n>=2)h+='<div class="card" style="margin-top:12px;display:flex;gap:12px"><span class="ico">'+ic('<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z"/>','#A5B4FC',18)+'</span><div><p style="font-weight:700">'+t('Late-night spending')+'</p><p class="tx2" style="font-size:13px;line-height:1.45;margin-top:4px">AED '+fmt0(ln.total)+' '+t('after 10pm in')+' '+ln.n+' '+t('payments')+(ln.del?', '+ln.del+' '+t('of them food or delivery'):'')+'. '+t('Late-night buys are the easiest to skip. Try setting a "kitchen closes at 10" rule.')+'</p></div></div>';
 if(mc.length)h+='<h2 style="font-size:18px;margin-top:20px">'+t('Compared with the month before')+'</h2><div class="card" style="margin-top:10px;padding:4px 16px">'+mc.map(function(x){var cc=K.cat(x.k),up=x.pct>0;return '<div class="row"><span class="ico">'+ic(cc.i,cc.c,18)+'</span><p class="grow" style="font-weight:600;font-size:14px">'+t(cc.n)+'</p><span class="pill '+(up?'down':'up')+'">'+(up?'+':'')+x.pct+'%</span></div>'}).join('')+'</div>';
 var lk=Object.keys(lim);
 if(lk.length){h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><h2 style="font-size:18px">'+t('Your limits this cycle')+'</h2><button class="link" data-a="limits-clear">'+t('Reset')+'</button></div><div class="card" style="margin-top:10px">'+lk.map(function(k){var u=(cs[k]||0)/lim[k],cc=K.cat(k);return '<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:14px"><span style="font-weight:600">'+t(cc.n)+'</span><span class="num">'+fmt0(cs[k]||0)+' / '+fmt0(lim[k])+'</span></div><div style="margin-top:6px">'+K.bar(Math.min(1,u),u>=1?'#FF6B6B':u>=.8?'#FFC83D':cc.c)+'</div></div>'}).join('')+'</div>'}
 else if(Object.keys(sug).length){h+='<h2 style="font-size:18px;margin-top:20px">'+t('Suggested limits')+'</h2><div class="card" style="margin-top:10px"><p class="tx2" style="font-size:13px;line-height:1.45">'+t('Based on what you really spend, here\'s a 10% trim for each category. I\'ll warn you at 80%.')+'</p><div style="margin-top:6px">'+Object.keys(sug).map(function(k){return '<div class="row"><span class="ico">'+ic(K.cat(k).i,K.cat(k).c,18)+'</span><p class="grow" style="font-size:14px;font-weight:600">'+t(K.cat(k).n)+'</p><span class="num">AED '+fmt0(sug[k])+'</span></div>'}).join('')+'</div><button class="btn" style="margin-top:12px" data-a="limits-use">'+t('Use these limits')+'</button></div>'}
 return h;
};
K.A['limits-use']=function(){var a=K.acct();a.catLimits=suggestLimits(K.analyze(a));K.save();K.toast(t('Limits set. I\'ll warn you at 80%.'));K.render()};
K.A['limits-clear']=function(){var a=K.acct();a.catLimits={};K.save();K.render()};
})(K);
