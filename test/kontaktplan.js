/* Kontaktplan mit Strompfad, nach dem Vorbild des Kop. Ein Netzwerk ist eine Reihe von Operanden:
   'I0.1' Schliesser, '!I0.1' Oeffner, '^I0.1' steigende Flanke (wert bekommt '^I0.1'), {p:[[...],[...]]} parallele Zweige; netz.c ist die Spule.
   kontaktplan(svg,netz,{wert:k=>bool, name:k=>'Zeile 1|Zeile 2', adr:k=>text, tipp:k=>..., fest:k=>bool, breite:126}) zeichnet einmal und gibt
   {strom(grund,immer)} zurueck: rechnet den Strom neu, grund = Operand, der sperrt (orange); immer = auch wenn er leitet. */
function kontaktplan(svg,netz,o){
 const W=o.breite||126,H=96,X0=12,Y0=62,adr=k=>(o.adr||(x=>x))(k.replace('^','')),nam=k=>o.name(k.replace('^',''));let s='',nr=0;
 const teil=l=>l.map(e=>typeof e=='string'?{k:e.replace('!',''),neg:e[0]=='!',i:nr++}:{i:nr++,p:e.p.map(teil)});
 const L=teil(netz.s);
 const br=l=>l.reduce((b,e)=>b+(e.p?Math.max(...e.p.map(br))+30:W),0),ho=l=>Math.max(1,...l.map(e=>e.p?e.p.reduce((h,z)=>h+ho(z),0):1));
 const d=(id,p)=>`<path class="kp-kw" data-w="${id}" d="${p}"/>`;
 const txt=(k,x,y)=>{const z=nam(k).split('|');return z.map((t,i)=>`<text class="kp-kn1" x="${x}" y="${y-(z.length-i)*15-8}" text-anchor="middle">${t}</text>`).join('')+`<text class="kp-ka1" x="${x}" y="${y+30}" text-anchor="middle">${adr(k)}</text>`};
 const reihe=(l,x,y)=>{for(const e of l){
  if(e.p){const b=br([e]);let r=y;e.p.forEach((z,j)=>{s+=d(e.i+'l'+j,`M${x} ${r}H${x+15}`);const n=reihe(z,x+15,r);s+=d(e.i+'r'+j,`M${n} ${r}H${x+b}`);e.u=r;r+=ho(z)*H});
   s+=d(e.i+'a',`M${x} ${y}V${e.u}`)+d(e.i+'b',`M${x+b} ${y}V${e.u}`);x+=b}
  else{const m=x+W/2;
   s+=`<g class="kp-kk" data-k="${e.i}"${o.tipp&&!(o.fest&&o.fest(e.k))?` role="button" tabindex="0" aria-label="${nam(e.k).replace('|',' ')} umschalten"`:''}><rect class="kp-kh" x="${x+4}" y="${y-54}" width="${W-8}" height="90" rx="5"/>`+d(e.i+'a',`M${x} ${y}H${m-9}`)+`<path class="kp-kb" d="M${m-9} ${y-13}V${y+13}M${m+9} ${y-13}V${y+13}${e.neg?`M${m-13} ${y+12}L${m+13} ${y-12}`:''}"/>`+d(e.i+'b',`M${m+9} ${y}H${x+W}`)+(e.k[0]=='^'?`<text class="kp-p" x="${m}" y="${y+5}" text-anchor="middle">P</text>`:'')+txt(e.k,m,y)+'</g>';x+=W}}
  return x};
 const xe=reihe(L,X0,Y0),B=xe+118,hh=Y0+(ho(L)-1)*H+44;
 s+=d('e',`M${xe} ${Y0}H${xe+36}M${xe+66} ${Y0}H${B}`)+`<path class="kp-kb" data-s="1" d="M${xe+44} ${Y0-13}Q${xe+28} ${Y0} ${xe+44} ${Y0+13}M${xe+58} ${Y0-13}Q${xe+74} ${Y0} ${xe+58} ${Y0+13}"/>`+txt(netz.c,xe+51,Y0);
 svg.setAttribute('viewBox',`0 0 ${B+12} ${hh}`);svg.style.maxWidth=(B+12)*1.12+'px';
 svg.innerHTML=`<path class="kp-ks1" d="M${X0} 14V${hh-8}M${B} 14V${hh-8}"/>`+s;
 const w={},kk={};svg.querySelectorAll('[data-w]').forEach(e=>w[e.dataset.w]=e);svg.querySelectorAll('[data-k]').forEach(e=>kk[e.dataset.k]=e);
 let imm=0;const an=(id,v)=>w[id].classList.toggle('an',!!v);
 const flie=(l,p,g)=>{for(const e of l){
  if(e.p){an(e.i+'a',p);let q=false;e.p.forEach((z,j)=>{an(e.i+'l'+j,p);const r=flie(z,p,g);an(e.i+'r'+j,r);q=q||r});an(e.i+'b',q);p=q}
  else{const c=!!o.wert(e.k)!==e.neg;an(e.i+'a',p);p=p&&c;an(e.i+'b',p);const G=kk[e.i].classList;G.toggle('zu',c);G.toggle('grund',g===e.k&&(!c||!!imm))}}
  return p};
 if(o.tipp)for(const e of (function f(l){return l.flatMap(e=>e.p?e.p.flatMap(f):[e])})(L)){if(o.fest&&o.fest(e.k))continue;const g=kk[e.i],t=()=>o.tipp(e.k);g.addEventListener('click',t);g.addEventListener('keydown',v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();t()}})}
 /* auf schmalen Schirmen den Kontakt x in die Mitte schieben */
 const zeige=()=>{const q=svg.parentElement,g=svg.querySelector('.grund');if(!g){q.scrollLeft=0;return}const a=g.getBoundingClientRect(),b=q.getBoundingClientRect();q.scrollLeft+=a.left+a.width/2-b.left-b.width/2};
 return {zeige,strom(g,immer){imm=immer;const p=flie(L,true,g);an('e',p);svg.querySelector('[data-s]').classList.toggle('an',p);return p}};
}
