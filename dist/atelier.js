/* Small, dependency-free interaction layer. Static HTML remains usable without JS. */
function calculateLosses(values){
 const keys=['drinks','overPour','bottleCost','guests','share','price','days','season'];const v={};
 const max={drinks:100000,overPour:70,bottleCost:10000,guests:100000,share:100,price:10000,days:31,season:366};
 for(const k of keys){if(values[k]===''||values[k]===null||values[k]===undefined)return null;v[k]=Number(values[k]);if(!Number.isFinite(v[k])||v[k]<0||v[k]>max[k])return null;}
 if(!Number.isInteger(v.days)||!Number.isInteger(v.season))return null;
 const pourDay=v.drinks*v.overPour/70*v.bottleCost,salesDay=v.guests*v.share/100*v.price;
 return {pour:pourDay*v.days,sales:salesDay*v.days,month:(pourDay+salesDay)*v.days,season:(pourDay+salesDay)*v.season};
}
function prepareEnquiry(form){
 const lines=[];
 for(const field of form.querySelectorAll('input[name],select[name],textarea[name]')){
  if(field.name.startsWith('_')||field.type==='hidden'||field.disabled||field.closest('[hidden]'))continue;
  const value=field.tagName==='SELECT'?field.selectedOptions[0]?.textContent:field.value.trim();
  if(!value)continue;const label=field.closest('label')?.childNodes[0]?.textContent?.trim()||field.name;
  lines.push(`${label.replace(/\s*\*\s*$/,'')}: ${value}`);
 }
 return `${form.dataset.subject||'Cheers Experiences'}\n\n${lines.join('\n')}`;
}
function enquiryURL(channel,subject,message,phone='351927653087',email='info@cheersexperiences.com'){return channel==='email'?'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message):'https://wa.me/'+phone+'?text='+encodeURIComponent(message);}
function eventFieldState(type){return {guestsRequired:Number(type)<6,momentsVisible:String(type)==='0'};}
if(typeof module!=='undefined'&&module.exports)module.exports={calculateLosses,enquiryURL,eventFieldState,prepareEnquiry};
if(typeof document!=='undefined')(()=>{
 const supported=['pt','es','en','fr'];let inNavigation=false;
 const baseURL=()=>window.__cheersPreview?'https://cheersexperiences.com/':location.href;
 function updateHistory(method,url){try{history[method]({},'',url);}catch{}}
 const pageRoute=(language,page)=>`${language==='pt'?'':`/${language}`}/${page==='events'?'eventos.html':page==='digital'?'digital.html':page==='entry'?'index.html':'hoteis.html'}`;
 function openTarget(hash){
  const aliases={'first-meeting':'contact','hotel':'hotel','event-planning':'method','partnership-models':'venues','opportunity':'project-offers','project-options':'project-offers','case-study':'team','contact':'contact','calculator':'calculator','bar-numbers':'services','profit-leaks':'value','when':'value','before-you-decide':'faq','working-with-fb':'method','checklist':'checklist'};
  const id=decodeURIComponent(hash.replace(/^#/,''));const target=document.getElementById(id)||document.getElementById(aliases[id]);if(!target)return false;
  if(target.tagName==='DETAILS')target.open=true;for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return true;
 }
 async function navigate(raw,{replace=false,preserve=false}={}){
  const url=new URL(raw,baseURL());const requested=url.pathname;let html;
  if(inNavigation)return;inNavigation=true;
  const previous=preserve?Object.fromEntries([...document.querySelectorAll('.contact-form [name]')].filter(e=>!e.name.startsWith('_')).map(e=>[e.name,e.value])):{};
  try{
   if(window.__cheersPreview)html=window.__cheersPreview[requested];
   else{const response=await fetch(requested,{credentials:'same-origin'});if(!response.ok)throw Error('navigation');html=await response.text();}
   if(!html)throw Error('page');
   const next=new DOMParser().parseFromString(html,'text/html');
   if(!next.body.dataset.language)throw Error('document');
   document.title=next.title;document.documentElement.lang=next.documentElement.lang;
   for(const selector of ['meta[name="description"]','link[rel="canonical"]','meta[property^="og:"]','link[rel="alternate"]','script[type="application/ld+json"]']){
    document.head.querySelectorAll(selector).forEach(n=>n.remove());next.head.querySelectorAll(selector).forEach(n=>document.head.append(n.cloneNode(true)));
   }
   // Pages can use different stylesheets (skins). On the live site a skin change is a normal page load; the single-file preview swaps the embedded styles.
   const skin=next.body.dataset.skin||'atelier';
   if(skin!==(document.body.dataset.skin||'atelier')){if(!window.__cheersPreview){location.assign(raw);return;}document.querySelectorAll('style[data-skin]').forEach(st=>st.media=st.dataset.skin===skin?'all':'not all');document.documentElement.classList.toggle('fx',skin==='rescue'&&!!window.cheersFx);}
   document.body.innerHTML=next.body.innerHTML;document.body.dataset.page=next.body.dataset.page;document.body.dataset.language=next.body.dataset.language;document.body.dataset.skin=skin;
   if(!window.__cheersPreview)updateHistory(replace?'replaceState':'pushState',url.pathname+url.search+url.hash);
   else updateHistory('replaceState',location.pathname+location.search+url.hash);
   bind();window.cheersFx?.init();window.cheersTrackPage?.();for(const [name,value]of Object.entries(previous)){const field=document.querySelector(`.contact-form [name="${name}"]`);if(field)field.value=value;}
   const ef=document.querySelector('[data-event-form]');if(ef)ef.dispatchEvent(new Event('change'));
   if(url.hash)openTarget(url.hash);else window.scrollTo({top:0,behavior:'instant'});
   if(!preserve&&!url.hash)document.getElementById('main')?.focus({preventScroll:true});
   if(preserve)document.querySelector(`[data-language="${document.body.dataset.language}"]`)?.focus({preventScroll:true});
  }catch{
   if(!window.__cheersPreview)location.assign(raw);
  }finally{inNavigation=false;}
 }
 function closeMenu(refocus=false){const toggle=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation');nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');if(toggle)toggle.childNodes[0].textContent=toggle.dataset.menu;if(refocus)toggle?.focus();}
 function bind(){
  const toggle=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation');
  toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.childNodes[0].textContent=open?toggle.dataset.close:toggle.dataset.menu;});
  const hotel=document.querySelector('[data-lead-form]'),event=document.querySelector('[data-event-form]');
  if(event){
   function update(){const s=eventFieldState(event.elements.type.value);event.elements.guests.required=s.guestsRequired;event.querySelector('[data-guest-required]').hidden=!s.guestsRequired;event.querySelector('[data-partner-help]').hidden=s.guestsRequired;event.querySelector('[data-wedding-moments]').hidden=!s.momentsVisible;event.elements.moment.disabled=!s.momentsVisible;}
   event.addEventListener('change',update);update();
  }
  function enhanceSubmit(form){
   form.addEventListener('submit',ev=>{
    ev.preventDefault();if(!form.reportValidity())return;
    const status=form.querySelector('[data-form-status]');
    status.textContent=status.dataset.ready;
    // A direct hand-off avoids depending on an unavailable form relay.
    // Preparing a message is not confirmation that the visitor sent it.
    location.assign(enquiryURL('whatsapp',form.dataset.subject,prepareEnquiry(form),form.dataset.wa));
   });
  }
  // Hotel requests post straight to info@ through FormSubmit (native POST, no fetch); events keep the WhatsApp hand-off.
  if(hotel)hotel.addEventListener('submit',ev=>{
   if(!hotel.reportValidity()){ev.preventDefault();return;}
   const button=hotel.querySelector('button[type="submit"]');
   if(window.__cheersPreview){ev.preventDefault();hotel.querySelector('[data-form-status]').textContent=button.dataset.preview;return;}
   button.textContent=button.dataset.loading;
  });
  if(event)enhanceSubmit(event);
  for(const form of [hotel,event].filter(Boolean))form.querySelectorAll('[data-channel]').forEach(a=>a.addEventListener('click',ev=>{
   if(!form.reportValidity()){ev.preventDefault();return;}
   a.href=enquiryURL(a.dataset.channel,form.dataset.subject,prepareEnquiry(form),form.dataset.wa,form.dataset.email);form.querySelector('[data-form-status]').textContent=form.querySelector('[data-form-status]').dataset.ready;
   // Email from the events form: mailto does nothing without an email app, so open the chooser (copy / Gmail / Outlook) instead (17/11/2026).
   if(a.dataset.channel==='email'&&window.__cheersMailOpen){ev.preventDefault();window.__cheersMailOpen(a.href);}
  }));
  document.querySelectorAll('[data-carousel]').forEach(track=>{const section=track.closest('section');const controls=section?.querySelector('[data-carousel-controls]');const prev=section?.querySelector('[data-carousel-prev]'),next=section?.querySelector('[data-carousel-next]');if(!controls||!prev||!next)return;controls.hidden=false;const step=()=>{const item=track.querySelector('li');return item?item.getBoundingClientRect().width+20:300;};const sync=()=>{prev.disabled=track.scrollLeft<=4;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-4;};prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'}));next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'}));track.addEventListener('scroll',sync,{passive:true});sync();});
 document.querySelectorAll('[data-project]').forEach(a=>a.addEventListener('click',()=>{if(hotel)hotel.elements.opportunity.selectedIndex=Number(a.dataset.project);}));
  document.querySelectorAll('[data-experience]').forEach(a=>a.addEventListener('click',()=>{if(event)event.elements.need.value=a.dataset.experience;}));
  document.querySelectorAll('[data-event-type]').forEach(a=>a.addEventListener('click',()=>{if(event){event.elements.type.value=a.dataset.eventType;event.dispatchEvent(new Event('change'));}}));
  document.querySelectorAll('[data-calculator]').forEach(form=>{
   const update=()=>{const values=Object.fromEntries(new FormData(form));const result=calculateLosses(values);const status=form.querySelector('[data-calc-status]');status.textContent=result?'':status.dataset.error;const fmt=new Intl.NumberFormat(form.dataset.locale,{style:'currency',currency:'EUR',maximumFractionDigits:0});form.querySelectorAll('[data-output]').forEach((output,i)=>output.textContent=result?fmt.format([result.pour,result.sales,result.month,result.season][i]):'—');};
   form.addEventListener('input',update);form.addEventListener('submit',e=>e.preventDefault());update();
  });
 }
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href]');if(!a||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
  const href=a.getAttribute('href');if(href.startsWith('#')){if(openTarget(href)){event.preventDefault();updateHistory('replaceState',location.pathname+location.search+href);}closeMenu();return;}
  const url=new URL(href,baseURL());
  if((url.origin===location.origin||window.__cheersPreview)&&/^(?:\/(?:es|en|fr))?\/(?:index|hoteis|eventos|digital)\.html$/.test(url.pathname)){
   event.preventDefault();const targetLang=a.dataset.language;if(targetLang){try{localStorage.setItem('cheers-lang',targetLang);}catch{}url.hash=location.hash;const campaign=new URLSearchParams(location.search);campaign.delete('lang');url.search=campaign.toString();}
   navigate(url.pathname+url.search+url.hash,{preserve:!!targetLang});
  }
 });
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.getElementById('navigation')?.classList.contains('open'))closeMenu(true);});
 window.addEventListener('popstate',()=>{if(!window.__cheersPreview)navigate(location.href,{replace:true});});
 // Legacy ?lang= links remain valid. New links point to complete language-specific HTML.
 const explicit=new URLSearchParams(location.search).get('lang');
 if(supported.includes(explicit)&&explicit!==document.body.dataset.language){const campaign=new URLSearchParams(location.search);campaign.delete('lang');const q=campaign.toString();navigate(pageRoute(explicit,document.body.dataset.page)+(q?'?'+q:'')+location.hash,{replace:true});}
 else{bind();if(location.hash)requestAnimationFrame(()=>openTarget(location.hash));}
})();

