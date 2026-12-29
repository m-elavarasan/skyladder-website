// WebMCP is experimental; browsers without it continue to use the regular site.
const modelContext = document.modelContext || navigator.modelContext;
if (modelContext && typeof modelContext.registerTool === 'function') {
 try {
  Promise.resolve(modelContext.registerTool({
   name:'get_services',
   description:'Get a read-only overview of Skyladder and FunTech services and contact details.',
   inputSchema:{type:'object',properties:{},additionalProperties:false},
   annotations:{readOnlyHint:true},
   execute:async()=>({company:'Skyladder Outsource India Private Limited',brand:'FunTech',services:['HR and workforce support','Business registrations and licensing assistance','Business and operations support','Websites, custom software, AI and automation through FunTech'],email:'hi@skyladderindia.com',contact:'https://skyladderindia.com/#contact'})
  })).catch(()=>{});
 } catch (_) { /* Experimental browser implementations may differ. */ }
}
const solutions = {
 customers: ['01 / 04', 'Help more people find you.', 'From a welcoming website to a stronger digital presence, FunTech helps your business show up and connect with customers.', '✳'],
 time: ['02 / 04', 'Make the everyday easier.', 'Explore custom tools and automation for enquiries, appointments and the tasks that take up your time.', '⌘'],
 team: ['03 / 04', 'Find the people to grow with.', 'Get support with recruitment, staffing and HR as you build and manage your team.', '✦'],
 business: ['04 / 04', 'Get support for your next step.', 'Talk to Skyladder about registrations, documentation and operational support for your business.', '↗']
};
function restartAnimation(element, className) {
 element.classList.remove(className);
 requestAnimationFrame(() => requestAnimationFrame(() => { if (element.isConnected) element.classList.add(className); }));
}
document.querySelectorAll('.choice').forEach(button => button.addEventListener('click', () => {
 document.querySelectorAll('.choice').forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed', 'false'); });
 button.classList.add('active'); button.setAttribute('aria-pressed', 'true');
 const [number, title, text, symbol] = solutions[button.dataset.choice];
 document.querySelector('.panel-number').textContent = number; document.querySelector('#solution-title').textContent = title; document.querySelector('#solution-text').textContent = text; document.querySelector('#solution-symbol').textContent = symbol;
 const panel = document.querySelector('.solution-panel');
 if (panel) restartAnimation(panel, 'is-switching');
}));
const menu = document.querySelector('.menu');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); document.querySelector('#nav').classList.toggle('open', !open); });
document.querySelectorAll('#nav a').forEach(link => link.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); document.querySelector('#nav').classList.remove('open'); }));
document.querySelector('#year').textContent = new Date().getFullYear();
const scenarios = {
 showroom: ['THE SHOWROOM', 'Every enquiry.\nOne clear view.', "Imagine knowing who's interested, what they need and when to follow up—all in one place.", 'CUSTOMER ENQUIRIES', 'Organised'],
 shop: ['THE SHOP', 'A clearer picture.\nA calmer day.', 'Imagine a simple view of the information you check every day, shaped around how your shop works.', 'DAILY BUSINESS', 'In view'],
 service: ['THE SERVICE BUSINESS', 'More time for\nyour customers.', 'Imagine keeping appointment requests and follow-ups together, so your team knows what comes next.', 'APPOINTMENTS', 'On track']
};
document.querySelectorAll('.scenario').forEach(button => button.addEventListener('click', () => {
 document.querySelectorAll('.scenario').forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed', 'false'); });
 button.classList.add('active'); button.setAttribute('aria-pressed', 'true');
 const [label, title, description, cardLabel, value] = scenarios[button.dataset.scenario];
 document.querySelector('#scenario-label').textContent = label;
 document.querySelector('#scenario-title').textContent = title;
 document.querySelector('#scenario-description').textContent = description;
 document.querySelector('#scenario-card-label').textContent = cardLabel;
 document.querySelector('#scenario-card-value').replaceChildren(document.createTextNode(value + ' '), Object.assign(document.createElement('b'), {textContent:'↗'}));
}));
const ideas={enquiries:['01 / FOLLOW-UPS','Turn enquiries into conversations.','A simple tool could bring customer enquiries together and remind your team who to follow up with.','New enquiry','Organise & remind','Follow up'],appointments:['02 / BOOKINGS','Make room for more customers.','A booking tool could collect appointment requests and help your team keep track of the day.','Request','Check schedule','Confirm'],questions:['03 / CUSTOMER HELP','Give common questions a head start.','An AI assistant could suggest answers to frequent questions, with a person available when needed.','Question','Suggest answer','Human review']};
document.querySelectorAll('.ai-option').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.ai-option').forEach(item=>{item.classList.remove('active');item.setAttribute('aria-pressed','false')});button.classList.add('active');button.setAttribute('aria-pressed','true');const data=ideas[button.dataset.idea];['idea-tag','idea-title','idea-description','idea-input','idea-action','idea-result'].forEach((id,index)=>document.getElementById(id).textContent=data[index]);restartAnimation(document.querySelector('.sketch-diagram'),'draw')}));


