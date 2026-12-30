/* Ein Netz 2-3-1 lernt die Wechselschaltung. Startwerte, Lernrate und Reihenfolge wie im Processing-Programm
   (themen\neuronales-netz\NeuronalesNetz), damit dieselben Zahlen herauskommen: gelernt nach 526 Durchgaengen.
   Zahlen p[0..12]: je Neuron Gewicht S1, Gewicht S2, Offset; dann drei Gewichte zur Lampe; dann Offset der Lampe. */
{
const $=i=>document.getElementById(i),de=(v,n=2)=>v.toFixed(n).replace('.',',').replace('-','−');
const X=[[0,0],[0,1],[1,0],[1,1]],Y=[0,1,1,0],LR=1.5,MAX=20000,MAXG=5000,SCHNELL=[8,60,1200];
const STANDARD=[.16,-.59,-.29,.28,.89,-.42,-.92,-.10,.75,.93,.61,-.16,.74];
const sig=z=>1/(1+Math.exp(-z)),rund=v=>Math.round(v*1e5)/1e5;
const vor=(p,a,b)=>{const h=[0,1,2].map(j=>sig(p[3*j]*a+p[3*j+1]*b+p[3*j+2])),z=p[9]*h[0]+p[10]*h[1]+p[11]*h[2]+p[12];return {h,z,o:sig(z)}};
/* ein Durchgang: jedes der vier Beispiele einmal, nach jedem wird sofort korrigiert */
function lerne(p){
 p=p.slice();
 for(let i=0;i<4;i++){const {h,o}=vor(p,...X[i]),d=(o-Y[i])*o*(1-o);
  for(let j=0;j<3;j++){const dh=d*p[9+j]*h[j]*(1-h[j]);p[9+j]-=LR*d*h[j];p[3*j]-=LR*dh*X[i][0];p[3*j+1]-=LR*dh*X[i][1];p[3*j+2]-=LR*dh}
  p[12]-=LR*d}
 return p}
const fehler=p=>X.reduce((s,x,i)=>s+rund((vor(p,...x).o-Y[i])**2/2),0);
const sitzt=p=>X.filter((x,i)=>Math.abs(vor(p,...x).o-Y[i])<.1).length;
let band,kurve,k,gelernt,art,laeuft=false,rest=0,zuletzt=0,s=[0,1],wahl=3,lp=null;
function start(neu,a){band=[neu];kurve=[fehler(neu)];k=0;gelernt=0;art=a;laeuft=false;rest=0;zeig()}
const grenze=()=>art=='gleich'?MAXG:MAX;
function weiter(){
 if(k<band.length-1){k++;return}
 band.push(lerne(band[k]));k++;kurve.push(fehler(band[k]));
 if(!gelernt&&sitzt(band[k])==4)gelernt=k}
const amEnde=()=>(gelernt&&k>=gelernt)||k>=grenze();

/* Zeichnung */
const PX=[[62,120],[62,280]],PH=[[240,66],[240,200],[240,334]],PO=[412,200];
let svg='';const L=[];
for(let j=0;j<3;j++){for(let i=0;i<2;i++)L.push([PX[i],PH[j],3*j+i,j]);L.push([PH[j],PO,9+j,3])}
svg+=L.map((l,n)=>`<line data-l="${n}" x1="${l[0][0]}" y1="${l[0][1]}" x2="${l[1][0]}" y2="${l[1][1]}"/>`).join('');
svg+=PX.map((q,i)=>`<g class="tip" data-s="${i}" role="switch" tabindex="0" aria-label="Schalter ${i+1}"><rect class="rand" x="${q[0]-40}" y="${q[1]-25}" width="80" height="50" rx="25" fill="#2a1f1b"/><circle data-k="${i}" cy="${q[1]}" r="18"/><text class="kl1" x="${q[0]}" y="${q[1]+48}">Schalter ${i+1}</text></g>`).join('');
svg+=PH.map((q,j)=>`<g class="tip" data-n="${j}" role="button" tabindex="0" aria-label="Rechnung von Neuron ${j+1} zeigen"><circle class="rand" cx="${q[0]}" cy="${q[1]}" r="33" fill="#2a1f1b"/><text x="${q[0]}" y="${q[1]+6}" data-v="${j}"></text><text class="kl1" x="${q[0]}" y="${q[1]+53}">Neuron ${j+1}</text></g>`).join('');
svg+=`<g class="tip" data-n="3" role="button" tabindex="0" aria-label="Rechnung der Lampe zeigen"><circle cx="${PO[0]}" cy="${PO[1]}" r="42" fill="#2a1f1b"/><circle id="nGl" class="rand" cx="${PO[0]}" cy="${PO[1]}" r="42" fill="#ef9f27"/><text class="gluehl" x="${PO[0]}" y="${PO[1]+6}" data-v="3"></text><text class="kl1" x="${PO[0]}" y="${PO[1]+66}">Lampe</text></g><g id="nGw"></g>`;
$('nNet').innerHTML=svg;
const li=[...$('nNet').querySelectorAll('[data-l]')],vt=[...$('nNet').querySelectorAll('[data-v]')],tip=[...$('nNet').querySelectorAll('.tip')];
$('nFall').innerHTML=X.map((x,i)=>`<button type="button" class="fall" data-i="${i}"><span>${x.map(v=>v?'ein':'aus').join(', ')}</span><span>soll ${Y[i]}</span><i></i><em></em></button>`).join('');
const fa=[...$('nFall').children],cv=$('nEb').getContext('2d'),bild=cv.createImageData(48,48);

function zahl(v,erst){return `<span class="${v<0?'m':'p'}">${erst?de(v):(v<0?'− ':'+ ')+de(Math.abs(v))}</span>`}
function rechnung(p,r){
 const ein=wahl<3?[[p[3*wahl],s[0],'S1'],[p[3*wahl+1],s[1],'S2']]:[0,1,2].map(j=>[p[9+j],r.h[j],'N'+(j+1)]),off=wahl<3?p[3*wahl+2]:p[12];
 const z=ein.reduce((a,e)=>a+e[0]*e[1],off);
 return `<b>${wahl<3?'Neuron '+(wahl+1):'Lampe'}</b><br>${ein.map((e,i)=>zahl(e[0],!i)+' · '+(wahl<3?e[1]:de(e[1]))).join(' ')} ${zahl(off)} = ${de(z)}<br>s-Kurve: ${de(z)} → ${de(sig(z))}`}
function text(p){
 const n=sitzt(p),w=['Keine','Eine','Zwei','Drei','Alle vier'][n];
 if(gelernt&&k==gelernt)return `Gelernt nach ${gelernt} Durchgängen. Alle vier Stellungen stimmen auf 0,1 genau.`;
 if(k>=grenze())return art=='gleich'?`${k} Durchgänge, und das Netz kann es immer noch nicht. Alle drei Neuronen haben gleich angefangen, bekommen immer dieselbe Korrektur und bleiben deshalb gleich. Erst verschiedene Startwerte machen aus ihnen drei Fachleute.`
  :`${k} Durchgänge ohne Erfolg. Dieses Netz steckt fest. Versuchen Sie es mit neuen Startwerten.`;
 if(!k)return art=='standard'?'Durchgang 0. Das Netz weiß noch nichts und lässt die Lampe in jeder Stellung ungefähr gleich hell. Drücken Sie auf „Lernen“.'
  :art=='gleich'?'Durchgang 0. Jetzt beginnen alle drei Neuronen mit denselben Zahlen. Was passiert beim Lernen?':'Durchgang 0 mit neu gewürfelten Zahlen. Das Netz weiß noch nichts.';
 return `Durchgang ${k}. ${w} ${n<2?'Stellung stimmt':'Stellungen stimmen'}${n<4?' schon':''}.`.replace('Keine Stellung stimmt schon','Noch stimmt keine Stellung')}
function zeig(){
 const p=band[k],r=vor(p,...s);
 L.forEach((l,n)=>{const v=p[l[2]],e=li[n],an=l[3]==wahl;e.setAttribute('stroke',v<0?'#f0997b':'#5dcaa5');e.setAttribute('stroke-width',Math.min(11,1+Math.abs(v)*1.35).toFixed(1));e.setAttribute('opacity',an?1:.38)});
 $('nGw').innerHTML=L.filter(l=>l[3]==wahl).map(l=>{const t=wahl<3?.5:.42,x=l[0][0]+(l[1][0]-l[0][0])*t,y=l[0][1]+(l[1][1]-l[0][1])*t;return `<text class="gw" x="${x}" y="${y+5}" style="fill:${p[l[2]]<0?'#f0997b':'#5dcaa5'}">${de(p[l[2]])}</text>`}).join('');
 r.h.forEach((v,j)=>vt[j].textContent=de(v));vt[3].textContent=de(r.o);$('nGl').setAttribute('fill-opacity',r.o.toFixed(3));
 tip.forEach(g=>{if(g.dataset.n)g.classList.toggle('wahl',+g.dataset.n==wahl);else{const i=+g.dataset.s;g.setAttribute('aria-checked',!!s[i]);const c=g.querySelector('circle');c.setAttribute('cx',PX[i][0]+(s[i]?15:-15));c.setAttribute('fill',s[i]?'#ef9f27':'#8a6a5f')}});
 fa.forEach((b,i)=>{const o=vor(p,...X[i]).o,d=Math.abs(o-Y[i]),e=b.querySelector('em');b.setAttribute('aria-pressed',X[i][0]==s[0]&&X[i][1]==s[1]);b.querySelector('i').style.setProperty('--w',(o*100).toFixed(1)+'%');
  e.textContent=de(o)+(d<.1?' ✓':'');e.className=d<.1?'ok':d>=.5?'nein':''});
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){const o=vor(p,x/47*1.3-.15,(47-y)/47*1.3-.15).o,q=4*(y*48+x);bild.data[q]=36+(239-36)*o;bild.data[q+1]=26+(159-26)*o;bild.data[q+2]=22+(39-22)*o;bild.data[q+3]=255}
 cv.putImageData(bild,0,0);
 $('nF').innerHTML=rechnung(p,r);$('nT').textContent=text(p);
 const n=band.length-1,br=Math.max(600,n),st=Math.max(1,Math.floor(n/400)),y=v=>88-v/Math.max(.62,kurve[0])*80;let d='';
 for(let i=0;i<=n;i+=st)d+=`${d?'L':'M'}${(i/br*1000).toFixed(1)} ${y(kurve[i]).toFixed(1)}`;
 $('nK').innerHTML=`<path d="${d}" fill="none" stroke="#f0a184" stroke-width="2.5" vector-effect="non-scaling-stroke"/><path d="M${k/br*1000} 0V92" stroke="#f1e8e4" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
 const z=$('nZ');z.max=br;z.value=k;z.setAttribute('aria-valuetext','Durchgang '+k);
 $('nE').textContent='Fehler gesamt: '+de(kurve[k],3);$('nD').textContent='Durchgang '+k;
 $('nL').textContent=laeuft?'Anhalten':gelernt&&k>=gelernt||k>=grenze()?'Noch einmal':k?'Weiterlernen':'Lernen';
 if(lp)lp()}
function bildlauf(t){
 if(!laeuft)return;
 rest+=Math.min(.1,(t-zuletzt)/1000)*SCHNELL[$('nV').value];zuletzt=t;
 while(rest>=1&&!amEnde()){weiter();rest--}
 if(amEnde())laeuft=false;else requestAnimationFrame(bildlauf);
 zeig()}
$('nL').onclick=()=>{if(laeuft)laeuft=false;else{if(amEnde())k=0;laeuft=true;rest=0;zuletzt=performance.now();requestAnimationFrame(bildlauf)}zeig()};
$('n1').onclick=()=>{laeuft=false;if(!amEnde())weiter();zeig()};
$('nS').onchange=()=>{const a=$('nS').value;start(a=='standard'?STANDARD.slice():a=='gleich'?STANDARD.map(()=>.5):STANDARD.map(()=>Math.round((Math.random()*2-1)*100)/100),a)};
$('nN').onclick=()=>{$('nS').value='zufall';$('nS').onchange()};
$('nZ').oninput=e=>{laeuft=false;k=Math.min(+e.target.value,band.length-1);zeig()};
fa.forEach((b,i)=>b.onclick=()=>{s=X[i].slice();zeig()});
const schalte=i=>{s[i]^=1;zeig()};
tip.forEach(g=>{const tu=()=>{if(g.dataset.n)wahl=+g.dataset.n;else s[+g.dataset.s]^=1;zeig()};g.addEventListener('click',tu);g.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();tu()}})});
/* dieselbe Wechselschaltung als Kontaktplan, haengt an denselben Schaltern */
const kp=kontaktplan($('nP'),{c:'Q0.0',s:[{p:[['I0.0','!I0.1'],['!I0.0','I0.1']]}]},{wert:q=>s[+q.slice(-1)],name:q=>({'I0.0':'Schalter 1|ein','I0.1':'Schalter 2|ein','Q0.0':'Lampe|an'})[q],adr:q=>'%'+q,breite:102,tipp:q=>schalte(+q.slice(-1))});
lp=()=>{const an=kp.strom();$('nPT').textContent=an?'Genau ein Schalter ist ein: Die Lampe brennt.':'Beide Schalter stehen gleich: Die Lampe ist aus.'};
start(STANDARD.slice(),'standard');
}