// Email chooser (16/11/2026): a mailto link does nothing on computers without an email app (Gmail/Outlook on the web).
// Every email link outside the forms opens a small window: the address, "copy", Gmail, Outlook and the email app.
(()=>{if(typeof window==='undefined'||typeof document==='undefined'||!document.addEventListener||window.__cheersMail)return;window.__cheersMail=true;
 const L={pt:['Escreva-nos por email','Copiar email','Email copiado','Abrir no Gmail','Abrir no Outlook','Abrir o programa de email','Fechar','Copie o endereço ou escolha onde escrever. A mensagem já vai preenchida.'],
  es:['Escríbanos por email','Copiar email','Email copiado','Abrir en Gmail','Abrir en Outlook','Abrir el programa de correo','Cerrar','Copie la dirección o elija dónde escribir. El mensaje ya va redactado.'],
  en:['Email us','Copy email','Email copied','Open in Gmail','Open in Outlook','Open your email app','Close','Copy the address or choose where to write. The message is already filled in.'],
  fr:['Écrivez-nous par email','Copier l’email','Email copié','Ouvrir dans Gmail','Ouvrir dans Outlook','Ouvrir votre messagerie','Fermer','Copiez l’adresse ou choisissez où écrire. Le message est déjà rédigé.']};
 let box;
 const t=()=>L[(document.documentElement.lang||'pt').slice(0,2)]||L.en;
 const copy=async(text,btn)=>{const done=()=>{btn.textContent=t()[2];btn.classList.add('is-done');};
  try{await navigator.clipboard.writeText(text);done();}catch{const i=document.createElement('textarea');i.value=text;i.setAttribute('readonly','');i.style.position='fixed';i.style.opacity='0';document.body.append(i);i.select();try{document.execCommand('copy');done();}catch{}i.remove();}};
 const open=href=>{const u=new URL(href);const to=decodeURIComponent(u.pathname),su=u.searchParams.get('subject')||'',body=u.searchParams.get('body')||'';const x=t();
  box?.remove();box=document.createElement('dialog');box.className='mail-dialog';box.setAttribute('aria-label',x[0]);
  const q=new URLSearchParams({view:'cm',fs:'1',to,su,body}),o=new URLSearchParams({to,subject:su,body});
  box.innerHTML=`<button type="button" class="mail-dialog-close" aria-label="${x[6]}">×</button><p class="eyebrow">${x[0]}</p><p class="mail-dialog-address"></p><p class="mail-dialog-note">${x[7]}</p><div class="mail-dialog-actions"><button type="button" class="button" data-copy>${x[1]}</button><a class="button button-outline" target="_blank" rel="noopener noreferrer" href="https://mail.google.com/mail/?${q.toString().replace(/\+/g,'%20')}">${x[3]}</a><a class="button button-outline" target="_blank" rel="noopener noreferrer" href="https://outlook.office.com/mail/deeplink/compose?${o.toString().replace(/\+/g,'%20')}">${x[4]}</a><a class="text-link" data-mail-app>${x[5]}</a></div>`;
  box.querySelector('.mail-dialog-address').textContent=to;box.querySelector('[data-mail-app]').href=href;
  box.querySelector('[data-copy]').addEventListener('click',e=>copy(to,e.currentTarget));
  box.querySelector('.mail-dialog-close').addEventListener('click',()=>box.close());
  box.addEventListener('click',e=>{if(e.target===box)box.close();});
  box.addEventListener('close',()=>{box.remove();box=null;});
  document.body.append(box);if(box.showModal)box.showModal();else box.setAttribute('open','');
  box.querySelector('[data-copy]').focus();};
 window.__cheersMailOpen=open;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="mailto:"]');if(!a||a.closest('form,.mail-dialog')||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();open(a.href);},true);
})();