(() => {
 const loader = document.querySelector('#story-loader');
 if (!loader) return;
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  loader.remove();
  return;
 }

 const cardsWrap = document.querySelector('#story-cards');
 const solPill = document.querySelector('#story-solution-pill');
 const solIcon = document.querySelector('#sol-icon');
 const solText = document.querySelector('#sol-text');
 const stepperNodes = Array.from(document.querySelectorAll('#story-stepper .stepper-node'));
 const progressFill = document.querySelector('#story-progress-fill');
 const skipBtn = document.querySelector('#skip-story');

 const STORIES = [
  { id: 'bakery', frames: ['assets/v-bakery-1.jpg', 'assets/v-bakery-2.jpg', 'assets/v-bakery-3.jpg', 'assets/v-bakery-4.jpg'] },
  { id: 'service', frames: ['assets/v-service-1.jpg', 'assets/v-service-2.jpg', 'assets/v-service-3.jpg', 'assets/v-service-4.jpg'] },
  { id: 'flower', frames: ['assets/v-flower-1.jpg', 'assets/v-flower-2.jpg', 'assets/v-flower-3.jpg', 'assets/v-flower-4.jpg'] },
  { id: 'shop', frames: ['assets/v-shop-1.jpg', 'assets/v-shop-2.jpg', 'assets/v-shop-3.jpg', 'assets/v-shop-4.jpg'] },
  { id: 'textile', frames: ['assets/v-textile-1.jpg', 'assets/v-textile-2.jpg', 'assets/v-textile-3.jpg', 'assets/v-textile-4.jpg'] },
  { id: 'logistics', frames: ['assets/v-logistics-1.jpg', 'assets/v-logistics-2.jpg', 'assets/v-logistics-3.jpg', 'assets/v-logistics-4.jpg'] }
 ];

 const BEATS = [
  { icon: '✳', text: 'EVERY START MATTERS', tone: '' },
  { icon: '✓', text: 'SETUP & LICENSING', tone: '' },
  { icon: '●', text: 'PEOPLE & OPERATIONS', tone: 'is-sage' },
  { icon: '↗', text: 'FUNTECH HELPS SCALE', tone: 'is-indigo' }
 ];

 let lastIndex = -1;
 try { lastIndex = Number(sessionStorage.getItem('skyladder-dyn-v7') ?? -1); } catch (_) {}
 let storyIndex = Math.floor(Math.random() * STORIES.length);
 if (storyIndex === lastIndex) {
  storyIndex = (storyIndex + 1 + Math.floor(Math.random() * (STORIES.length - 1))) % STORIES.length;
 }
 try { sessionStorage.setItem('skyladder-dyn-v7', String(storyIndex)); } catch (_) {}
 const story = STORIES[storyIndex];

 let loadedCount = 0;
 let imagesReady = false;
 const totalToWait = story.frames.length;
 const markLoaded = () => {
  loadedCount += 1;
  if (loadedCount >= totalToWait) imagesReady = true;
 };

 const frameEls = story.frames.map((src, idx) => {
  const wrap = document.createElement('div');
  wrap.className = 'story-card-frame' + (idx === 0 ? ' is-active is-walking' : idx === 1 ? ' is-next' : '');
  const img = document.createElement('img');
  img.alt = '';
  img.width = 640;
  img.height = 640;
  img.decoding = 'async';
  img.fetchPriority = idx === 0 ? 'high' : 'auto';
  img.addEventListener('load', markLoaded, { once: true });
  img.addEventListener('error', markLoaded, { once: true });
  img.src = src;
  if (img.complete) markLoaded();
  wrap.appendChild(img);
  cardsWrap.appendChild(wrap);
  return wrap;
 });

 const duration = 8000;
 let elapsed = 0;
 let activeStep = -1;
 let finished = false;
 let pageReady = document.readyState === 'complete';
 let fontsReady = false;
 let lastFrame = performance.now();
 let holdUntil = 0;
 let rafId = 0;

 document.documentElement.style.overflow = 'hidden';
 window.addEventListener('load', () => { pageReady = true; }, { once: true });
 if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => { fontsReady = true; });
 } else {
  fontsReady = true;
 }
 setTimeout(() => { fontsReady = true; pageReady = true; imagesReady = true; }, 5200);

 function applyBeat(step) {
  if (step === activeStep) return;
  activeStep = step;

  frameEls.forEach((el, idx) => {
   el.style.transform = '';
   el.classList.remove('is-active', 'is-prev', 'is-next', 'is-done-past', 'is-walking');
   if (idx === step) {
    el.classList.add('is-active');
    if (idx === 0) el.classList.add('is-walking');
   } else if (idx === step - 1) {
    el.classList.add('is-prev');
   } else if (idx < step - 1) {
    el.classList.add('is-done-past');
   } else if (idx === step + 1) {
    el.classList.add('is-next');
   }
  });

  stepperNodes.forEach((node, idx) => {
   const isDone = idx < step;
   const isActive = idx === step;
   node.classList.toggle('active', isActive);
   node.classList.toggle('is-done', isDone);
   if (isActive) node.setAttribute('aria-current', 'step');
   else node.removeAttribute('aria-current');
   const badge = node.querySelector('b');
   if (badge) badge.textContent = isDone ? '✓' : `0${idx + 1}`;
  });

  const beat = BEATS[step];
  if (solPill && solIcon && solText && beat) {
   solPill.classList.remove('is-visible', 'is-sage', 'is-indigo');
   solIcon.textContent = beat.icon;
   solText.textContent = beat.text;
   if (beat.tone) solPill.classList.add(beat.tone);
   requestAnimationFrame(() => { if (activeStep === step) solPill.classList.add('is-visible'); });
  }
 }

 function finish() {
  if (finished) return;
  finished = true;
  cancelAnimationFrame(rafId);
  document.removeEventListener('keydown', onKeyDown);
  document.documentElement.style.overflow = '';
  loader.classList.add('is-leaving');
  setTimeout(() => {
   loader.classList.add('is-done');
   loader.remove();
  }, 560);
 }

 function tick(now) {
  const rawDt = Math.max(0, now - lastFrame);
  const dt = document.hidden ? 0 : Math.min(rawDt, 2000);
  lastFrame = now;

  if (now >= holdUntil && (imagesReady || elapsed < 1200)) {
   elapsed = Math.min(duration, elapsed + dt);
  }
  const p = Math.min(1, elapsed / duration);
  const step = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
  applyBeat(step);

  if (progressFill) progressFill.style.setProperty('--p', p.toFixed(3));

  if (p >= 1 && pageReady && fontsReady && imagesReady) {
   finish();
   return;
  }
  rafId = requestAnimationFrame(tick);
 }

 if (skipBtn) skipBtn.addEventListener('click', finish, { once: true });
 function visitStep(step) {
  if (finished) return;
  const target = Math.max(0, Math.min(BEATS.length - 1, step));
  elapsed = target * duration / BEATS.length;
  lastFrame = performance.now();
  holdUntil = lastFrame + 1200;
  applyBeat(target);
 }
 stepperNodes.forEach((node, index) => node.addEventListener('click', () => visitStep(index)));
 const storyStage = loader.querySelector('.story-stage');
 let touchStart = null;
 if (storyStage) {
  storyStage.addEventListener('touchstart', event => {
   const touch = event.changedTouches[0];
   touchStart = {x: touch.clientX, y: touch.clientY};
   loader.classList.add('city-touched');
  }, {passive: true});
  storyStage.addEventListener('touchend', event => {
   loader.classList.remove('city-touched');
   if (!touchStart) return;
   const touch = event.changedTouches[0], dx = touch.clientX - touchStart.x, dy = touch.clientY - touchStart.y;
   if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) visitStep(activeStep + (dx < 0 ? 1 : -1));
   touchStart = null;
  }, {passive: true});
  storyStage.addEventListener('touchcancel', () => { touchStart = null; loader.classList.remove('city-touched'); }, {passive: true});
 }
 function onKeyDown(event) {
  if (!finished && event.key === 'Escape') finish();
 }
 document.addEventListener('keydown', onKeyDown);

 applyBeat(0);
 rafId = requestAnimationFrame(tick);
})();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){entry.target.classList.add('is-visible'); observer.unobserve(entry.target);} }), {threshold:0.12});
 document.querySelectorAll('.section-head, .service-grid article, .feature-list article, .steps article, .sketchbook, .solution-panel, .about > div, .contact-copy, .contact-card, .local-inner').forEach(element => { element.classList.add('reveal'); observer.observe(element); });
}
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
form.addEventListener('submit', async event => {
 event.preventDefault();
 const button = form.querySelector('[type="submit"]');
 button.disabled = true; status.textContent = 'Sending your enquiry…';
 try {
  const response = await fetch(form.action, {method: 'POST', body: new URLSearchParams(new FormData(form)), headers: {'Accept': 'application/json'}});
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.message || 'Please try again.');
  form.reset(); status.textContent = 'Thank you! Your enquiry has been sent.';
 } catch (error) { status.textContent = ['Email is currently unavailable. Please email hi@skyladderindia.com.', 'Too many enquiries. Please try again in a little while or email us.', 'The enquiry service is temporarily unavailable. Please email us instead.', 'Please check the form and try again.'].includes(error.message) ? error.message : 'Sorry, we could not send your enquiry. Please try again or email hi@skyladderindia.com.'; }
 finally { button.disabled = false; }
});
document.querySelector('#whatsapp-form').addEventListener('click', () => {
 if (!form.reportValidity()) return;
 const data = new FormData(form);
 const details = [['Company','company'], ['Service interest','service'], ['Business stage','stage'], ['Timeline','timeline'], ['Budget','budget'], ['Found us through','source']].filter(([, key]) => data.get(key)).map(([label, key]) => `\n${label}: ${data.get(key)}`).join('');
 const message = `Hello Skyladder!\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone') || 'Not provided'}${details}\n\n${data.get('message')}`;
 window.open(`https://wa.me/918838365795?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});
document.querySelectorAll('[data-enquire-service]').forEach(link => link.addEventListener('click', () => {
 const service = form.elements.namedItem('service');
 if (service && [...service.options].some(option => option.value === link.dataset.enquireService)) service.value = link.dataset.enquireService;
}));
const chatOpen = document.querySelector('#chat-open');
const chatClose = document.querySelector('#chat-close');
const chatPanel = document.querySelector('#chat-panel');
const chatMessage = document.querySelector('#chat-message');
function toggleChat(open) { chatPanel.hidden = !open; chatOpen.setAttribute('aria-expanded', String(open)); if(open) chatMessage.focus(); else chatOpen.focus(); }
chatOpen.addEventListener('click', () => toggleChat(chatPanel.hidden));
chatClose.addEventListener('click', () => toggleChat(false));
chatPanel.addEventListener('keydown', event => { if(event.key === 'Escape') toggleChat(false); });
document.querySelector('#chat-compose').addEventListener('submit', event => { event.preventDefault(); const message=chatMessage.value.trim(); if(!message) {chatMessage.focus();return;} window.open('https://wa.me/918838365795?text='+encodeURIComponent(message),'_blank','noopener,noreferrer'); });
const workTabs = document.querySelectorAll('.work-tab');
workTabs.forEach(tab => tab.addEventListener('click', () => {
 workTabs.forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed','false'); });
 tab.classList.add('active'); tab.setAttribute('aria-pressed','true');
 document.querySelectorAll('.work-card').forEach(card => {
  const show = tab.dataset.topic === 'all' || card.dataset.topics.split(' ').includes(tab.dataset.topic);
  card.hidden = !show;
  if (show) restartAnimation(card, 'tab-enter');
 });
}));
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const storyObserver = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { entry.target.classList.add('in-view'); storyObserver.unobserve(entry.target); } }), {threshold:0.12});
 document.querySelectorAll('.bridge-visual, .bridge-copy, .work-heading, .work-card').forEach(element => { element.classList.add('story-motion'); storyObserver.observe(element); });
}
if (!matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)').matches) {
 const scenes = [...document.querySelectorAll('.new-hero, .story-bridge, .work-section')];
 let scheduled = false;
 function updateScenes() { scenes.forEach(scene => { const rect=scene.getBoundingClientRect(); const progress=Math.max(-1,Math.min(1,(innerHeight/2-(rect.top+rect.height/2))/(innerHeight+rect.height)*2)); scene.style.setProperty('--scene-progress',progress.toFixed(3)); }); scheduled=false; }
 document.documentElement.classList.add('scroll-motion');
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateScenes)}},{passive:true});
 addEventListener('resize',updateScenes,{passive:true});updateScenes();
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const peopleObserver = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){entry.target.classList.add('visible');peopleObserver.unobserve(entry.target);} }),{threshold:.12}); document.querySelectorAll('.people-card').forEach(card=>{card.classList.add('people-reveal');peopleObserver.observe(card)}); }
(() => {
 const cards=[...document.querySelectorAll('.people-card')];if(cards.length!==3)return;
 const stories=[
  {type:'A RETAIL SHOP',image:'assets/story-retail',lines:['A shop owner begins with handwritten notes and a wish to make customer follow-ups easier.','The owner and a FunTech team member explore a simple way to organise enquiries and connect with customers.','With a clearer process in view, the owner can spend more time serving customers and planning what comes next.']},
  {type:'A NEIGHBOURHOOD BAKERY',image:'assets/story-bakery',lines:['A bakery owner starts the day early, juggling orders, customers and handwritten notes.','The owner and a FunTech team member discuss a simple way to keep orders and enquiries together.','A more organised workflow gives the owner room to focus on the people and products behind the business.']},
  {type:'A SERVICE WORKSHOP',image:'assets/story-service',lines:['A workshop owner manages a busy day of customer visits and service requests on paper.','The owner and a FunTech team member explore an appointment and follow-up tool suited to the workshop.','With a clearer view of the day, the owner can focus on serving customers and growing the business.']},
  {type:'A FURNISHINGS SHOWROOM',image:'assets/story-showroom',lines:['A showroom owner welcomes customers while keeping track of enquiries by hand.','The owner and a FunTech team member discuss a website and a simple way to organise customer enquiries.','A clear digital presence and organised follow-ups can help the owner prepare for the next stage of growth.']}
 ];
 const headings=['Tell us your story','Explore the options','Make your next move'];let last=-1;try{last=Number(sessionStorage.getItem('skyladder-business-story')??-1)}catch(_){}let chosen=Math.floor(Math.random()*stories.length);if(chosen===last)chosen=(chosen+1)%stories.length;
 function showStory(index){const story=stories[index];try{sessionStorage.setItem('skyladder-business-story',String(index))}catch(_){}cards.forEach((card,i)=>{card.querySelector('span').textContent='0'+(i+1)+' / '+story.type;card.querySelector('h3').textContent=headings[i];card.querySelector('p').textContent=story.lines[i];const picture=card.querySelector('.people-picture');const stageImage=story.image+'-'+(i+1)+'.webp';picture.style.backgroundImage='url("'+stageImage+'")';picture.classList.add('story-stage-image');picture.classList.remove('triptych');picture.style.backgroundPosition='center';const image=picture.querySelector('img');if(image)image.hidden=true;});}
 const next=document.querySelector('#next-business-story'), pause=document.querySelector('#pause-business-story'), section=document.querySelector('#business-stories');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=reduced, inView=false, hovering=false, focused=false, timer=null;
 function cancel(){clearTimeout(timer);timer=null}
 const grid=section&&section.querySelector('.people-grid');
 let transitioning=false,overlayTimer=null;
 if(grid){const frame=document.createElement('div');frame.className='story-crossfade-frame';grid.parentNode.insertBefore(frame,grid);frame.appendChild(grid)}
 const imageCache=new Map();
 function prepare(index){if(imageCache.has(index))return imageCache.get(index);const story=stories[index];const promise=Promise.all([1,2,3].map(stage=>new Promise(resolve=>{const image=new Image();image.onload=resolve;image.onerror=resolve;image.src=story.image+'-'+stage+'.webp'})));imageCache.set(index,promise);return promise}
 function loadStories(){showStory(chosen);prepare((chosen+1)%stories.length)}
 if(section && 'IntersectionObserver' in window){const preloadObserver=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){loadStories();preloadObserver.disconnect()}},{rootMargin:'600px'});preloadObserver.observe(section)}else{loadStories()}
 async function advance(){if(transitioning)return;transitioning=true;const target=(chosen+1)%stories.length;await prepare(target);if(!reduced&&grid){const frame=grid.parentElement,previous=grid.cloneNode(true);previous.classList.add('story-previous');previous.setAttribute('aria-hidden','true');previous.removeAttribute('aria-live');frame.appendChild(previous);chosen=target;showStory(chosen);requestAnimationFrame(()=>{previous.classList.add('story-previous-out')});clearTimeout(overlayTimer);overlayTimer=setTimeout(()=>previous.remove(),800)}else{chosen=target;showStory(chosen)}transitioning=false;prepare((chosen+1)%stories.length)}
 function schedule(){cancel();if(!paused&&inView&&!hovering&&!focused&&!document.hidden)timer=setTimeout(async()=>{await advance();schedule()},5000)}
 if(pause){pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Play stories':'Pause stories';pause.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Play stories':'Pause stories';schedule()})}
 if(next)next.addEventListener('click',async()=>{cancel();await advance();schedule()});
 if(section){if(matchMedia('(hover: hover)').matches){section.addEventListener('mouseenter',()=>{hovering=true;cancel()});section.addEventListener('mouseleave',()=>{hovering=false;schedule()})}section.addEventListener('focusin',()=>{focused=true;cancel()});section.addEventListener('focusout',event=>{if(!section.contains(event.relatedTarget)){focused=false;schedule()}});if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()},{threshold:.05});observer.observe(section)}else{inView=true;schedule()}}
 document.addEventListener('visibilitychange',schedule);
})();
(() => {
 const visual=document.querySelector('.hero-visual-new'),img=document.querySelector('#hero-scene-image'),buttons=[...document.querySelectorAll('.hero-switch')],pause=document.querySelector('.hero-switch-pause');if(!visual||!img)return;
 const slides=[{src:'assets/hero-funtech.webp',alt:'Illustration of a FunTech advisor helping a business owner with digital tools',caption:'FUNTECH / DIGITAL SOLUTIONS',top:'FUNTECH',topStrong:'AI & DIGITAL',bottom:'EXPLORE',bottomStrong:'USEFUL TOOLS'},{src:'assets/hero-skyladder.webp',alt:'Illustration of a Skyladder advisor discussing a hiring plan with a business owner',caption:'SKYLADDER / PEOPLE & BUSINESS',top:'SKYLADDER',topStrong:'PEOPLE & HR',bottom:'BUILD',bottomStrong:'THE RIGHT TEAM'},{src:'assets/story-service-2.webp',alt:'Illustration of a FunTech advisor discussing a business idea',caption:'FUNTECH / BUSINESS IDEAS',top:'YOUR IDEA',topStrong:'OUR SUPPORT',bottom:'CREATE',bottomStrong:'A PRACTICAL PLAN'},{src:'assets/story-bakery-2.webp',alt:'Illustration of a FunTech advisor discussing digital tools with a bakery owner',caption:'FUNTECH / SMALL BUSINESS',top:'SMALL BUSINESS',topStrong:'BIG IDEAS',bottom:'PLAN',bottomStrong:'YOUR NEXT STEP'},{src:'assets/story-showroom-2.webp',alt:'Illustration of a FunTech advisor helping a showroom owner explore digital options',caption:'FUNTECH / DIGITAL GROWTH',top:'BETTER TOOLS',topStrong:'FOR YOUR TEAM',bottom:'EXPLORE',bottomStrong:'NEW POSSIBILITIES'}];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let current=0,paused=reduced,timer=null,changeTimer=null,hover=false,focus=false;
 function select(index){clearTimeout(changeTimer);current=index;const slide=slides[index];buttons.forEach((button,i)=>{button.classList.toggle('active',i===index);button.setAttribute('aria-pressed',String(i===index))});img.classList.add('is-changing');changeTimer=setTimeout(()=>{img.srcset=slide.src.replace(/\.webp$/, '-mobile.webp')+' 480w, '+slide.src+' 900w';img.src=slide.src;img.alt=slide.alt;document.querySelector('#hero-scene-caption').textContent=slide.caption;const top=document.querySelector('#hero-note-top'),bottom=document.querySelector('#hero-note-bottom');top.replaceChildren(document.createTextNode(slide.top),document.createElement('br'),Object.assign(document.createElement('strong'),{textContent:slide.topStrong}));bottom.replaceChildren(document.createTextNode(slide.bottom),document.createElement('br'),Object.assign(document.createElement('strong'),{textContent:slide.bottomStrong}));img.classList.remove('is-changing')},reduced?0:320)}
 function schedule(){clearTimeout(timer);if(!paused&&!hover&&!focus&&!document.hidden)timer=setTimeout(()=>{select((current+1)%slides.length);schedule()},5000)}
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{select(i);schedule()}));
 if(pause){function updatePause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play hero illustrations':'Pause hero illustrations')}updatePause();pause.addEventListener('click',()=>{paused=!paused;updatePause();schedule()})}
 if(matchMedia('(hover: hover)').matches){visual.addEventListener('mouseenter',()=>{hover=true;schedule()});visual.addEventListener('mouseleave',()=>{hover=false;schedule()})}visual.addEventListener('focusin',()=>{focus=true;schedule()});visual.addEventListener('focusout',event=>{if(!visual.contains(event.relatedTarget)){focus=false;schedule()}});document.addEventListener('visibilitychange',schedule);
 schedule();
})();
