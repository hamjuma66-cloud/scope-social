/* SCOPE mobile chat keyboard and Market page separation fixes. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
function addStyle(){
 if($('scope-mobile-workspace-final-v1'))return;
 const s=document.createElement('style');s.id='scope-mobile-workspace-final-v1';
 s.textContent=""+
 "@media(max-width:850px){"+
 "body.scope-app #messages #chatThreadView,body.scope-app #messages #aiChatThreadView{position:fixed!important;top:var(--scope-chat-top,190px)!important;left:0!important;right:0!important;bottom:auto!important;width:auto!important;height:calc(var(--scope-visual-height,100dvh) - var(--scope-chat-top,190px) - var(--scope-chat-bottom,76px))!important;min-height:0!important;max-height:none!important;margin:0!important;padding:8px 10px!important;display:flex!important;flex-direction:column!important;gap:6px!important;overflow:hidden!important;overscroll-behavior:contain!important;background:#fff!important;color:#182033!important;z-index:1050!important;box-sizing:border-box!important}"+
 "body.scope-app #messages #chatThreadView.hidden,body.scope-app #messages #aiChatThreadView.hidden{display:none!important}"+
 "body.scope-app #messages #chatThreadView>.split,body.scope-app #messages #aiChatThreadView>.split{position:relative!important;top:auto!important;flex:0 0 auto!important;background:#fff!important;color:#182033!important;border-color:#e1e5eb!important}"+
 "body.scope-app #messages #chatMessages,body.scope-app #messages #aiChatMessages{flex:1 1 0!important;min-height:0!important;height:auto!important;max-height:none!important;overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;background:#fff!important;color:#182033!important}"+
 "body.scope-app #messages #chatThreadView>.inline,body.scope-app #messages #aiChatThreadView>.inline{flex:0 0 auto!important;min-height:46px!important;background:#fff!important}"+
 "body.scope-app #messages #chatThreadView input,body.scope-app #messages #chatThreadView textarea,body.scope-app #messages #aiChatThreadView input,body.scope-app #messages #aiChatThreadView textarea{min-width:0!important;min-height:42px!important;max-height:100px!important;background:#fff!important;color:#182033!important;border:1px solid #cbd2dc!important;font-size:16px!important;line-height:1.35!important;scroll-margin:0!important}"+
 "body.scope-app.scope-chat-keyboard-open{--scope-chat-bottom:0px!important}body.scope-app.scope-chat-keyboard-open #messages #chatThreadView,body.scope-app.scope-chat-keyboard-open #messages #aiChatThreadView{padding-bottom:8px!important}"+
 "body.scope-app.scope-chat-keyboard-open #mobileDock{visibility:hidden!important;pointer-events:none!important}body.scope-app.scope-chat-keyboard-open{overflow:hidden!important}"+
 "}"+
 "body.scope-app #messages #chatThreadView,body.scope-app #messages #aiChatThreadView{background:#fff!important;color:#182033!important}"+
 "body.scope-app #trade .scope-market-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 16px}body.scope-app #trade .scope-market-tab{border:1px solid #d9dee7;border-radius:12px;background:#fff;color:#263247;padding:11px 8px;font-weight:700;font-size:13px}body.scope-app #trade .scope-market-tab.active{background:#f7edcf;border-color:#c69b39;color:#3b2c0d}body.scope-app #trade .scope-market-page{background:#fff;color:#182033;border:1px solid #e1e5eb;border-radius:14px;padding:12px;margin:0 0 16px}body.scope-app #trade .scope-market-page[hidden]{display:none!important}body.scope-app #trade .scope-market-page-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}body.scope-app #trade .scope-market-help{font-size:13px;color:#667085;margin:6px 0 12px}body.scope-app #trade .scope-market-page .card{background:#fff;color:#182033;border-color:#e1e5eb}body.scope-app nav.scope-top-shortcuts [data-scope-shortcut].active{background:#f0c45b!important;color:#142033!important;-webkit-text-fill-color:#142033!important;border:1px solid #f0c45b!important;box-shadow:0 0 0 1px #f0c45b55!important;opacity:1!important}";
 document.head.appendChild(s);const navGuard=document.createElement('style');navGuard.id='scope-chat-header-guard-v2';navGuard.textContent='body.scope-app header.scope-header,body.scope-app nav.scope-top-shortcuts{z-index:1200!important;transform:none!important}';document.head.appendChild(navGuard);
}
function measureChatViewport(){const nav=document.querySelector('nav.scope-top-shortcuts');const head=document.querySelector('header.scope-header');const bottom=Math.max(head?.getBoundingClientRect().bottom||0,nav?.getBoundingClientRect().bottom||0);if(bottom)document.documentElement.style.setProperty('--scope-chat-top',Math.ceil(bottom)+'px');const dock=$('mobileDock'),dockHeight=dock&&getComputedStyle(dock).display!=='none'&&!document.body.classList.contains('scope-chat-keyboard-open')?dock.getBoundingClientRect().height:0;document.documentElement.style.setProperty('--scope-chat-bottom',Math.ceil(dockHeight)+'px');const vv=window.visualViewport;document.documentElement.style.setProperty('--scope-visual-height',(vv?.height||window.innerHeight)+'px')}window.addEventListener('resize',measureChatViewport,{passive:true});window.visualViewport?.addEventListener('resize',measureChatViewport,{passive:true});
async function openNotification(row){if(!row)return;if(row.id)void window.markScopeNotificationRead?.(row.id);const link=String(row.link||'');const post=link.match(/(?:post[:/=?-])([A-Za-z0-9-]+)/i);if(post){window.navigateScope?.('feed');window.scopeOpenPostById?.(post[1]);return}const view=link.match(/(?:#scope=|scope\/)([A-Za-z0-9_-]+)/i);if(view){window.navigateScope?.(view[1]);return}if(row.type==='message'){let peer=row.actor_id;if(!peer&&window.db&&window.currentUser){try{const {data}=await window.db.from('direct_messages').select('sender_id').eq('recipient_id',window.currentUser.id).order('created_at',{ascending:false}).limit(1);peer=data?.[0]?.sender_id}catch(_){}}if(peer){window.navigateScope?.('messages');window.openChatWith?.(peer);return}}if(row.actor_id){window.openScopeProfile?.(row.actor_id);return}window.navigateScope?.('feed')}
function chatKeyboard(){
 const active=()=>!!(($('chatThreadView')&&!$('chatThreadView').classList.contains('hidden'))||($('aiChatThreadView')&&!$('aiChatThreadView').classList.contains('hidden')));
 document.addEventListener('focusin',e=>{
  if(!active()||!e.target.matches('input,textarea,[contenteditable=true]'))return;
  try{e.target.focus({preventScroll:true})}catch(_){}document.body.classList.add('scope-chat-keyboard-open');window.scrollTo({top:0,left:0,behavior:'instant'});
  setTimeout(()=>{const b=$('chatMessages')||$('aiChatMessages');if(b)b.scrollTop=b.scrollHeight},180);
 },true);
 document.addEventListener('focusout',()=>setTimeout(()=>{
  if(!document.activeElement?.matches('input,textarea,[contenteditable=true]')){document.body.classList.remove('scope-chat-keyboard-open');measureChatViewport();}
 },200),true);
 window.visualViewport?.addEventListener('resize',()=>{
  if(!active())return;
  measureChatViewport();const keyboard=window.innerHeight-window.visualViewport.height>140;
  document.body.classList.toggle('scope-chat-keyboard-open',keyboard&&!!document.activeElement?.matches('input,textarea,[contenteditable=true]'));
  const b=$('chatMessages')||$('aiChatMessages');if(b&&keyboard)b.scrollTop=b.scrollHeight;
 },{passive:true});
}
function feedGestures(){
 let y=0,x=0,scroll=0,active=false,peekTimer=0,lastRefresh=0;
 document.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||!$('feed')?.classList.contains('active')){active=false;return}
  active=true;y=e.touches[0].clientY;x=e.touches[0].clientX;scroll=Math.max(window.scrollY,document.documentElement.scrollTop,$('feed')?.scrollTop||0);
 },{passive:true});
 document.addEventListener('touchend',e=>{
  if(!active||!e.changedTouches.length){active=false;return}
  const dy=e.changedTouches[0].clientY-y,dx=e.changedTouches[0].clientX-x;active=false;
  if(Math.abs(dx)>Math.abs(dy)*.8||dy<22)return;
  if(scroll<=1&&dy>=75&&Date.now()-lastRefresh>1800){lastRefresh=Date.now();if(typeof window.refreshSmartFeed==='function')window.refreshSmartFeed();else window.loadFeed?.()}
  else if(scroll>180&&dy>=24){document.body.classList.add('scope-shortcuts-peek');clearTimeout(peekTimer);peekTimer=setTimeout(()=>document.body.classList.remove('scope-shortcuts-peek'),2800)}
 },{passive:true});
 document.addEventListener('touchcancel',()=>{active=false},{passive:true});
}
function marketPages(){
 const root=$('trade');if(!root||root.dataset.scopeMarketPages==='ready')return;
 const form=$('tradeTitle')?.closest('.card'),list=$('tradeApprovedList'),search=$('scopeMarketSearch');
 const listTitle=[...root.querySelectorAll('.split')].find(el=>/Market listings/i.test(el.textContent));
 if(!form||!list||!search||!listTitle)return;
 const head=root.querySelector(':scope > .split'),banner=root.querySelector('.scope-market-banner'),filters=root.querySelector('.toolbar');
 const nav=document.createElement('nav');nav.className='scope-market-tabs';nav.setAttribute('aria-label','Market sections');
 const wrap=document.createElement('div');wrap.className='scope-market-pages';const pages={};
 const defs=[['explore','Explore Market','Browse products, services and businesses.'],['add','Add Product / Service','Create a listing here, separate from browsing.'],['business','Business Storefront','Create or manage a dedicated business profile.'],['mine','My Listings','Track your submitted listings and their review status.']];
 defs.forEach(([key,title,desc])=>{
  const p=document.createElement('section');p.className='scope-market-page';p.id='scopeMarketPage-'+key;
  const bar=document.createElement('div');bar.className='scope-market-page-top';const h=document.createElement('h3');h.textContent=title;
  const close=document.createElement('button');close.type='button';close.className='btn secondary small';close.textContent=key==='explore'?'Close':'← Explore Market';close.onclick=()=>key==='explore'?window.navigateScope?.('feed'):window.scopeMarketShowPage('explore');
  bar.append(h,close);const note=document.createElement('p');note.className='scope-market-help';note.textContent=desc;p.append(bar,note);pages[key]=p;wrap.append(p);
  const tab=document.createElement('button');tab.type='button';tab.className='scope-market-tab';tab.textContent=title;tab.onclick=()=>window.scopeMarketShowPage(key);nav.append(tab);
 });
 if(banner)pages.explore.append(banner);if(filters)pages.explore.append(filters);pages.explore.append(listTitle,search,list);
 const h=form.querySelector('h3');if(h)h.textContent='Product or service details';if($('submitTradeBtn'))$('submitTradeBtn').textContent='Submit Listing for Review';pages.add.append(form);
 const biz=document.createElement('div');biz.className='card';biz.innerHTML='<h3>Business Storefront</h3><p class="scope-market-help">Create or update your public business identity. Your storefront uses SCOPE organization profiles and is separate from individual product listings.</p><label>Business name *</label><input id="scopeStoreName" maxlength="160" placeholder="Registered or trading name"><label>Business description *</label><textarea id="scopeStoreDescription" maxlength="4000" rows="3" placeholder="What does your business offer?"></textarea><div class="two-col"><div><label>Category</label><select id="scopeStoreCategory"><option>Retail</option><option>Food & Hospitality</option><option>Professional Services</option><option>Education</option><option>Technology</option><option>Health</option><option>Creative</option><option>Manufacturing</option><option>Agriculture</option><option>Other</option></select></div><div><label>Country</label><input id="scopeStoreCountry" maxlength="100" value="Kenya"></div></div><label>Website</label><input id="scopeStoreWebsite" type="url" maxlength="500" placeholder="https://example.com"><div class="two-col"><div><label>Business email</label><input id="scopeStoreEmail" type="email" maxlength="200" placeholder="contact@example.com"></div><div><label>Business phone</label><input id="scopeStorePhone" maxlength="60" placeholder="+254..."></div></div><div class="actions"><button type="button" class="btn" onclick="scopeMarketSaveStorefront()">Save Storefront</button><button type="button" class="btn secondary" onclick="scopeMarketOpenOrganizationWorkspace()">Open Organization Workspace</button></div><p id="scopeMarketStorefrontStatus" class="scope-market-help" aria-live="polite">Your storefront details are private until saved to your organization profile.</p>';
 const explore=document.createElement('button');explore.type='button';explore.className='btn secondary small';explore.textContent='Explore Businesses';explore.onclick=()=>window.navigateScope?.('organizations');biz.append(explore);pages.business.append(biz);
 const own=document.createElement('div');own.id='scopeMarketOwnListings';own.innerHTML='<div class="empty">Your listings will appear here.</div>';pages.mine.append(own);
 root.replaceChildren(head,nav,wrap);root.dataset.scopeMarketPages='ready';window.scopeMarketShowPage('explore');
}
window.scopeMarketShowPage=function(key){
 const keys=['explore','add','business','mine'];if(!keys.includes(key))key='explore';
 document.querySelectorAll('.scope-market-tab').forEach((b,i)=>b.classList.toggle('active',keys[i]===key));
 document.querySelectorAll('.scope-market-page').forEach(p=>p.hidden=p.id!=='scopeMarketPage-'+key);
 if(key==='mine')void loadMine();if(key==='business')void loadStorefront();window.scrollTo({top:0,behavior:'smooth'});
};
async function loadStorefront(){
 const status=$('scopeMarketStorefrontStatus');if(!window.db||!window.currentUser){if(status)status.textContent='Sign in to create or manage your business storefront.';return}
 if(status)status.textContent='Loading your storefront…';
 try{const {data,error}=await window.db.from('scope_organization_profiles').select('organization_name,description,category,country,website,contact_email,phone').eq('user_id',window.currentUser.id).maybeSingle();if(error)throw error;
 const v=data||{};const fields={scopeStoreName:v.organization_name,scopeStoreDescription:v.description,scopeStoreCategory:v.category,scopeStoreCountry:v.country||'Kenya',scopeStoreWebsite:v.website,scopeStoreEmail:v.contact_email,scopeStorePhone:v.phone};
 Object.entries(fields).forEach(([id,value])=>{const el=$(id);if(el&&value!==null&&value!==undefined)el.value=value});
 if(status)status.textContent=data?'Your existing business storefront is loaded. Edit the details and save to update it.':'No storefront yet. Complete the details above and save to create one.';
 }catch(e){if(status)status.textContent='Could not load your storefront: '+e.message}
}
window.scopeMarketOpenOrganizationWorkspace=()=>window.navigateScope?.('organizations');
window.scopeMarketSaveStorefront=async function(){
 const status=$('scopeMarketStorefrontStatus');if(!window.db||!window.currentUser){if(status)status.textContent='Sign in before saving a storefront.';return}
 const name=$('scopeStoreName')?.value.trim()||'',description=$('scopeStoreDescription')?.value.trim()||'';
 if(name.length<2||description.length<5){if(status)status.textContent='Enter a business name and a description of at least five characters.';return}
 const args={p_organization_name:name,p_description:description,p_category:$('scopeStoreCategory')?.value||null,p_country:$('scopeStoreCountry')?.value.trim()||null,p_website:$('scopeStoreWebsite')?.value.trim()||null,p_contact_email:$('scopeStoreEmail')?.value.trim()||null,p_phone:$('scopeStorePhone')?.value.trim()||null,p_logo_url:null};
 if(status)status.textContent='Saving your business storefront…';
 try{const {data,error}=await window.db.rpc('scope_create_organization_profile',args);if(error)throw error;if(status)status.textContent='Storefront saved successfully. Your organization workspace is ready.';if(typeof window.notify==='function')window.notify('Business storefront saved.');}catch(e){if(status)status.textContent='Could not save storefront: '+e.message;if(typeof window.notify==='function')window.notify('Could not save storefront: '+e.message,true)}
};
async function loadMine(){
 const box=$('scopeMarketOwnListings');if(!box||!window.db||!window.currentUser)return;
 box.innerHTML='<div class="empty">Loading your listings…</div>';
 try{const {data,error}=await window.db.from('scope_trade_requests').select('id,title,category,price,details,status,created_at').eq('user_id',window.currentUser.id).order('created_at',{ascending:false}).limit(100);if(error)throw error;
 box.innerHTML=(data||[]).map(v=>'<article class="card"><div class="split"><b>'+esc(v.title||'Untitled listing')+'</b><span>'+esc(v.status||'pending')+'</span></div><p>'+esc(v.details||'')+'</p><small>'+esc(v.category||'')+' · '+esc(v.price||'Contact for price')+'</small></article>').join('')||'<div class="empty">No listings yet.</div>';
 }catch(e){box.textContent='Could not load your listings: '+e.message}
}
function init(){addStyle();chatKeyboard();feedGestures();marketPages();measureChatViewport();const bodyObserver=new MutationObserver(measureChatViewport);bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});const originalLoad=window.loadNotifications;if(typeof originalLoad==='function'&&!originalLoad.__scopeTapDestinations){const wrapped=async function(){await originalLoad.apply(this,arguments);const box=$('notificationList');if(!box||!window.db||!window.currentUser)return;const {data}=await window.db.from('notifications').select('*').eq('recipient_id',window.currentUser.id).order('created_at',{ascending:false}).limit(50);const rows=data||[];[...box.querySelectorAll('.notification-item')].forEach((el,i)=>{if(rows[i])el.dataset.scopeNotificationIndex=String(i)});box.onclick=e=>{if(e.target.closest('button'))return;const el=e.target.closest('[data-scope-notification-index]');if(el){const row=rows[Number(el.dataset.scopeNotificationIndex)];if(row)openNotification(row)}}};wrapped.__scopeTapDestinations=true;window.loadNotifications=wrapped;}const observer=new MutationObserver(()=>{if(!$('trade')?.dataset.scopeMarketPages)marketPages()});observer.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();