// Hotel page revenue calculator (04/12/2026): illustrative simulation, same formula as calcResults() in hotels-revenue.mjs.
if(typeof document!=='undefined')(()=>{
 const fmt=(n,lang,dec=0)=>{const [i,d]=Number(n).toFixed(dec).split('.');const th={pt:'.',es:'.',en:',',fr:' '}[lang]||'.';return i.replace(/\B(?=(\d{3})+(?!\d))/g,th)+(d?(lang==='en'?'.':',')+d:'');};
 const eur=(n,lang,dec=0)=>lang==='en'?'€'+fmt(n,lang,dec):fmt(n,lang,dec)+' €';
 document.querySelectorAll('[data-revenue-calc]').forEach(form=>{
  const lang=form.dataset.lang||'pt',box=form.closest('.calc3');
  const num=(name,min,max)=>{const v=parseFloat(String(form.elements[name].value).replace(',','.'));return Number.isFinite(v)?Math.min(max,Math.max(min,v)):min;};
  const run=()=>{const rooms=num('rooms',0,2000),occ=num('occ',0,100),gpr=num('gpr',0,4),extra=num('extra',0,50),margin=num('margin',0,100),hotels=Math.round(num('hotels',1,500));
   const month=rooms*occ/100*gpr*30*extra,year=month*12,out={year:eur(year,lang),month:eur(month,lang),margin:eur(year*margin/100,lang),group:eur(year*hotels,lang),barpor:eur(extra*gpr,lang,2)};
   for(const [k,v] of Object.entries(out)){const el=box.querySelector('[data-out="'+k+'"]');if(el&&el.textContent!==v){el.textContent=v;el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick');}}
   box.classList.toggle('calc3-solo',hotels<=1);};
  form.addEventListener('input',run);form.addEventListener('submit',e=>{e.preventDefault();run();});run();
 });
})();
