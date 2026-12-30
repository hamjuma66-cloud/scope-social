(() => {
  'use strict';
  if (window.__scopeMobileTheaterStabilityV1) return;
  window.__scopeMobileTheaterStabilityV1 = true;
  const style = document.createElement('style');
  style.id = 'scope-mobile-theater-stability-v1';
  style.textContent = '#theater #scopeTheaterCategory:not(.hidden),#theater #scopeTheaterViewer:not(.hidden){display:block!important;position:relative!important;width:100%!important;max-width:100%!important;min-width:0!important;padding:12px!important;margin:10px 0 16px!important;border:1px solid #d2ad55!important;border-radius:16px!important;box-sizing:border-box!important;overflow-x:hidden!important;overflow-y:visible!important;isolation:isolate!important}#theater #scopeTheaterCategory.hidden,#theater #scopeTheaterViewer.hidden{display:none!important}#theater #scopeTheaterCategory *,#theater #scopeTheaterViewer *{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;overflow-wrap:anywhere}#theater #scopeTheaterCategory .scope-th-tools,#theater #scopeTheaterViewer .scope-th-tools{display:flex!important;width:100%!important;max-width:100%!important;flex-wrap:wrap!important;align-items:center!important}#theater #scopeTheaterCategory .scope-th-tools input,#theater #scopeTheaterViewer .scope-th-tools input{flex:1 1 180px!important;width:auto!important;min-width:0!important}#theater #scopeTheaterCategory .scope-th-grid,#theater #scopeTheaterCategory .scope-th-list,#theater #scopeTheaterCategory .scope-th-sport-grid,#theater #scopeTheaterCategory .scope-th-sport-sources,#theater #scopeTheaterCategory .scope-th-photo-grid,#theater #scopeTheaterViewer .scope-th-grid,#theater #scopeTheaterViewer .scope-th-list,#theater #scopeTheaterViewer .scope-th-photo-grid{display:grid!important;width:100%!important;max-width:100%!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}#theater #scopeTheaterCategory img,#theater #scopeTheaterCategory video,#theater #scopeTheaterCategory iframe,#theater #scopeTheaterViewer img,#theater #scopeTheaterViewer video,#theater #scopeTheaterViewer iframe{display:block;max-width:100%!important}#theater #scopeTheaterCategory .scope-th-gallery-stage,#theater #scopeTheaterViewer .scope-th-gallery-stage{width:100%!important;max-width:100%!important;overflow:hidden!important}@media(max-width:430px){#theater #scopeTheaterCategory:not(.hidden),#theater #scopeTheaterViewer:not(.hidden){padding:9px!important}#theater #scopeTheaterCategory .scope-th-grid,#theater #scopeTheaterCategory .scope-th-list,#theater #scopeTheaterCategory .scope-th-sport-grid,#theater #scopeTheaterCategory .scope-th-sport-sources,#theater #scopeTheaterCategory .scope-th-photo-grid,#theater #scopeTheaterViewer .scope-th-grid,#theater #scopeTheaterViewer .scope-th-list,#theater #scopeTheaterViewer .scope-th-photo-grid{grid-template-columns:minmax(0,1fr)!important}}@media(max-width:850px){body.scope-app #messages #chatThreadView:not(.hidden){position:fixed!important;top:var(--scope-chat-top,150px)!important;left:0!important;right:0!important;bottom:var(--scope-chat-bottom,80px)!important;width:100vw!important;height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;padding:0 10px!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;box-sizing:border-box!important;background:var(--panel,#fff)!important;z-index:1100!important}body.scope-app #messages #chatThreadView:not(.hidden)>.split:first-child{flex:0 0 auto!important;position:relative!important;top:auto!important}body.scope-app #messages #chatMessages{flex:1 1 auto!important;min-height:0!important;height:0!important;max-height:none!important;overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important}body.scope-app #messages #chatThreadView>#dmReplyBar,body.scope-app #messages #chatThreadView>#dmAudioPreview,body.scope-app #messages #chatThreadView>.inline:last-child{position:relative!important;bottom:auto!important;flex:0 0 auto!important;width:100%!important;box-sizing:border-box!important;background:var(--panel,#fff)!important}body.scope-app.scope-chat-keyboard-open #messages #chatThreadView:not(.hidden){bottom:0!important;padding-bottom:max(4px,env(safe-area-inset-bottom))!important}}';
  document.head.appendChild(style);

  function measureChatViewport() {
    const thread=document.getElementById('chatThreadView');
    const input=document.getElementById('chatInput');
    const header=document.querySelector('body.scope-app header.scope-header');
    if(!thread||!input||!header)return;
    const vv=window.visualViewport;
    const viewportHeight=vv?vv.height:window.innerHeight;
    const viewportTop=vv?vv.offsetTop:0;
    const keyboardOpen=document.activeElement===input&&(window.innerHeight-viewportHeight-viewportTop)>120;
    const headerBottom=Math.max(0,Math.ceil(header.getBoundingClientRect().bottom));
    const dock=document.querySelector('#mobileDock,.mobile-dock,.bottom-nav');
    const dockHeight=dock&&getComputedStyle(dock).display!=='none'?Math.max(0,Math.ceil(window.innerHeight-dock.getBoundingClientRect().top)):0;
    document.documentElement.style.setProperty('--scope-chat-top',headerBottom+'px');
    document.documentElement.style.setProperty('--scope-chat-bottom',(keyboardOpen?0:dockHeight)+'px');
    document.body.classList.toggle('scope-chat-keyboard-open',keyboardOpen);
    if(keyboardOpen&&window.scrollY>0)window.scrollTo(0,0);
  }
  const input=document.getElementById('chatInput');
  input?.addEventListener('focus',()=>requestAnimationFrame(measureChatViewport));
  input?.addEventListener('blur',()=>requestAnimationFrame(measureChatViewport));
  window.addEventListener('resize',measureChatViewport,{passive:true});
  window.addEventListener('orientationchange',measureChatViewport,{passive:true});
  window.visualViewport?.addEventListener('resize',measureChatViewport,{passive:true});
  window.visualViewport?.addEventListener('scroll',measureChatViewport,{passive:true});
  const chatObserver=new MutationObserver(measureChatViewport);
  if(document.body)chatObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
  measureChatViewport();

  window.scopeRefreshDmReactionBadges=function(messages,box){
    if(!box)return;
    (messages||[]).forEach(message=>{
      const bubble=box.querySelector('[data-message-id="'+CSS.escape(String(message.id))+'"]');
      if(!bubble)return;
      const entry=(typeof dmUserReacts!=='undefined'&&dmUserReacts[message.id])||{};
      const values=Object.values(entry);
      let badge=bubble.querySelector('.message-reaction-summary');
      if(!values.length){badge?.remove();return}
      if(!badge){
        badge=document.createElement('button');badge.type='button';badge.className='message-reaction-summary';
        badge.addEventListener('click',()=>window.showDmReactors?.(message.id));
        const time=bubble.querySelector('.btime');bubble.insertBefore(badge,time||null);
      }
      badge.textContent=[...new Set(values)].join(' ')+' '+values.length;
    });
  };

  const imageObserver='IntersectionObserver'in window?new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const img=entry.target;if(!entry.isIntersecting)return;
      img.decoding='async';img.loading='eager';
      img.fetchPriority=entry.boundingClientRect.top<window.innerHeight?'high':'auto';
      imageObserver.unobserve(img);
    });
  },{rootMargin:'650px 0px',threshold:0.01}):null;
  function prepareImages(root){
    const images=root?.matches?.('img')?[root]:(root?.querySelectorAll?root.querySelectorAll('img'):[]);
    images.forEach(img=>{
      if(img.dataset.scopeMobilePriority==='1')return;
      if(img.closest('header,.avatar,.scope-avatar,.scope-ai-brand-avatar,#imageLightbox,.reel-video-wrap,.scope-profile-header'))return;
      img.dataset.scopeMobilePriority='1';img.decoding='async';img.fetchPriority='auto';
      if(!img.hasAttribute('loading'))img.loading='lazy';
      imageObserver?.observe(img);
    });
  }
  prepareImages(document);
  if(imageObserver&&document.documentElement){
    const imageMutationObserver=new MutationObserver(records=>records.forEach(record=>record.addedNodes?.forEach(node=>{if(node.nodeType===1)prepareImages(node)})));
    imageMutationObserver.observe(document.documentElement,{subtree:true,childList:true});
  }

  const theater=document.getElementById('theater');
  if(theater){
    const theaterObserver=new MutationObserver(()=>{
      ['scopeTheaterCategory','scopeTheaterViewer'].forEach(id=>{
        const root=document.getElementById(id);
        if(!root||root.classList.contains('hidden'))return;
        root.style.maxWidth='100%';root.style.minWidth='0';root.style.boxSizing='border-box';
      });
      prepareImages(theater);
    });
    theaterObserver.observe(theater,{subtree:true,childList:true});
  }
})();