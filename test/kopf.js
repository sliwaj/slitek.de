/* Hauptmenue: Handy-Knopf, Ausklapplisten schliessen (Klick daneben, Escape) */
(function(){
 var n=document.getElementById('kn'),b=document.querySelector('.kb');if(!n)return;
 function zu(x){n.querySelectorAll('details[open]').forEach(function(d){if(d!==x)d.open=false})}
 b.addEventListener('click',function(){var a=n.classList.toggle('auf');b.setAttribute('aria-expanded',a)});
 n.querySelectorAll('details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)zu(d)})});
 document.addEventListener('click',function(e){if(!n.contains(e.target)&&!b.contains(e.target)){zu();n.classList.remove('auf');b.setAttribute('aria-expanded',false)}
  else if(e.target.closest('.kn a')){zu();n.classList.remove('auf');b.setAttribute('aria-expanded',false)}});
 document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var d=n.querySelector('details[open]');
  if(d){d.open=false;d.querySelector('summary').focus()}else if(n.classList.contains('auf')){n.classList.remove('auf');b.setAttribute('aria-expanded',false);b.focus()}});
})();
