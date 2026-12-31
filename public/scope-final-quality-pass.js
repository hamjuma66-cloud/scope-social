/* SCOPE final pre-submission quality pass — UI repairs and dedicated scenery discovery pages. */
(function () {
  'use strict';
  if (window.__scopeFinalQualityPassV1) return;
  window.__scopeFinalQualityPassV1 = true;
  const $ = id => document.getElementById(id);
  const css = [
    '@media(max-width:850px){body.scope-app header.scope-header{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100vw!important;max-width:100vw!important;margin:0!important;border-radius:0!important;z-index:1200!important}body.scope-app main{padding-top:var(--scope-header-bottom,120px)!important;padding-bottom:calc(var(--scope-dock-height,76px) + 20px)!important}}',
    'body.scope-app #mobileDock{position:fixed!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;z-index:1250!important;padding-bottom:env(safe-area-inset-bottom,0px)!important}',
    'body.scope-app #chatThreadView>.split,body.scope-app #chatThreadView>.chat-thread-header,body.scope-app #chatThreadView #chatThreadHeader{position:sticky!important;top:0!important;z-index:8!important;background:#fff!important;color:#172033!important}',
    'body.scope-app #chatThreadView:not(.hidden){display:flex!important;flex-direction:column!important;min-width:0!important;min-height:calc(100dvh - var(--scope-header-bottom,120px) - var(--scope-dock-height,76px) - 16px)!important;overflow:visible!important;background:#fff!important;color:#172033!important}',
    'body.scope-app #chatThreadView>.split{display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;min-height:66px!important;margin:0 0 10px!important;padding:10px 12px!important;border:1px solid #d7dee8!important;border-bottom:2px solid #d2ad55!important;border-radius:12px!important;background:#fff!important;color:#172033!important}',
    'body.scope-app #chatThreadView #chatHeaderName,body.scope-app #chatThreadView #chatHeaderStatus,body.scope-app #chatThreadView #chatHeaderName~div{color:#172033!important}',
    'body.scope-app #chatThreadView #chatMessages{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:180px!important;overflow-y:auto!important;padding:12px!important;border:1px solid #e1e7ee!important;border-radius:12px!important;background:#f8fafc!important}',
    '#scopeTheaterHome .scope-scenery-launch{grid-column:1/-1!important}',

    'body.scope-app #chatMessages .bubble,body.scope-app .chat-thread .bubble,body.scope-app #communityChatList .bubble,body.scope-app #communityDiscussionList .bubble{max-width:min(78vw,520px)!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important;word-break:break-word!important;line-height:1.48!important;padding:9px 12px 16px!important;margin:4px 0 8px!important}',
    'body.scope-app #chatMessages .bubble.theirs,body.scope-app .chat-thread .bubble.theirs,body.scope-app #communityChatList .bubble.theirs,body.scope-app #communityDiscussionList .bubble.theirs{background:#eef2f6!important;color:#172033!important;border:1px solid #d5dde7!important}',
    'body.scope-app #chatMessages .bubble.mine,body.scope-app .chat-thread .bubble.mine,body.scope-app #communityChatList .bubble.mine,body.scope-app #communityDiscussionList .bubble.mine{background:#173653!important;color:#fff!important;border:1px solid #2c587b!important}',
    'body.scope-app #chatMessages .bubble *,body.scope-app .chat-thread .bubble *,body.scope-app #communityChatList .bubble *,body.scope-app #communityDiscussionList .bubble *{color:inherit!important;-webkit-text-fill-color:currentColor!important}',
    'body.scope-app .scope-editbox .scope-comment{background:#123b67!important;color:#fff!important;border:0!important;border-radius:12px 12px 12px 3px!important;max-width:min(82vw,560px)!important;padding:9px 12px 12px!important;margin:7px 0 10px!important;line-height:1.45!important;box-shadow:none!important}',
    'body.scope-app .scope-editbox .scope-comment *{color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#scopeFocusedCommentsOverlay.open{position:fixed!important;left:0!important;right:0!important;top:var(--scope-header-bottom,120px)!important;bottom:max(var(--scope-dock-height,76px),64px)!important;z-index:1100!important;display:flex!important;visibility:visible!important;opacity:1!important;transform:none!important;background:#fff!important;color:#172033!important;overflow:hidden!important;pointer-events:auto!important}',
    /* Full-page profile and status surfaces must begin after BOTH halves of the
       top navigation block and finish above the fixed bottom dock. */
    '#scopeProfileModal.open,#statusViewModal.open{position:fixed!important;inset:var(--scope-header-bottom,120px) 0 var(--scope-dock-height,76px)!important;width:100%!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;z-index:1100!important;display:flex!important;align-items:stretch!important;justify-content:stretch!important;overflow:hidden!important;transform:none!important}',
    '#scopeProfileModal.open>.scope-modal-inner,#statusViewModal.open>.scope-modal-inner{width:100%!important;max-width:none!important;height:100%!important;min-height:0!important;max-height:100%!important;margin:0!important;border-radius:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;box-sizing:border-box!important}',
    '#scopeFocusedCommentsOverlay .scope-focused-comments-top{flex:0 0 48px!important;min-height:48px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;background:#fff!important;color:#172033!important;border:0!important;box-shadow:none!important}',
    '#scopeFocusedCommentsOverlay #scopeFocusedCommentsStage{display:flex!important;flex:1 1 auto!important;min-height:0!important;height:auto!important;overflow-y:auto!important;visibility:visible!important;opacity:1!important;background:#fff!important;color:#172033!important}',
    '#scopeFocusedCommentsOverlay #scopeFocusedCommentsStage>*{visibility:visible!important;opacity:1!important}',
    '#scopeFocusedCommentsOverlay .scope-editbox[id^="scope-comments-"]{display:block!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important;overflow:visible!important}',
    'body.scope-app #trade,body.scope-app #market{padding-bottom:calc(var(--scope-dock-height,76px) + 30px)!important;min-height:calc(100dvh - var(--scope-header-bottom,120px))!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}',
    'body.scope-app #reelsList .reel-video-wrap video{width:100%!important;max-height:76dvh!important;object-fit:contain!important}',
    '.scope-final-reel-tools{position:absolute!important;top:10px!important;right:10px!important;z-index:6!important;display:flex!important;gap:7px!important;align-items:center!important}',
    '.scope-final-reel-tools button,.scope-final-reel-tools a{display:grid!important;place-items:center!important;min-width:36px!important;width:36px!important;height:36px!important;border:1px solid #ffffff66!important;border-radius:50%!important;background:#07111dcc!important;color:#fff!important;font-size:17px!important;text-decoration:none!important}',
    '.scope-final-reel-error{position:absolute!important;inset:0!important;z-index:5!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-direction:column!important;gap:9px!important;background:#05080dcc!important;color:#fff!important;text-align:center!important;padding:20px!important}',
    '.scope-final-reel-error button{border:1px solid #e9b94e!important;border-radius:20px!important;background:#e9b94e!important;color:#172033!important;padding:8px 14px!important;font-weight:800!important}',
    '#scopeCreatorEarningsQuick{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:12px 0!important;padding:14px!important;border:1px solid #d5b15c!important;border-radius:14px!important;background:linear-gradient(135deg,#fffdf5,#fff)!important;color:#172033!important}',
    '#scopeCreatorEarningsQuick strong{display:block!important;color:#172033!important;font-size:22px!important;line-height:1.2!important}',
    '#scopeCreatorEarningsPage{position:fixed!important;inset:var(--scope-header-bottom,64px) 0 var(--scope-dock-height,72px)!important;z-index:1185!important;display:none;flex-direction:column!important;overflow:hidden!important;background:#fff!important;color:#172033!important}',
    '#scopeCreatorEarningsPage.active{display:flex!important}',
    '#scopeCreatorEarningsPage .scope-earnings-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;padding:14px!important;border-bottom:1px solid #e2e8f0!important;background:#fff!important}',
    '#scopeCreatorEarningsPage .scope-earnings-content{flex:1 1 auto!important;min-height:0!important;overflow:auto!important;padding:14px 14px 28px!important;background:#fff!important;color:#172033!important}',
    '#scopeCreatorEarningsPage .card{background:#fff!important;color:#172033!important;border:1px solid #e2e8f0!important}',
    '#scopeCreatorEarningsPage h2,#scopeCreatorEarningsPage h3,#scopeCreatorEarningsPage h4,#scopeCreatorEarningsPage b{color:#172033!important}',
    '#scopeCreatorEarningsPage .scope-mini,#scopeCreatorEarningsPage .sub{color:#64748b!important}',
    '#scopeCreatorEarningsPage input,#scopeCreatorEarningsPage select{background:#fff!important;color:#172033!important;border:1px solid #cbd5e1!important}',
    '#scopeTheaterHome .scope-scenery-launch{margin:18px 0 10px!important;padding:14px 0!important;border-top:1px solid #e6eaf0!important}',
    '#scopeTheaterHome .scope-scenery-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-top:12px!important}',
    '#scopeTheaterHome .scope-scenery-card{display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;padding:13px!important;border:1px solid #d8e0e9!important;border-radius:13px!important;background:#fff!important;color:#172033!important;text-align:left!important}',
    '#scopeTheaterHome .scope-scenery-card .scope-scenery-icon{font-size:28px!important;flex:0 0 auto!important}',
    '#scopeTheaterHome .scope-scenery-card b{display:block!important;color:#172033!important}#scopeTheaterHome .scope-scenery-card small{display:block!important;color:#64748b!important;line-height:1.35!important}',
    '.scope-scenery-page{position:fixed!important;inset:var(--scope-header-bottom,64px) 0 var(--scope-dock-height,72px)!important;z-index:1185!important;display:none;flex-direction:column!important;overflow:hidden!important;background:#fff!important;color:#172033!important}.scope-scenery-page.active{display:flex!important}',
    '.scope-scenery-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;padding:12px 14px!important;border-bottom:1px solid #e2e8f0!important;background:#fff!important;color:#172033!important}.scope-scenery-head h2{font-size:19px!important;margin:0!important;color:#172033!important}',
    '.scope-scenery-head .scope-scenery-head-actions{display:flex!important;gap:7px!important}.scope-scenery-head button{white-space:nowrap!important}',
    '.scope-scenery-content{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding:14px 14px 26px!important;-webkit-overflow-scrolling:touch!important;background:#fff!important}',
    '.scope-scenery-content input{background:#fff!important;color:#172033!important;border:1px solid #cbd5e1!important}',
    '.scope-scenery-quick{display:flex!important;flex-wrap:wrap!important;gap:7px!important;margin:10px 0 16px!important}.scope-scenery-quick button{border:1px solid #d8e0e9!important;border-radius:20px!important;background:#f8fafc!important;color:#172033!important;padding:7px 11px!important}',
    '.scope-scenery-results{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:11px!important;margin-top:14px!important}',
    '.scope-scenery-result{display:block!important;min-width:0!important;overflow:hidden!important;border:1px solid #e2e8f0!important;border-radius:12px!important;background:#fff!important;color:#172033!important;text-decoration:none!important}.scope-scenery-result img{display:block!important;width:100%!important;aspect-ratio:4/3!important;object-fit:cover!important;background:#edf2f7!important}',
    '.scope-scenery-result b{display:block!important;padding:8px 9px 2px!important;color:#172033!important;font-size:13px!important;line-height:1.3!important}.scope-scenery-result small{display:block!important;padding:0 9px 9px!important;color:#64748b!important;font-size:10px!important;line-height:1.35!important}',
    '@media(max-width:420px){#scopeTheaterHome .scope-scenery-grid,.scope-scenery-results{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}.scope-scenery-head{padding:10px!important}.scope-scenery-head h2{font-size:16px!important}.scope-scenery-head-actions button{padding:6px 8px!important;font-size:11px!important}}',
    '#scopeTheaterHome .scope-football-launch{margin:18px 0 10px!important;padding:14px 0!important;border-top:1px solid #e6eaf0!important}',
        '#scopeTheaterHome .scope-football-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-top:12px!important}',
        '#scopeTheaterHome .scope-football-card{display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;padding:13px!important;border:1px solid #d8e0e9!important;border-radius:13px!important;background:#fff!important;color:#172033!important;text-align:left!important}',
        '.scope-football-page{position:fixed!important;inset:var(--scope-header-bottom,64px) 0 var(--scope-dock-height,72px)!important;z-index:1185!important;display:none;flex-direction:column!important;overflow:hidden!important;background:#fff!important;color:#172033!important}.scope-football-page.active{display:flex!important}',
        '.scope-football-page{padding:0!important;margin:0!important;border-radius:0!important}',
        '.scope-football-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;padding:12px 14px!important;border-bottom:1px solid #e2e8f0!important;background:#fff!important}.scope-football-head h2{font-size:18px!important;margin:3px 0!important;color:#172033!important}',
        '.scope-football-content{flex:1 1 auto!important;min-height:0!important;overflow:auto!important;padding:14px 14px 26px!important;background:#fff!important;color:#172033!important}',
        '.scope-football-status{margin:14px 0!important;padding:14px!important;border-left:3px solid #d5b15c!important;background:#f8fafc!important;color:#172033!important;line-height:1.55!important}',
        '.scope-football-action{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:40px!important;padding:9px 14px!important;border-radius:10px!important;background:#14243b!important;color:#fff!important;font-weight:700!important}',
        '.scope-football-launch{margin:18px 0 8px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:inherit!important}',
                '.scope-football-launch h3{margin:10px 0 4px!important;color:inherit!important}',
                '.scope-football-launch .scope-football-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;margin-top:12px!important}',
                '.scope-football-launch .scope-football-card{display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;padding:13px!important;border:0!important;border-radius:12px!important;background:#173653!important;color:#fff!important;text-align:left!important;box-shadow:none!important}',
                '.scope-football-page .scope-football-refresh{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:40px!important;padding:9px 14px!important;border:0!important;border-radius:10px!important;background:#14243b!important;color:#fff!important;font-weight:700!important}',
                '.scope-football-fixtures-list{display:grid!important;gap:10px!important;margin:14px 0!important}',
                '.scope-football-match{padding:12px!important;border:0!important;border-radius:12px!important;background:#173653!important;color:#f8fafc!important;box-shadow:none!important}',
                '.scope-football-match-meta{margin-bottom:8px!important;color:#e9c66f!important;font-size:12px!important;font-weight:700!important}',
                '.scope-football-match-score{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;align-items:center!important;gap:10px!important;color:#fff!important;font-weight:600!important}',
                '.scope-football-match-score span:last-child{text-align:right!important}',
                '.scope-football-match-score b{font-size:16px!important;white-space:nowrap!important}',
                '.scope-football-match[data-live=true]{outline:1px solid #d5b15c!important}',
    'body.scope-app #mobileDock{position:fixed!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;max-width:none!important;border-radius:0!important;z-index:1250!important}',
    'body.scope-app #mobileDock>button:last-child{display:flex!important;visibility:visible!important;opacity:1!important;flex:1 1 0!important;align-items:center!important;justify-content:center!important;gap:4px!important;pointer-events:auto!important}',
        'body.scope-app #mobileDock>button:last-child span{display:inline!important;visibility:visible!important}',
        'body.scope-app #appSidebar{top:var(--scope-header-bottom,64px)!important;bottom:var(--scope-dock-height,72px)!important;z-index:1210!important}',
        'body.scope-app #appSidebar.open{transform:translateX(0)!important;visibility:visible!important;pointer-events:auto!important}',
        'body.scope-app .sidebar-backdrop.open{display:block!important;top:var(--scope-header-bottom,64px)!important;bottom:var(--scope-dock-height,72px)!important;z-index:1190!important}',
        'body.scope-app header.scope-header{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100vw!important;max-width:none!important;border-radius:0!important;z-index:1200!important;transform:none!important}',
        'body.scope-app header.scope-header .scope-top-shortcuts{overflow:hidden!important;transition:none!important;will-change:height,opacity,transform;transform-origin:top center}',
        'body.scope-app header.scope-header .scope-top-shortcuts{backface-visibility:hidden!important;contain:layout paint!important}',
    'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay:not(.hidden),body.scope-app #scopeTheaterViewer.scope-theater-page-overlay:not(.hidden){position:fixed!important;inset:var(--scope-header-bottom,64px) 0 var(--scope-dock-height,72px)!important;z-index:1190!important;display:block!important;overflow-y:auto!important;overflow-x:hidden!important;padding:14px 14px 26px!important;background:#fff!important;color:#172033!important;box-sizing:border-box!important;border:0!important;border-radius:0!important}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay:not(.hidden) *,body.scope-app #scopeTheaterViewer.scope-theater-page-overlay:not(.hidden) *{max-width:100%}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay .split,body.scope-app #scopeTheaterViewer.scope-theater-page-overlay .split{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:9px!important;flex-wrap:wrap!important;margin-bottom:12px!important;padding:8px 0 12px!important;border-bottom:1px solid #e2e8f0!important;background:#fff!important}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay .scope-theater-sources,body.scope-app #scopeTheaterViewer.scope-theater-page-overlay .scope-theater-sources{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))!important;gap:12px!important}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay .scope-theater-source,body.scope-app #scopeTheaterViewer.scope-theater-page-overlay .scope-theater-source{background:#fff!important;color:#172033!important;border:1px solid #e2e8f0!important}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay .scope-theater-source p,body.scope-app #scopeTheaterViewer.scope-theater-page-overlay .scope-theater-source p{color:#475569!important}',
        'body.scope-app #scopeTheaterCategory.scope-theater-page-overlay [data-scope-theater-close],body.scope-app #scopeTheaterViewer.scope-theater-page-overlay [data-scope-theater-close]{white-space:nowrap!important}'
  ].join('\n');
  const st=document.createElement('style');st.id='scope-final-quality-pass-v2-style';st.textContent=css;document.head.appendChild(st);

  function syncViewportVars(){
    const h=document.querySelector('body.scope-app header.scope-header'),d=$('mobileDock');
    const nav=h?.nextElementSibling?.matches('.scope-top-shortcuts')?h.nextElementSibling:h?.querySelector('.scope-top-shortcuts');
    const logoBottom=h?Math.ceil(h.getBoundingClientRect().bottom):56;
    document.documentElement.style.setProperty('--scope-logo-bottom',logoBottom+'px');
    let navBottom=logoBottom;
    if(nav&&h&&window.matchMedia('(max-width:850px)').matches){
      /* The shortcut row is the second half of the top navigation block.
         Anchor it immediately under the fixed logo bar and reserve its full,
         currently visible height before any page content begins. */
      nav.style.setProperty('position','fixed','important');
      nav.style.setProperty('top',logoBottom+'px','important');
      nav.style.setProperty('left','calc(50% - 50vw)','important');
      nav.style.setProperty('right','auto','important');
      nav.style.setProperty('width','100vw','important');
      nav.style.setProperty('max-width','100vw','important');
      nav.style.setProperty('margin','0','important');
      nav.style.setProperty('z-index','1199','important');
      nav.style.setProperty('transform','none','important');
      navBottom=logoBottom+Math.ceil(nav.getBoundingClientRect().height);
    }else if(nav){
      navBottom=Math.ceil(nav.getBoundingClientRect().bottom);
    }
    const topBoundary=Math.max(logoBottom,navBottom);
    document.documentElement.style.setProperty('--scope-header-bottom',topBoundary+'px');
    const main=document.querySelector('body.scope-app main');
    if(main){
      const mainPosition=getComputedStyle(main).position;
      const contentStart=topBoundary+14;
      /* Fixed mobile workspaces need a real top boundary so their scroll viewport
         remains bounded between the header and dock. Normal-flow workspaces use
         margin-top for the same clearance without creating an overlay. */
      if(mainPosition==='fixed'||mainPosition==='absolute'){
        main.style.setProperty('top',contentStart+'px','important');
        main.style.setProperty('margin-top','0','important');
      }else{
        main.style.setProperty('top','auto','important');
        main.style.setProperty('margin-top',contentStart+'px','important');
      }
      main.style.setProperty('padding-top','0','important');
    }
    if(d)document.documentElement.style.setProperty('--scope-dock-height',Math.max(64,Math.ceil(d.getBoundingClientRect().height))+'px');
  }
  syncViewportVars();window.addEventListener('resize',syncViewportVars,{passive:true});
  if('ResizeObserver'in window){const ro=new ResizeObserver(syncViewportVars);const h=document.querySelector('header.scope-header'),nav=h?.nextElementSibling?.matches('.scope-top-shortcuts')?h.nextElementSibling:null,d=$('mobileDock');if(h)ro.observe(h);if(nav)ro.observe(nav);if(d)ro.observe(d)}

  function fixCommentsOverlay(){
    const overlay=$('scopeFocusedCommentsOverlay');if(!overlay||!overlay.classList.contains('open'))return;
    if(overlay.parentElement!==document.body)document.body.appendChild(overlay);
    syncViewportVars();
    [['position','fixed'],['left','0'],['right','0'],['top','var(--scope-header-bottom,120px)'],['bottom','max(var(--scope-dock-height,76px),64px)'],['z-index','1100'],['display','flex'],['visibility','visible'],['opacity','1'],['background','#fff'],['color','#172033']].forEach(([k,v])=>overlay.style.setProperty(k,v,'important'));
    const stage=$('scopeFocusedCommentsStage');
    if(stage)[['display','flex'],['flex','1 1 auto'],['min-height','0'],['overflow-y','auto'],['visibility','visible'],['opacity','1']].forEach(([k,v])=>stage.style.setProperty(k,v,'important'));
    const panel=overlay.querySelector('.scope-editbox[id^="scope-comments-"]');
    if(panel){panel.classList.remove('hidden');panel.style.setProperty('display','block','important');panel.style.setProperty('visibility','visible','important');panel.style.setProperty('opacity','1','important')}
  }
  function patchReplyButtons(root){
    (root||document).querySelectorAll('.comment-actions button').forEach(button=>{
      if(button.dataset.scopeReplyPatched==='1')return;
      const onclick=button.getAttribute('onclick')||'';
      if(!onclick.includes('replyToComment(')||!onclick.includes('scopeJsArg'))return;
      const comment=button.closest('.scope-comment'),panel=button.closest('[id^="scope-comments-"]');if(!comment||!panel)return;
      const raw=comment.getAttribute('ontouchstart')||comment.getAttribute('onmousedown')||'';
      const match=raw.match(/scopeCommentHoldStart\(this,\s*'([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'([^']+)'\)/);
      if(!match)return;
      const commentId=match[1],domId=panel.id.slice('scope-comments-'.length);
      const handle=comment.querySelector('.inline b,.comment-head b,.comment-header b')?.textContent?.trim()||'member';
      button.removeAttribute('onclick');
      button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(typeof window.replyToComment==='function')window.replyToComment(domId,handle,commentId)});
      button.dataset.scopeReplyPatched='1';
    });
  }

  function repairReel(video){
    if(!video||video.dataset.scopeFinalReelReady==='1')return;video.dataset.scopeFinalReelReady='1';
    video.controls=true;video.setAttribute('controls','');video.setAttribute('playsinline','');video.preload='none';
    const wrap=video.closest('.reel-video-wrap');if(!wrap)return;
    let tools=wrap.querySelector('.scope-final-reel-tools');
    if(!tools){
      tools=document.createElement('div');tools.className='scope-final-reel-tools';
      const speed=document.createElement('button');speed.type='button';speed.textContent='1×';speed.title='Playback speed';
      speed.addEventListener('click',()=>{const rates=[1,1.25,1.5,2],next=rates[(rates.indexOf(video.playbackRate)+1)%rates.length];video.playbackRate=next;speed.textContent=next+'×'});
      const dl=document.createElement('a');dl.textContent='↓';dl.title='Download Reel';dl.setAttribute('aria-label','Download Reel');dl.target='_blank';dl.rel='noopener';
      dl.addEventListener('click',()=>{const src=video.currentSrc||video.src||video.dataset.src;if(src)dl.href=src});
      tools.append(speed,dl);wrap.appendChild(tools);
    }
    const showError=()=>{if(wrap.querySelector('.scope-final-reel-error'))return;const layer=document.createElement('div');layer.className='scope-final-reel-error';const msg=document.createElement('div');msg.textContent='This Reel could not load.';const retry=document.createElement('button');retry.type='button';retry.textContent='Tap to retry';retry.addEventListener('click',()=>{layer.remove();video.pause();const src=video.dataset.src||video.currentSrc||video.src;if(src){video.src=src;video.load();video.play().catch(()=>{})}});layer.append(msg,retry);wrap.appendChild(layer)};
    video.addEventListener('error',showError);video.addEventListener('stalled',()=>{if(video.readyState===0)showError()});video.addEventListener('loadeddata',()=>wrap.querySelector('.scope-final-reel-error')?.remove());
    /* Reel visibility, lazy loading and playback are owned by bindReelsAutoplay. */
  }
  function scanReels(root){(root||document).querySelectorAll('#reelsList video.reel-autoplay-video').forEach(repairReel)}

  function ensureCreatorEarnings(){
    const studio=$('creatorStudio'),dash=$('dashboard');if(!studio||!dash)return;
    let page=$('scopeCreatorEarningsPage');
    if(!page){page=document.createElement('section');page.id='scopeCreatorEarningsPage';page.className='section scope-view';page.innerHTML='<div class="scope-earnings-head"><div><span class="badge">CREATOR FINANCE</span><h2 style="margin:4px 0">Earnings & payouts</h2></div><button class="btn secondary small" type="button" id="scopeCreatorEarningsClose">✕ Close</button></div><div class="scope-earnings-content"><div class="card"><h3>💰 Your earnings</h3><div id="scopeCreatorEarningsPageValue" class="section-title">Loading earnings…</div><p class="scope-mini">Recorded SCOPE creator earnings. Eligibility and payment checks still apply.</p></div><div id="scopeCreatorPayoutMount"></div></div>';dash.appendChild(page);page.querySelector('#scopeCreatorEarningsClose').addEventListener('click',()=>{if(window.scopeUnifiedRoute)window.scopeUnifiedRoute('creatorStudio');else window.navigateScope?.('creatorStudio')})}
    const summary=$('creatorEarningsSummary'),card=summary?.closest('.card'),mount=$('scopeCreatorPayoutMount');if(card&&mount&&card.parentElement!==mount)mount.appendChild(card);
    const header=studio.querySelector(':scope > .split');let quick=$('scopeCreatorEarningsQuick');
    if(!quick){quick=document.createElement('div');quick.id='scopeCreatorEarningsQuick';quick.innerHTML='<div><span class="scope-mini">Your earnings</span><strong id="scopeCreatorEarningsQuickValue">Loading…</strong><span class="scope-mini">Recorded creator earnings</span></div><button class="btn secondary small" type="button" id="scopeCreatorEarningsOpen">View details</button>';if(header)header.insertAdjacentElement('afterend',quick);else studio.prepend(quick);quick.querySelector('#scopeCreatorEarningsOpen').addEventListener('click',()=>{const v=$('creatorEarningsSummary')?.textContent||'No earnings recorded yet.';$('scopeCreatorEarningsPageValue').textContent=v;(window.scopeUnifiedRoute?window.scopeUnifiedRoute('scopeCreatorEarningsPage'):window.navigateScope?.('scopeCreatorEarningsPage'))})}
    const sync=()=>{const v=summary?.textContent?.trim()||'No earnings recorded yet.';const q=$('scopeCreatorEarningsQuickValue'),p=$('scopeCreatorEarningsPageValue');if(q)q.textContent=v.replace('Earnings are never guaranteed.','').trim();if(p)p.textContent=v};
    sync();if(summary&&!summary.dataset.scopeEarningsObserver){summary.dataset.scopeEarningsObserver='1';new MutationObserver(sync).observe(summary,{childList:true,characterData:true,subtree:true})}
  }

  const scenery=[
    {key:'beaches',title:'Beaches',icon:'🏖️',desc:'Coastlines, islands and turquoise waters.',examples:['Diani Beach, Kenya','Zanzibar, Tanzania','Maldives','Seychelles']},
    {key:'mountains',title:'Mountains',icon:'🏔️',desc:'Peaks, ranges, trails and alpine landscapes.',examples:['Mount Kenya','Kilimanjaro, Tanzania','Swiss Alps','Himalayas']},
    {key:'waterfalls',title:'Waterfalls',icon:'💧',desc:'Waterfalls, cascades and river scenery.',examples:['Thomson Falls, Kenya','Victoria Falls','Murchison Falls, Uganda','Iguazu Falls']},
    {key:'cities',title:'Cities',icon:'🌆',desc:'City skylines, streets, landmarks and architecture.',examples:['Nairobi, Kenya','Cape Town, South Africa','Tokyo, Japan','Paris, France']}
  ];
  function createSceneryPage(item){
    const id='scopeScenery'+item.key[0].toUpperCase()+item.key.slice(1);let page=$(id);if(page)return page;
    page=document.createElement('section');page.id=id;page.className='section scope-view scope-scenery-page';
    page.innerHTML='<div class="scope-scenery-head"><div><span class="scope-mini">THEATER & SCENERIES</span><h2>'+item.icon+' '+item.title+'</h2></div><div class="scope-scenery-head-actions"><button class="btn secondary small" type="button" data-scenery-back>← Home</button><button class="btn secondary small" type="button" data-scenery-close>✕</button></div></div><div class="scope-scenery-content"><p class="sub">'+item.desc+' Search by country, region, city or exact place. Each search opens a separate results page.</p><form class="scope-scenery-search"><input name="place" placeholder="Search '+item.title.toLowerCase()+' by country or place…" autocomplete="off" required><button class="btn" type="submit">Search '+item.title+'</button></form><div class="scope-scenery-quick"></div><p class="scope-mini">Explore examples</p></div>';
    $('dashboard')?.appendChild(page);
    page.querySelectorAll('[data-scenery-back],[data-scenery-close]').forEach(b=>b.addEventListener('click',()=>{if(window.scopeUnifiedRoute)window.scopeUnifiedRoute('theater');else window.navigateScope?.('theater')}));
    page.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const q=page.querySelector('input[name="place"]').value.trim();if(q)openScenerySearch(item.key,q)});
    const quick=page.querySelector('.scope-scenery-quick');item.examples.forEach(example=>{const b=document.createElement('button');b.type='button';b.textContent=example;b.addEventListener('click',()=>openScenerySearch(item.key,example));quick.appendChild(b)});
    return page;
  }
  function ensureSceneryPages(){
    scenery.forEach(createSceneryPage);const dash=$('dashboard');if(!dash)return;
    let search=$('scopeScenerySearchPage');
    if(!search){search=document.createElement('section');search.id='scopeScenerySearchPage';search.className='section scope-view scope-scenery-page';search.innerHTML='<div class="scope-scenery-head"><div><span class="scope-mini" id="scopeScenerySearchKind">SCENERY SEARCH</span><h2 id="scopeScenerySearchTitle">Search results</h2></div><div class="scope-scenery-head-actions"><button class="btn secondary small" type="button" id="scopeScenerySearchBack">← Back</button><button class="btn secondary small" type="button" id="scopeScenerySearchClose">✕</button></div></div><div class="scope-scenery-content"><p id="scopeScenerySearchQuery" class="sub"></p><div id="scopeScenerySearchResults" class="scope-scenery-results"></div><p id="scopeScenerySearchStatus" class="scope-mini"></p></div>';dash.appendChild(search);$('scopeScenerySearchBack').addEventListener('click',()=>{const id=window.__scopeSceneryKind?'scopeScenery'+window.__scopeSceneryKind[0].toUpperCase()+window.__scopeSceneryKind.slice(1):'theater';if(window.scopeUnifiedRoute)window.scopeUnifiedRoute(id);else window.navigateScope?.(id)});$('scopeScenerySearchClose').addEventListener('click',()=>{if(window.scopeUnifiedRoute)window.scopeUnifiedRoute('theater');else window.navigateScope?.('theater')})}
    const home=$('scopeTheaterHome');
    if(home&&!home.querySelector('.scope-scenery-launch')){const block=document.createElement('section');block.className='scope-scenery-launch';block.innerHTML='<span class="badge">EXPLORE THE WORLD</span><h3 style="margin:8px 0 3px;color:#172033">🌍 Sceneries & places</h3><p class="sub">Explore real beaches, mountains, waterfalls and cities by country or exact place.</p><div class="scope-scenery-grid"></div>';scenery.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='scope-scenery-card';b.innerHTML='<span class="scope-scenery-icon">'+item.icon+'</span><span><b>'+item.title+'</b><small>'+item.desc+'</small></span>';b.addEventListener('click',()=>{const id='scopeScenery'+item.key[0].toUpperCase()+item.key.slice(1);if(window.scopeUnifiedRoute)window.scopeUnifiedRoute(id);else window.navigateScope?.(id)});block.querySelector('.scope-scenery-grid').appendChild(b)});home.appendChild(block);home.querySelectorAll('h1,h2,h3').forEach(h=>{if(/theatre home|theater home/i.test(h.textContent))h.textContent='Theater & Sceneries'})}
  }
  function searchCommons(item,query){
    const results=$('scopeScenerySearchResults'),status=$('scopeScenerySearchStatus');if(!results||!status)return;
    const params=new URLSearchParams({action:'query',generator:'search',gsrsearch:'filetype:bitmap '+item.title+' '+query,gsrnamespace:'6',gsrlimit:'16',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'900',format:'json',origin:'*'});
    fetch('https://commons.wikimedia.org/w/api.php?'+params.toString(),{mode:'cors'}).then(r=>{if(!r.ok)throw new Error('Image source unavailable');return r.json()}).then(data=>{results.replaceChildren();const pages=Object.values(data.query?.pages||{});pages.forEach(p=>{const info=p.imageinfo?.[0];if(!info?.thumburl)return;const a=document.createElement('a');a.className='scope-scenery-result';a.href=info.descriptionurl||'#';a.target='_blank';a.rel='noopener noreferrer';const img=document.createElement('img');img.src=info.thumburl;img.alt=p.title||item.title;img.loading='lazy';img.decoding='async';const b=document.createElement('b');b.textContent=String(p.title||'').replace(/^File:/,'').replace(/_/g,' ');const sm=document.createElement('small');sm.textContent=String(info.extmetadata?.LicenseShortName?.value||'Wikimedia Commons').replace(/<[^>]*>/g,'').slice(0,70)+' · Source & licence';a.append(img,b,sm);results.appendChild(a)});status.textContent=pages.length?pages.length+' open-licensed image results. Open an image for its source and licence.':'No matching images found. Try a broader place or country name'}).catch(()=>{status.textContent='Scenery search could not load right now. Check your connection and try again.'});
  }
  function openScenerySearch(kind,query){
    const item=scenery.find(x=>x.key===kind);if(!item||!query)return;window.__scopeSceneryKind=kind;window.__scopeSceneryQuery=query;
    $('scopeScenerySearchKind').textContent=item.title.toUpperCase();$('scopeScenerySearchTitle').textContent=item.icon+' '+item.title+' results';$('scopeScenerySearchQuery').textContent='Open-licensed images for: '+query;$('scopeScenerySearchResults').replaceChildren();$('scopeScenerySearchStatus').textContent='Searching Wikimedia Commons…';
    if(window.scopeUnifiedRoute)window.scopeUnifiedRoute('scopeScenerySearchPage');else window.navigateScope?.('scopeScenerySearchPage');
    try{history.replaceState({...history.state,scopeView:'scopeScenerySearchPage',sceneryKind:kind,sceneryQuery:query},'',location.pathname+location.search+'#scope=scenerySearch&kind='+encodeURIComponent(kind)+'&q='+encodeURIComponent(query))}catch(_){}
    searchCommons(item,query);
  }
  function restoreSceneryRoute(){
    const hash=location.hash||'';if(!hash.startsWith('#scope=scenerySearch'))return;const p=new URLSearchParams(hash.slice(1)),kind=p.get('kind'),query=p.get('q');if(!kind||!query)return;
    const item=scenery.find(x=>x.key===kind);if(!item)return;window.__scopeSceneryKind=kind;window.__scopeSceneryQuery=query;
    $('scopeScenerySearchKind').textContent=item.title.toUpperCase();$('scopeScenerySearchTitle').textContent=item.icon+' '+item.title+' results';$('scopeScenerySearchQuery').textContent='Open-licensed images for: '+query;
    if(window.scopeUnifiedRoute)window.scopeUnifiedRoute('scopeScenerySearchPage');else window.navigateScope?.('scopeScenerySearchPage',true);
    try{history.replaceState({...history.state,scopeView:'scopeScenerySearchPage',sceneryKind:kind,sceneryQuery:query},'',location.pathname+location.search+'#scope=scenerySearch&kind='+encodeURIComponent(kind)+'&q='+encodeURIComponent(query))}catch(_){}
    searchCommons(item,query);
  }
  function ensureFootballPages(){
    $('scopeFootballFixturesPage')?.remove();
    $('scopeFootballLiveTVPage')?.remove();
    document.querySelectorAll('.scope-football-launch').forEach(node=>node.remove());
  }
  function installFootballRefresh(){
    if(window.__scopeFootballRefreshTimer){window.clearInterval(window.__scopeFootballRefreshTimer);window.__scopeFootballRefreshTimer=null;}
  }
  function installNavigationPolish(){
    const header=document.querySelector('header.scope-header');
    let nav=header?.nextElementSibling?.matches('.scope-top-shortcuts')?header.nextElementSibling:header?.querySelector('.scope-top-shortcuts');
    /* On mobile, separate the shortcut strip from the logo bar so its collapse cannot resize or shift the logo surface. */
    if(header&&nav&&window.matchMedia('(max-width:850px)').matches&&nav.parentElement===header){header.insertAdjacentElement('afterend',nav);}
    else if(header&&nav&&!window.matchMedia('(max-width:850px)').matches&&nav.parentElement!==header){header.appendChild(nav);}
    /* The logo/header bar is a separate, permanently fixed surface. Its lower gold
       rule is the exact cutoff for the shortcut strip; no pseudo-element or child of
       this bar is allowed to participate in the scroll animation. Preserve dimensions. */
    if(header&&window.matchMedia('(max-width:850px)').matches){
      header.style.setProperty('position','fixed','important');
      header.style.setProperty('top','env(safe-area-inset-top, 0px)','important');
      header.style.setProperty('height','40px','important');
      header.style.setProperty('min-height','40px','important');
      header.style.setProperty('max-height','40px','important');
      header.style.setProperty('width','100vw','important');
      header.style.setProperty('max-width','100vw','important');
      header.style.setProperty('left','calc(50% - 50vw)','important');
      header.style.setProperty('right','auto','important');
      header.style.setProperty('margin','0','important');
      header.style.setProperty('background','#091a2d','important');
      header.style.setProperty('padding','0 8px','important');
      header.style.setProperty('gap','0','important');
      header.style.setProperty('flex-direction','row','important');
      header.style.setProperty('align-items','center','important');
      header.style.setProperty('justify-content','flex-start','important');
      header.style.setProperty('overflow','hidden','important');
      header.style.setProperty('transform','none','important');
      header.style.setProperty('translate','none','important');
      header.style.setProperty('animation','none','important');
      header.style.setProperty('transition','none','important');
      header.style.setProperty('will-change','auto','important');
      header.style.setProperty('border-bottom','1px solid #e9b94e','important');
      header.style.setProperty('box-sizing','border-box','important');
      header.style.setProperty('z-index','1200','important');
      header.style.setProperty('isolation','isolate','important');
      header.querySelectorAll(':scope > .brand-wrap,:scope > .top-actions').forEach(el=>{
        el.style.setProperty('transform','none','important');
        el.style.setProperty('translate','none','important');
        el.style.setProperty('animation','none','important');
        el.style.setProperty('transition','none','important');
      });
    }
    const more=document.querySelector('#mobileDock>button[onclick*="toggleMoreMenu"]');
    if(more){more.setAttribute('aria-label','Open More menu');more.setAttribute('aria-controls','appSidebar');more.setAttribute('aria-haspopup','true')}
    if(!header||!nav||header.dataset.scopeShortcutScrollBound==='1')return;
    header.dataset.scopeShortcutScrollBound='1';

    /* Smooth scroll-linked collapse: a separate target is eased toward frame by frame,
       filtering tiny reversals so the shortcut row never jitters or snaps. The header/main
       boundary is measured after each visual frame to keep the workspace stable. */
    if(!document.getElementById('scope-static-logo-bar-rule')){
      const fixedStyle=document.createElement('style');
      fixedStyle.id='scope-static-logo-bar-rule';
      fixedStyle.textContent='body.scope-app header.scope-header{background:#091a2d!important;border-top:1px solid #fff!important;border-bottom:0!important;box-shadow:none!important}body.scope-app .scope-top-shortcuts{background:#091a2d!important;border:0!important;border-radius:0!important;box-shadow:none!important}@media(max-width:850px){body.scope-app header.scope-header{top:env(safe-area-inset-top,0px)!important;left:calc(50% - 50vw)!important;right:auto!important;width:100vw!important;max-width:100vw!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0 12px!important;gap:0!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;overflow:visible!important;background:#091a2d!important;border:0!important;border-top:1px solid #fff!important;border-bottom:0!important;border-radius:0!important;box-sizing:border-box!important;transform:none!important;translate:none!important;animation:none!important;transition:none!important;will-change:auto!important;z-index:1200!important;isolation:isolate!important}body.scope-app header.scope-header::before{content:""!important;display:block!important;position:fixed!important;top:0!important;left:calc(50% - 50vw)!important;width:100vw!important;height:calc(env(safe-area-inset-top,0px) + 40px)!important;z-index:0!important;pointer-events:none!important;background:#091a2d!important;border:0!important;border-radius:0!important;box-shadow:none!important}body.scope-app header.scope-header::after{content:none!important;display:none!important}body.scope-app header.scope-header>.brand-wrap,body.scope-app header.scope-header>.top-actions{position:relative!important;z-index:2!important;align-self:center!important;padding:0!important;margin:0!important;gap:8px!important;transform:none!important;translate:none!important;animation:none!important;transition:none!important}body.scope-app header.scope-header>.brand-wrap .brand-logo-img{width:24px!important;height:24px!important;flex:0 0 24px!important}body.scope-app header.scope-header>.brand-wrap .logo{font-size:18px!important;line-height:1!important}body.scope-app header.scope-header>.top-actions{display:none!important}body.scope-app .scope-top-shortcuts{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important;min-height:32px!important;height:32px!important;max-height:32px!important;grid-template-rows:28px!important;align-content:start!important;padding:2px 4px!important;margin:0!important;box-sizing:border-box!important;border:0!important;border-radius:0!important;background:#091a2d!important;overflow:hidden!important}body.scope-app .scope-top-shortcuts button{min-width:0!important;min-height:28px!important;height:28px!important;padding:0 1px!important;white-space:nowrap!important;font-size:clamp(9px,2.4vw,11px)!important}html,body,body.scope-app{background:#091a2d!important}body.scope-app main{top:auto!important;padding-top:0!important;margin-top:0!important}}';
      document.head.appendChild(fixedStyle);
    }
    const style=getComputedStyle(nav);
    const metrics={
      height:Math.max(0,nav.getBoundingClientRect().height),
      paddingTop:parseFloat(style.paddingTop)||0,
      paddingBottom:parseFloat(style.paddingBottom)||0,
      borderTop:parseFloat(style.borderTopWidth)||0
    };
    const COLLAPSE_DISTANCE=150;
    const positions=new WeakMap();
    let progress=0,targetProgress=0,frame=0;
    const forceShortcutContrast=()=>{
      nav.querySelectorAll('button').forEach(button=>{
        [button,...button.querySelectorAll('*')].forEach(node=>{
          node.style.setProperty('color','#ffe29a','important');
          node.style.setProperty('-webkit-text-fill-color','#ffe29a','important');
          node.style.setProperty('background-clip','border-box','important');
          node.style.setProperty('-webkit-background-clip','border-box','important');
          node.style.setProperty('text-shadow','0 1px 2px #000','important');
          node.style.setProperty('font-weight','800','important');
        });
      });
    };
    forceShortcutContrast();

    nav.style.setProperty('box-sizing','border-box','important');
    nav.style.setProperty('overflow','hidden','important');
    nav.style.setProperty('position','fixed','important');
    nav.style.setProperty('top',Math.ceil(header.getBoundingClientRect().bottom)+'px','important');
    nav.style.setProperty('left','calc(50% - 50vw)','important');
    nav.style.setProperty('right','auto','important');
    nav.style.setProperty('width','100vw','important');
    nav.style.setProperty('max-width','100vw','important');
    nav.style.setProperty('margin','0','important');
    nav.style.setProperty('z-index','1199','important');
    nav.style.setProperty('border-bottom','1px solid #e9b94e','important');
    nav.style.setProperty('transition','none','important');
    nav.style.setProperty('will-change','height,opacity,transform','important');

    function applyProgress(){
      forceShortcutContrast();
      const eased=progress*progress*(3-2*progress);
      const remaining=1-eased;
      const height=metrics.height*remaining;
      /* Collapse only the shortcut strip from its lower edge. Do not translate it:
         that made the bottom gold rule race past the shortcut labels. The logo bar
         and its separate gold cutoff rule remain fixed at all times. */
      nav.style.setProperty('height',height.toFixed(3)+'px','important');
      nav.style.setProperty('max-height',height.toFixed(3)+'px','important');
      nav.style.setProperty('min-height','0px','important');
      nav.style.setProperty('padding-top',(metrics.paddingTop*remaining).toFixed(3)+'px','important');
      nav.style.setProperty('padding-bottom',(metrics.paddingBottom*remaining).toFixed(3)+'px','important');
      nav.style.setProperty('border-top-width',(metrics.borderTop*remaining).toFixed(3)+'px','important');
      nav.style.setProperty('border-bottom','1px solid #e9b94e','important');
      nav.style.setProperty('position','fixed','important');
      nav.style.setProperty('top',Math.ceil(header.getBoundingClientRect().bottom)+'px','important');
      nav.style.setProperty('left','calc(50% - 50vw)','important');
      nav.style.setProperty('right','auto','important');
      nav.style.setProperty('width','100vw','important');
      nav.style.setProperty('max-width','100vw','important');
      nav.style.setProperty('margin','0','important');
      nav.style.setProperty('z-index','1199','important');
      nav.style.setProperty('opacity',remaining.toFixed(4),'important');
      nav.style.setProperty('transform','none','important');
      nav.style.setProperty('pointer-events',eased>=0.995?'none':'auto','important');
      header.style.setProperty('--scope-shortcut-progress',eased.toFixed(4));
      document.documentElement.style.setProperty('--scope-shortcut-progress',eased.toFixed(4));
      header.classList.toggle('scope-shortcuts-hidden',eased>=0.995);
    }
    function queueFrame(){
      if(frame)return;
      const animate=function(){
        frame=0;
        const difference=targetProgress-progress;
        if(Math.abs(difference)<0.001)progress=targetProgress;
        else progress+=difference*0.2;
        applyProgress();
        syncViewportVars();
        if($('scopeFocusedCommentsOverlay')?.classList.contains('open'))fixCommentsOverlay();
        if(Math.abs(targetProgress-progress)>=0.001)frame=requestAnimationFrame(animate);
      };
      frame=requestAnimationFrame(animate);
    }
    const handleScroll=event=>{
      const root=document.scrollingElement||document.documentElement;
      const target=event.target===document||event.target===window?root:event.target;
      if(!target||target===header||target===nav||header.contains(target))return;
      const y=target===root?window.scrollY:target.scrollTop;
      if(!Number.isFinite(y))return;
      /* Derive collapse directly from the active scroll container. This avoids
         missing the first scroll event and keeps the shortcut row synchronized
         with the page position rather than accumulating stale deltas. */
      targetProgress=Math.max(0,Math.min(1,y/COLLAPSE_DISTANCE));
      queueFrame();
    };
    document.addEventListener('scroll',handleScroll,{capture:true,passive:true});
    window.addEventListener('scroll',handleScroll,{passive:true});
    const mainScroller=document.querySelector('main');
    mainScroller?.addEventListener('scroll',()=>{const y=mainScroller.scrollTop;targetProgress=Math.max(0,Math.min(1,y/COLLAPSE_DISTANCE));queueFrame();},{passive:true});
    header.classList.remove('scope-shortcuts-hidden');
    applyProgress();
    syncViewportVars();

    window.addEventListener('resize',function(){
      if(progress===0&&targetProgress===0){
        const next=getComputedStyle(nav);
        metrics.height=Math.max(0,nav.getBoundingClientRect().height);
        metrics.paddingTop=parseFloat(next.paddingTop)||0;
        metrics.paddingBottom=parseFloat(next.paddingBottom)||0;
        metrics.borderTop=parseFloat(next.borderTopWidth)||0;
        applyProgress();
      }
      queueFrame();
    },{passive:true});
  }
  function watchNavigationHeader(){
    const bind=()=>{
      const header=document.querySelector('header.scope-header');
      if(!header)return;
      installNavigationPolish();
      if(header.dataset.scopeShortcutScrollBound==='1'){
        syncViewportVars();
        if('ResizeObserver'in window){
          let observer=window.__scopeViewportObserver;
          if(!observer){observer=new ResizeObserver(syncViewportVars);window.__scopeViewportObserver=observer}
          observer.observe(header);
          const dock=$('mobileDock');if(dock)observer.observe(dock);
        }
        window.__scopeNavigationHeaderObserver?.disconnect();
        window.__scopeNavigationHeaderObserver=null;
      }
    };
    if(document.querySelector('header.scope-header')){bind();return}
    if(!window.__scopeNavigationHeaderObserver&&'MutationObserver'in window){
      const observer=new MutationObserver(bind);
      observer.observe(document.documentElement,{childList:true,subtree:true});
      window.__scopeNavigationHeaderObserver=observer;
    }
  }
  function installLegacyRoutes(){
    const route=()=>{
      const hash=(location.hash||'').toLowerCase();
      const aliases={'#creator-studio':'creatorStudio','#creatorstudio':'creatorStudio','#theater-library':'theater','#theater':'theater','#scope=creator-studio':'creatorStudio'};
      const view=aliases[hash];if(!view||window.__scopeLegacyRouteBusy)return;
      window.__scopeLegacyRouteBusy=true;
      window.setTimeout(()=>{try{window.scopeMoreGo?.(view)}finally{window.__scopeLegacyRouteBusy=false}},0);
    };
    if(!window.__scopeLegacyRoutesBound){window.__scopeLegacyRoutesBound=true;window.addEventListener('hashchange',route);route()}
  }
  function guardStaleOwnLiveSessions(){
    if(typeof activeLiveStreams==='undefined'||typeof currentUser==='undefined'||!currentUser?.id)return;
    const activeTracks=typeof liveStream!=='undefined'&&liveStream&&liveStream.getTracks().some(track=>track.readyState==='live');
    const ownLiveId=typeof myLiveId!=='undefined'?myLiveId:null;
    for(const [id,info] of activeLiveStreams.entries()){
      if(info?.hostId===currentUser.id&&(id!==ownLiveId||!activeTracks))activeLiveStreams.delete(id);
    }
    if(!activeLiveStreams.__scopeOwnSessionFilter){
      const originalSet=activeLiveStreams.set;
      activeLiveStreams.set=function(key,value){
        const user=typeof currentUser!=='undefined'?currentUser:null;
        const ownId=typeof myLiveId!=='undefined'?myLiveId:null;
        const tracks=typeof liveStream!=='undefined'&&liveStream&&liveStream.getTracks().some(track=>track.readyState==='live');
        if(user?.id&&value?.hostId===user.id&&(key!==ownId||!tracks))return this;
        return originalSet.call(this,key,value);
      };
      Object.defineProperty(activeLiveStreams,'__scopeOwnSessionFilter',{value:true});
    }
  }
  function installLiveSessionGuard(){
    guardStaleOwnLiveSessions();
    const render=window.renderActiveLivesList;
    if(typeof render==='function'&&!render.__scopeOwnSessionGuard){
      const wrapped=function(){guardStaleOwnLiveSessions();return render.apply(this,arguments)};
      wrapped.__scopeOwnSessionGuard=true;window.renderActiveLivesList=wrapped;
    }
    const load=window.scopeLoadActiveLiveSessions;
    if(typeof load==='function'&&!load.__scopeOwnSessionGuard){
      const wrapped=async function(){guardStaleOwnLiveSessions();const result=await load.apply(this,arguments);guardStaleOwnLiveSessions();window.renderActiveLivesList?.();return result};
      wrapped.__scopeOwnSessionGuard=true;window.scopeLoadActiveLiveSessions=wrapped;
    }
  }

  function labelAlertsRefresh(){
    const alerts=$('notifications');
    alerts?.querySelectorAll('button').forEach(button=>{
      const label=(button.textContent||'').trim();
      if((label==='↻'||label==='⟳'||label==='Refresh')&&!button.getAttribute('aria-label')){
        button.setAttribute('aria-label','Refresh notifications');button.setAttribute('title','Refresh notifications');
      }
    });
  }

  function ensureTheaterSubpageControls(){
    const panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');
    const attach=(node,kind)=>{
      if(!node)return;
      node.classList.add('scope-theater-page-overlay');
      node.setAttribute('role','region');node.setAttribute('aria-label',kind==='category'?'Theater category page':'Theater content page');
      if(node.querySelector('[data-scope-theater-close]'))return;
      const head=node.querySelector(':scope > .split');
      const back=node.querySelector(':scope > [data-th-back]');
      const close=document.createElement('button');close.type='button';close.className='scope-th-action';close.dataset.scopeTheaterClose='1';close.textContent='✕ Close';close.setAttribute('aria-label','Close '+(kind==='category'?'Theater category':'Theater page'));
      close.addEventListener('click',()=>{if(kind==='category')window.scopeTheaterHome?.();else window.scopeTheaterBackToCategory?.()});
      if(head)head.appendChild(close);
      else if(back)back.insertAdjacentElement('afterend',close);
      else node.prepend(close);
    };
    attach(panel,'category');attach(viewer,'viewer');
  }
  function watchTheaterSubpages(){
    const panel=$('scopeTheaterCategory'),viewer=$('scopeTheaterViewer');
    const theater=$('theater');
    if(theater&&!theater.dataset.scopeFootballObserver&&'MutationObserver'in window){theater.dataset.scopeFootballObserver='1';new MutationObserver(()=>ensureFootballPages()).observe(theater,{childList:true,subtree:true});}
    [panel,viewer].forEach(node=>{
      if(!node||node.dataset.scopeSubpageObserver==='1')return;
      node.dataset.scopeSubpageObserver='1';
      if('MutationObserver'in window)new MutationObserver(()=>ensureTheaterSubpageControls()).observe(node,{childList:true,subtree:true});
    });
    ensureTheaterSubpageControls();
  }

  function install(){
    syncViewportVars();watchNavigationHeader();installLegacyRoutes();labelAlertsRefresh();watchTheaterSubpages();installLiveSessionGuard();installFootballRefresh();fixCommentsOverlay();patchReplyButtons(document);scanReels(document);ensureCreatorEarnings();ensureSceneryPages();ensureFootballPages();restoreSceneryRoute();
    const theaterTitle=$('theater')?.querySelector('.section-title');if(theaterTitle)theaterTitle.textContent='Theater & Sceneries';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  const originalNavigate=window.navigateScope;
  if(typeof originalNavigate==='function'&&!originalNavigate.__scopeFinalQualityWrapped){
    const wrapped=function(view){
      const priorSearchRoute=location.hash.startsWith('#scope=scenerySearch')?location.hash:null;
      const fromHistory=arguments[1]===true;
      const result=originalNavigate.apply(this,arguments);
      window.setTimeout(()=>{
        watchNavigationHeader();
        syncViewportVars();
        if(view==='creatorStudio')ensureCreatorEarnings();
        if(view==='theater'){ensureSceneryPages();ensureFootballPages();watchTheaterSubpages();}
        if(view==='scopeFootballFixturesPage'){ensureFootballPages();window.setTimeout(loadFootballFixtures,120);}
        if(view==='reels')scanReels(document);
        if(view==='feed'||view==='reels')patchReplyButtons(document);
        if(view==='notifications')labelAlertsRefresh();
        if(view==='feed'&&typeof activeFeedTab!=='undefined'&&activeFeedTab==='live')installLiveSessionGuard();
        if(view==='feed'&&fromHistory&&priorSearchRoute){
          try{history.replaceState({...history.state,scopeView:'scopeScenerySearchPage'},'',location.pathname+location.search+priorSearchRoute)}catch(_){}
          restoreSceneryRoute();
        }
      },180);
      return result;
    };
    wrapped.__scopeFinalQualityWrapped=true;window.navigateScope=wrapped;
  }
  document.addEventListener('click',e=>{
    if(e.target.closest?.('.feed-card .post-actions button[onclick*="openPostComments"]')){
      window.setTimeout(()=>{fixCommentsOverlay();patchReplyButtons(document)},80);
    }
  },true);
  document.addEventListener('click',e=>{if(e.target.closest?.('#scopeFocusedCommentsClose'))window.setTimeout(()=>{document.body.style.overflow=''},0)},true);
  const feedRoot=$('feedPosts')||$('feedList')||$('feed');
  if(feedRoot&&'MutationObserver'in window)new MutationObserver(()=>patchReplyButtons(feedRoot)).observe(feedRoot,{childList:true,subtree:true});
  window.scopeOpenScenerySearch=openScenerySearch;
})();