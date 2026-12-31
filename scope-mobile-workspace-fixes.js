/* SCOPE mobile chat keyboard and Market page separation fixes. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
function addStyle(){
 if($('scope-mobile-workspace-final-v1'))return;
 const s=document.createElement('style');s.id='scope-mobile-workspace-final-v1';
 s.textContent=""+
 "@media(max-width:850px){"+
 "body.scope-app #messages #chatThreadView,body.scope-app #messages #aiChatThreadView{position:fixed!important;top:var(--scope-header-bottom,150px)!important;left:0!important;right:0!important;bottom:var(--scope-dock-height,72px)!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:8px 10px!important;display:flex!important;flex-direction:column!important;gap:6px!important;overflow:hidden!important;overscroll-behavior:contain!important;background:#fff!important;color:#182033!important;z-index:1050!important;box-sizing:border-box!important}"+
 "body.scope-app #messages #chatThreadView.hidden,body.scope-app #messages #aiChatThreadView.hidden{display:none!important}"+
 "body.scope-app #messages #chatThreadView>.split,body.scope-app #messages #aiChatThreadView>.split{position:relative!important;top:auto!important;flex:0 0 auto!important;background:#fff!important;color:#182033!important;border-color:#e1e5eb!important}"+
 "body.scope-app #messages #chatMessages,body.scope-app #messages #aiChatMessages{flex:1 1 0!important;min-height:0!important;height:auto!important;max-height:none!important;overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important;background:#fff!important;color:#182033!important}"+
 "body.scope-app #messages #chatThreadView>.inline,body.scope-app #messages #aiChatThreadView>.inline{flex:0 0 auto!important;min-height:46px!important;background:#fff!important}"+
 "body.scope-app #messages #chatThreadView input,body.scope-app #messages #chatThreadView textarea,body.scope-app #messages #aiChatThreadView input,body.scope-app #messages #aiChatThreadView textarea{min-width:0!important;min-height:42px!important;max-height:100px!important;background:#fff!important;color:#182033!important;border:1px solid #cbd2dc!important;font-size:16px!important;line-height:1.35!important;scroll-margin:0!important}"+
 "body.scope-app.scope-chat-keyboard-open #messages #chatThreadView,body.scope-app.scope-chat-keyboard-open #messages #aiChatThreadView{bottom:0!important;padding-bottom:8px!important}"+
 "body.scope-app.scope-chat-keyboard-open #mobileDock{visibility:hidden!important;pointer-events:none!important}"+
 "}"+
 "body.scope-app #messages #chatThreadView,body.scope-app #messages #aiChatThreadView{background:#fff!important;color:#182033!important}"+
 "body.scope-app nav.scope-top-shortcuts [data-scope-shortcut].active{background:#f0c45b!important;color:#142033!important;-webkit-text-fill-color:#142033!important;border:1px solid #f0c45b!important;box-shadow:0 0 0 1px #f0c45b55!important;opacity:1!important}";
 document.head.appendChild(s);
}
function chatKeyboard(){
 const active=()=>!!(($('chatThreadView')&&!$('chatThreadView').classList.contains('hidden'))||($('aiChatThreadView')&&!$('aiChatThreadView').classList.contains('hidden')));
 document.addEventListener('focusin',e=>{
  if(!active()||!e.target.matches('input,textarea,[contenteditable=true]'))return;
  document.body.classList.add('scope-chat-keyboard-open');
  setTimeout(()=>{const b=$('chatMessages')||$('aiChatMessages');if(b)b.scrollTop=b.scrollHeight},180);
 },true);
 document.addEventListener('focusout',()=>setTimeout(()=>{
  if(!document.activeElement?.matches('input,textarea,[contenteditable=true]'))document.body.classList.remove('scope-chat-keyboard-open');
 },200),true);
 window.visualViewport?.addEventListener('resize',()=>{
  if(!active())return;
  const keyboard=window.innerHeight-window.visualViewport.height>140;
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
 const biz=document.createElement('div');biz.className='card';biz.innerHTML='<h3>Register your business on SCOPE</h3><p>Set up a dedicated business identity, contacts and organization workspace. Business profiles are separate from individual Market listings.</p>';
 const actions=document.createElement('div');actions.className='actions';const create=document.createElement('button');create.type='button';create.className='btn';create.textContent='Create / Manage Storefront';create.onclick=()=>{window.navigateScope?.('organizations');window.openOrganizationCreate?.()};
 const explore=document.createElement('button');explore.type='button';explore.className='btn secondary';explore.textContent='Explore Businesses';explore.onclick=()=>window.navigateScope?.('organizations');actions.append(create,explore);biz.append(actions);pages.business.append(biz);
 const own=document.createElement('div');own.id='scopeMarketOwnListings';own.innerHTML='<div class="empty">Your listings will appear here.</div>';pages.mine.append(own);
 root.replaceChildren(head,nav,wrap);root.dataset.scopeMarketPages='ready';window.scopeMarketShowPage('explore');
}
window.scopeMarketShowPage=function(key){
 const keys=['explore','add','business','mine'];if(!keys.includes(key))key='explore';
 document.querySelectorAll('.scope-market-tab').forEach((b,i)=>b.classList.toggle('active',keys[i]===key));
 document.querySelectorAll('.scope-market-page').forEach(p=>p.hidden=p.id!=='scopeMarketPage-'+key);
 if(key==='mine')void loadMine();window.scrollTo({top:0,behavior:'smooth'});
};
async function loadMine(){
 const box=$('scopeMarketOwnListings');if(!box||!window.db||!window.currentUser)return;
 box.innerHTML='<div class="empty">Loading your listings…</div>';
 try{const {data,error}=await window.db.from('scope_trade_requests').select('id,title,category,price,details,status,created_at').eq('user_id',window.currentUser.id).order('created_at',{ascending:false}).limit(100);if(error)throw error;
 box.innerHTML=(data||[]).map(v=>'<article class="card"><div class="split"><b>'+esc(v.title||'Untitled listing')+'</b><span>'+esc(v.status||'pending')+'</span></div><p>'+esc(v.details||'')+'</p><small>'+esc(v.category||'')+' · '+esc(v.price||'Contact for price')+'</small></article>').join('')||'<div class="empty">No listings yet.</div>';
 }catch(e){box.textContent='Could not load your listings: '+e.message}
}
function init(){addStyle();chatKeyboard();feedGestures();marketPages();const observer=new MutationObserver(()=>{if(!$('trade')?.dataset.scopeMarketPages)marketPages()});observer.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();