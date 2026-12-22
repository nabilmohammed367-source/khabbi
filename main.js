/* Event wiring */
(function(K){
"use strict";
document.addEventListener('click',function(e){var el=e.target.closest('[data-a]');if(!el)return;var f=K.A[el.dataset.a];if(!f)return;if(el.tagName==='BUTTON'&&el.type!=='submit'&&!el.closest('form'))e.preventDefault();if(el.disabled)return;f(el,e)});
document.addEventListener('submit',function(e){var f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();K.ui.err='';(K.F[f.dataset.f]||function(){})(f)});
document.addEventListener('input',function(e){K.inputs.forEach(function(fn){try{fn(e.target)}catch(err){console.error(err)}})});
document.addEventListener('change',function(e){K.changes.forEach(function(fn){try{fn(e.target)}catch(err){console.error(err)}})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&K.ui.sheet){K.A['close-sheet']()}});
K.render();
})(K);
