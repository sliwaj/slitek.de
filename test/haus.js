/* Erfundenes Haus mit kleinem SPS-Programm. Ursachensuche wie im Kop: Welche Aenderung zwischen zwei Durchlaeufen hat die
   Spule umgeschaltet? Ist es ein Merker oder eine Zeit, geht die Suche dort weiter, bis zu Taster, Melder oder Uhr. */
{
const $=i=>document.getElementById(i);
const L={kueche:{q:'Q0.0',i:'I0.0',n:'Küche',in:'in der Küche'},wohnen:{q:'Q0.1',i:'I0.1',n:'Wohnzimmer',in:'im Wohnzimmer'},bad:{q:'Q0.2',i:'I0.2',n:'Bad',in:'im Bad'},
 schlafen:{q:'Q0.3',i:'I0.3',n:'Schlafzimmer',in:'im Schlafzimmer'},treppe:{q:'Q0.4',i:'I0.4',n:'Treppe',in:'auf der Treppe'},flur:{q:'Q0.5',i:'I1.0',n:'Flur',in:'im Flur'},aussen:{q:'Q0.6',i:'I1.1',n:'Haustür',in:'vor der Haustür'}};
/* n = Name im Plan, 1/0 = Text, wenn der Operand kommt bzw. geht, h = Text, wenn er das Licht haelt */
const OP={'I0.0':{n:'Taster|Küche',1:'Taster Küche gedrückt'},'I0.1':{n:'Taster|Wohnzimmer',1:'Taster Wohnzimmer gedrückt'},'I0.2':{n:'Taster|Bad',1:'Taster Bad gedrückt'},
 'I0.3':{n:'Taster|Schlafzimmer',1:'Taster Schlafzimmer gedrückt'},'I0.4':{n:'Taster|Treppe',1:'Taster Treppe gedrückt'},'I0.5':{n:'Taster|Alles aus',1:'„Alles aus“ am Bett gedrückt'},'I0.6':{n:'Taster|Alles ein',1:'„Alles ein“ am Bett gedrückt'},
 'I1.0':{n:'Bewegung|Flur',1:'Bewegung im Flur'},'I1.1':{n:'Bewegung|Haustür',1:'Bewegung vor der Haustür'},'I1.2':{n:'Draußen|dunkel',1:'Es wurde dunkel'},'I1.3':{n:'Urlaub|eingestellt',1:'Urlaub eingeschaltet',0:'Urlaub ausgeschaltet'},
 'M0.0':{n:'Impuls|Küche',1:'Impuls Küche'},'M0.1':{n:'Impuls|Wohnzimmer',1:'Impuls Wohnzimmer'},'M0.2':{n:'Impuls|Bad',1:'Impuls Bad'},'M0.3':{n:'Impuls|Schlafzimmer',1:'Impuls Schlafzimmer'},
 'M0.5':{n:'Impuls|Alles aus',1:'Impuls „Alles aus“'},'M0.6':{n:'Impuls|Alles ein',1:'Impuls „Alles ein“'},'M1.1':{n:'Wohnzimmer|von Hand ein',1:'Von Hand eingeschaltet',0:'Von Hand ausgeschaltet',h:'Es ist von Hand eingeschaltet.'},
 'M1.6':{n:'Alles ein|gemerkt',1:'„Alles ein“ gemerkt',0:'„Alles ein“ gelöscht',h:'„Alles ein“ hält es fest, bis jemand „Alles aus“ drückt.'},'M5.1':{n:'Uhrzeit 19:30|bis 22:30',1:'Es ist 19:30 Uhr',0:'Es ist 22:30 Uhr'},
 'M5.0':{n:'Zeituhr|ein',1:'Zeituhr schaltet ein',0:'Zeituhr schaltet aus',h:'Die Zeituhr hält es bis 22:30 Uhr.'},
 'T1':{n:'Nachlauf Flur|2 min',1:'Nachlauf Flur gestartet',h:'Der Nachlauf des Bewegungsmelders hält es noch.'},'T2':{n:'Treppenlicht|3 min',1:'Treppenlicht gestartet',h:'Die drei Minuten beginnen von vorn.'},'T3':{n:'Nachlauf Haustür|1 min',1:'Nachlauf Haustür gestartet',h:'Der Nachlauf des Bewegungsmelders hält es noch.'},
 'Q0.0':{n:'Licht|Küche'},'Q0.1':{n:'Licht|Wohnzimmer'},'Q0.2':{n:'Licht|Bad'},'Q0.3':{n:'Licht|Schlafzimmer'},'Q0.4':{n:'Licht|Treppe'},'Q0.5':{n:'Licht|Flur'},'Q0.6':{n:'Licht|Haustür'}};
/* Stromstoss: der Impuls kehrt den eigenen Stand um; „Alles ein“ setzt, „Alles aus“ loescht */
const stoss=(imp,sp)=>[{p:[[imp,'!'+sp],['!'+imp,sp],['M0.6']]},'!M0.5'];
const NETZE=[['M0.0',['^I0.0'],'Taster Küche, Impuls bilden'],['M0.1',['^I0.1'],'Taster Wohnzimmer, Impuls bilden'],['M0.2',['^I0.2'],'Taster Bad, Impuls bilden'],['M0.3',['^I0.3'],'Taster Schlafzimmer, Impuls bilden'],
 ['M0.5',['^I0.5'],'„Alles aus“, Impuls bilden'],['M0.6',['^I0.6'],'„Alles ein“, Impuls bilden'],['M1.6',[{p:[['M0.6'],['M1.6']]},'!M0.5'],'„Alles ein“ merken'],
 ['Q0.0',stoss('M0.0','Q0.0'),'Licht Küche'],['M1.1',stoss('M0.1','M1.1'),'Wohnzimmer von Hand'],['Q0.2',stoss('M0.2','Q0.2'),'Licht Bad'],['Q0.3',stoss('M0.3','Q0.3'),'Licht Schlafzimmer'],
 ['T1',['I1.0','I1.2'],'Flur: Bewegung nur bei Dunkelheit'],['T2',['^I0.4'],'Treppenlicht auf Zeit'],['T3',['I1.1','I1.2'],'Haustür: Bewegung nur bei Dunkelheit'],['M5.0',['I1.3','M5.1'],'Zeituhr im Urlaub'],
 ['Q0.1',[{p:[['M1.1'],['M5.0']]}],'Licht Wohnzimmer'],['Q0.4',[{p:[['T2'],['M1.6']]}],'Licht Treppe'],['Q0.5',[{p:[['T1'],['M1.6']]}],'Licht Flur'],['Q0.6',[{p:[['T3'],['M1.6']]}],'Licht Haustür']]
 .map(([c,s,t],i)=>({c,s,t,nr:i+1}));
const NE=Object.fromEntries(NETZE.map(n=>[n.c,n])),DAUER={T1:120,T2:180,T3:60};
let fest=false,v={},zeit=0,seit={},log=[],wahl=null,glied=0,plan=null,abend=null,wo='',katze=0;
const uhr=(z,s)=>{z=Math.floor(z)%86400;const f=x=>String(x).padStart(2,'0');return f(Math.floor(z/3600))+':'+f(Math.floor(z/60)%60)+(s?':'+f(z%60):'')};
/* Was sieht ein Kontakt in Netzwerk n? Die eigene Spule zeigt noch den alten Stand, wie im Zyklus der SPS. */
const lese=(k,n,a,b)=>k[0]=='^'?!!b[k.slice(1)]&&!a[k.slice(1)]:!!(k==n?a[k]:b[k]);
const strom=(l,n,a,b,alt)=>l.every(e=>typeof e!='string'?e.p.some(z=>strom(z,n,a,b,alt)):(e.replace('!','')==alt?!lese(alt,n,a,b):lese(e.replace('!',''),n,a,b))!==(e[0]=='!'));
const kontakte=l=>l.flatMap(e=>typeof e=='string'?[e.replace('!','')]:e.p.flatMap(kontakte));
function durchlauf(ein){
 const a=v,b={...v,...ein};b['I1.2']=zeit%86400>=61200||zeit%86400<27000;b['M5.1']=zeit%86400>=70200&&zeit%86400<81000;
 for(const n of NETZE){let w=strom(n.s,n.c,a,b);if(DAUER[n.c]){if(w)seit[n.c]=zeit;w=w||(seit[n.c]!==undefined&&zeit-seit[n.c]<DAUER[n.c])}b[n.c]=w}
 v=b;
 /* Lampen nur dann in eine Meldung, wenn sie denselben Grund haben */
 const g={};for(const l of Object.values(L))if(!!a[l.q]!=!!b[l.q]){const weg=ursache(l.q,a,b),k=!!b[l.q]+(weg.length?weg[weg.length-1].k:'');(g[k]||(g[k]={art:b[l.q]?'an':'aus',l:[],weg,a,b})).l.push(l)}
 for(const k in g)merke(g[k]);
 }
/* Rueckwaerts: Waere die Spule auch ohne diese eine Aenderung umgeschaltet? Wenn nein, ist sie die Ursache. */
function ursache(n,a,b){
 const weg=[];
 for(;;){const s=NE[n].s,jetzt=strom(s,n,a,b),neu=k=>k[0]=='^'?lese(k,n,a,b):k!=n&&!!a[k]!=!!b[k];
  const u=kontakte(s).find(k=>neu(k)&&strom(s,n,a,b,k)!=jetzt);if(!u)return weg;
  const k=u.replace('^',''),geht=u[0]!='^'&&!b[k];
  if(DAUER[k]&&geht){weg.push({n,k:u,t:`${k=='T2'?'Drei Minuten':'Nachlauf'} abgelaufen, ${k=='T2'?'letzter Tastendruck':'letzte Bewegung'} um ${uhr(seit[k])}`});return weg}
  weg.push({n,k:u,t:OP[k][geht?0:1]});if(!NE[k])return weg;n=k}}
/* Warum bleibt es, wie es ist? Der Kontakt, der allein das Licht haelt */
function haelt(q){const u=kontakte(NE[q].s).find(k=>k!=q&&v[k]&&!strom(NE[q].s,q,v,v,k));return u?{n:q,k:u,t:OP[u].h}:{n:q,k:'',t:kontakte(NE[q].s).filter(k=>v[k]&&OP[k].h).map(k=>OP[k].h).join(' ')}}
function merke(e){e.z=zeit;log.unshift(e);log.length=Math.min(log.length,40);if(!fest){wahl=e;glied=Math.max(0,e.weg.length-1)}zeigLog()}
/* Taster oder Melder kurz betaetigen: ein Durchlauf mit, einer ohne das Signal */
function druecke(i){
 const vor=log[0],l=Object.values(L).find(x=>x.i==i);durchlauf({[i]:true});
 if(log[0]==vor){
  if(l&&v[l.q]){const h=haelt(l.q);merke({art:'bleibt',l:[l],weg:[h],a:v,b:v,text:`${OP[i][1]}, das Licht ${l.in} bleibt an.`,g:h.t})}
  else if(l){const t=l.q=='Q0.5'?'T1':'T3';merke({art:'bleibt',l:[l],weg:[{n:t,k:'I1.2',t:'Draußen ist es hell'}],a:v,b:v,text:`${OP[i][1]}, das Licht ${l.in} bleibt aus.`,g:'Draußen ist es noch hell.'})}
  else merke({art:'info',l:[],weg:[],a:v,b:v,kurz:OP[i][1],text:OP[i][1]+'.',g:i=='I0.6'?'Es war schon alles an.':Object.values(L).some(x=>v[x.q])?'Treppe, Flur und Haustür gehen von selbst aus.':'Es war schon alles aus.'})}
 durchlauf({[i]:false})}
function urlaub(){const vor=log[0],an=!v['I1.3'];durchlauf({'I1.3':an});if(log[0]==vor)merke({art:'info',l:[],weg:[],a:v,b:v,kurz:'Urlaub '+(an?'ein':'aus'),text:`Urlaub ${an?'eingeschaltet':'ausgeschaltet'}.`,g:an?'Das Licht im Wohnzimmer geht von 19:30 bis 22:30 Uhr von selbst an.':'Die Zeituhr schaltet nicht mehr.'})}
function vergehe(s,schritt){while(s>0){const d=Math.min(s,schritt);zeit+=d;s-=d;durchlauf()}}

/* Zeichnung */
const R={treppe:[120,104,156],bad:[284,104,160],schlafen:[452,104,172],flur:[120,252,156],kueche:[284,252,160],wohnen:[452,252,172]},FUSS={treppe:[252,244],bad:[400,244],schlafen:[486,244],flur:[236,392],kueche:[432,392],wohnen:[486,392],aussen:[62,398]};
const M={treppe:'M128 244h24v-18h24v-18h24v-18h24v-18h20',bad:'M292 212H368V226q0 14-14 14H306q-14 0-14-14zM300 212V190q0-8 8-8h6',schlafen:'M520 244V196M520 222H612V244M520 214h24v8',
 flur:'M126 392V322H160V392M152 358v4M178 322H214M184 322v8M196 322v8M208 322v8',kueche:'M292 392V344H372V392M292 352H372M384 392V312H414V392M384 336H414',wohnen:'M516 392V366q0-8 8-8h6v-14q0-8 8-8h50q8 0 8 8v14h6q8 0 8 8v26M530 374h66'};
const lampe=(x,y)=>`<path class="h-s" d="M${x} ${y}v14"/><path class="h-sch" d="M${x-13} ${y+27}q0-13 13-13t13 13z"/><circle class="h-b" cx="${x}" cy="${y+29}" r="6"/>`;
$('hBild').innerHTML=`<defs><radialGradient id="hG" cx=".86" cy=".18" r="1.15"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".35" stop-color="#f2b34a"/><stop offset="1" stop-color="#9a5a22"/></radialGradient><radialGradient id="hA"><stop offset="0" stop-color="#ffd37a" stop-opacity=".95"/><stop offset="1" stop-color="#f2b34a" stop-opacity="0"/></radialGradient></defs>
<rect class="h-him" width="648" height="400"/><g class="h-st">${[[30,40],[84,92],[66,150],[150,30],[560,24],[610,56],[24,190],[232,20]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="1.7"/>`).join('')}</g><circle class="h-mond" cx="46" cy="76" r="17"/>
<rect class="h-bod" y="396" width="648" height="44"/><path class="h-dach" d="M100 98L372 14L644 98z"/><rect class="h-wand" x="112" y="96" width="520" height="302"/>
<g class="zi" data-r="aussen" role="button" tabindex="0" aria-label="Vor der Haustür vorbeigehen"><rect class="h-fl" x="2" y="200" width="108" height="196" rx="4"/><circle class="h-gl" cx="100" cy="300" r="96" fill="url(#hA)"/><path class="h-s" d="M112 288h-12"/><path class="h-sch" d="M92 288h16l-3 18h-10z"/><circle class="h-b" cx="100" cy="298" r="5"/><text x="8" y="226">Haustür</text></g>
${Object.entries(R).map(([k,[x,y,b]])=>`<g class="zi" data-r="${k}" role="button" tabindex="0" aria-label="${k=='flur'?'Durch den Flur gehen':'Taster '+L[k].n+' drücken'}"><rect class="h-r" x="${x}" y="${y}" width="${b}" height="140"/><rect class="h-gl" x="${x}" y="${y}" width="${b}" height="140" fill="url(#hG)"/><path class="h-m" d="${M[k]}"/>${lampe(x+b-24,y)}<rect class="h-ra" x="${x+1.5}" y="${y+1.5}" width="${b-3}" height="137"/><text x="${x+8}" y="${y+24}">${L[k].n}</text></g>`).join('')}
<g id="hP" class="h-p"><circle cy="-52" r="9"/><path d="M-11 0V-28q0-12 11-12t11 12V0z"/></g>
<g id="hK" class="h-k"><path d="M-20 0v-10q0-8 10-8h16l2-10 6 5h4l5-5 1 12q0 7-7 8v8h-4v-7h-20v7zM-19-12q-12-2-9-16"/></g>`;
const zi=Object.fromEntries([...$('hBild').querySelectorAll('.zi')].map(g=>[g.dataset.r,g]));
const kom=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' und '+l[l.length-1];
const satz=e=>e.text||(e.l.length>3?`${e.l.length} Lichter gingen ${e.art}.`:`${e.l.length>1?'Die Lichter':'Das Licht'} ${kom(e.l.map(l=>l.in))} ${e.l.length>1?'gingen':'ging'} ${e.art}.`);
const grund=e=>e.g||(e.weg.length?e.weg[e.weg.length-1].t+'.':'');
const kurz=e=>e.kurz||(e.l.length>3?e.l.length+' Lichter':kom(e.l.map(l=>l.n)))+' '+(e.art=='bleibt'?(v[e.l[0].q]?'bleibt an':'bleibt aus'):e.art);
function zeigLog(){
 $('hLog').innerHTML=log.slice(0,14).map((e,i)=>`<li><button type="button" data-i="${i}" aria-pressed="${e==wahl}"><b>${uhr(e.z)}</b><span>${kurzFest(e)}<small>${grund(e)}</small></span></button></li>`).join('');zeigWarum()}
const kurzFest=e=>e.ku||(e.ku=kurz(e));
function zeigWarum(){
 const e=wahl;if(!e)return;
 $('hS').innerHTML=`${uhr(e.z)} Uhr: ${satz(e)} <b>${e.art=='an'||e.art=='aus'?'Grund: ':''}${grund(e)}</b>${e.zus||''}`;
 $('hKe').innerHTML=(e.art=='an'||e.art=='aus'?`<span>${e.l.length>1?'Lichter':'Licht '+e.l[0].n} ${e.art}</span>`:'')+e.weg.map((w,i)=>`${e.art=='bleibt'?'':'<i aria-hidden="true">←</i>'}<button type="button" data-g="${i}" aria-pressed="${i==glied}" class="${i==e.weg.length-1?'letzt':''}">${w.t.replace(/\.$/,'')}<small>%${(w.k||w.n).replace('^','')}, Netzwerk ${NE[w.n].nr}</small></button>`).join('');
 const w=e.weg[glied]||{n:'M0.5',k:''},N=NE[w.n];
 $('hN').textContent=`Netzwerk ${N.nr}: ${N.t}`;
 plan=kontaktplan($('hPl'),N,{breite:118,wert:k=>lese(k,w.n,e.a,e.b),name:k=>OP[k].n,adr:k=>'%'+k});$('hPl').style.minWidth=Math.round($('hPl').viewBox.baseVal.width*.82)+'px';plan.strom(w.k,true);plan.zeige()}
let aufg='';
function zeig(){
 const dun=v['I1.2'];$('hBild').classList.toggle('nacht',!!dun);
 for(const k in L){zi[k].classList.toggle('an',!!v[L[k].q]);zi[k].classList.toggle('blick',!!wahl&&wahl.l.includes(L[k]))}
 const f=FUSS[wo];$('hP').style.opacity=f?1:0;if(f)$('hP').style.transform=`translate(${f[0]}px,${f[1]}px)`;$('hK').style.opacity=katze?1:0;$('hK').style.transform=`translate(${katze?44:-30}px,398px)`;
 $('hU').textContent=uhr(zeit)+' Uhr';const u=$('hUrl');u.setAttribute('aria-pressed',!!v['I1.3']);u.textContent='Urlaub: '+(v['I1.3']?'ein':'aus');
 const t=abend?(abend.pause?'Abend weiterspielen':'Abend anhalten'):'Einen Abend abspielen';if(t!=aufg)$('hAb').textContent=aufg=t}

/* ein erfundener Abend: Zeit, wohin, was */
const ABEND=[['17:20','aussen','I1.1'],['17:21','flur','I1.0'],['17:23','kueche','I0.0'],['18:10','wohnen','I0.1'],['18:12','kueche','I0.0'],['18:13','wohnen'],['19:05','flur','I1.0'],['19:06','treppe','I0.4'],['19:07','bad','I0.2'],['19:30','bad','I0.2'],
 ['19:31','treppe','I0.4'],['19:32','flur','I1.0'],['19:33','wohnen'],['22:05','flur','I1.0'],['22:06','treppe','I0.4'],['22:07','bad','I0.2'],['22:21','bad','I0.2'],['22:22','schlafen','I0.3'],['22:40','schlafen','I0.5'],['23:40','','I1.1',1]].map(([z,o,i,k])=>({z:z.split(':')[0]*3600+z.split(':')[1]*60,o,i,k}));
const setze=s=>{abend=null;v={};seit={};zeit=s;fest=true;durchlauf();fest=false;log=[];wahl=null;katze=0};
function starteAbend(){setze(ABEND[0].z-150);wo='';abend={i:0,alt:zeit,pause:false};$('hLog').innerHTML='';$('hS').textContent='Es ist kurz nach fünf und schon dunkel. Gleich kommt jemand nach Hause.';$('hKe').innerHTML=''}
function abendSchritt(d){
 const n=ABEND[abend.i],nah=n.z-zeit<70||zeit-abend.alt<70;let s=Math.min(d*(nah?75:1000),n.z-zeit);vergehe(s,20);
 if(zeit>=n.z){abend.alt=zeit;abend.i++;wo=n.o;katze=n.k||0;if(n.i)druecke(n.i);if(abend.i==ABEND.length){abend=null;fest=true;log[0].zus=' Wer dort war, weiß die Steuerung nicht.';zeigWarum()}}}
/* Bedienung */
const selbst=()=>{fest=false;katze=0;if(abend)abend=null};
const geh=k=>{selbst();wo=k;druecke(L[k].i);zeig()};
for(const k in zi){zi[k].addEventListener('click',()=>geh(k));zi[k].addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();geh(k)}})}
$('hAus').onclick=()=>{selbst();wo='schlafen';druecke('I0.5');zeig()};$('hEin').onclick=()=>{selbst();wo='schlafen';druecke('I0.6');zeig()};$('hUrl').onclick=()=>{selbst();urlaub();zeig()};
$('hZ').onchange=e=>{selbst();const z=+e.target.value;if(z>=0)vergehe((z-zeit%86400+86400)%86400,30);e.target.value=-1;zeig()};
$('hAb').onclick=()=>{if(!abend)starteAbend();else{abend.pause=!abend.pause;fest=false}zeig()};
$('hLog').onclick=e=>{const b=e.target.closest('button');if(!b)return;wahl=log[+b.dataset.i];glied=Math.max(0,wahl.weg.length-1);fest=true;if(abend)abend.pause=true;zeigLog();zeig()};
$('hKe').onclick=e=>{const b=e.target.closest('button');if(!b)return;glied=+b.dataset.g;zeigWarum()};
let letzt=performance.now();
function lauf(t){const d=Math.min(.1,(t-letzt)/1000);letzt=t;if(abend){if(!abend.pause)abendSchritt(d)}else vergehe(d*20,20);zeig();requestAnimationFrame(lauf)}
setze(66300);wo='kueche';druecke('I0.0');zeig();requestAnimationFrame(lauf);
}
