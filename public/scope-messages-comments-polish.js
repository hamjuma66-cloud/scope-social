/* SCOPE message spacing, AI header/audio toggle and comments readability polish. */
(function(){
 'use strict';
 if(window.__scopeMessagesCommentsPolish)return;
 window.__scopeMessagesCommentsPolish=true;
 const css=`
 body.scope-app #chatMessages,.scope-app #aiChatMessages,.scope-app #communityChatList,.scope-app #communityDiscussionList{display:flex!important;flex-direction:column!important;gap:12px!important;padding:12px 10px 18px!important;box-sizing:border-box!important}
 body.scope-app #chatMessages .bubble,body.scope-app #aiChatMessages .bubble,body.scope-app .chat-thread .bubble{margin:3px 0 5px!important;padding:10px 13px!important;line-height:1.48!important;border-radius:15px!important}
 body.scope-app #aiChatThreadView>.split{position:relative!important;min-height:58px!important;padding:8px 52px 8px 10px!important;gap:8px!important;background:#101b32!important;border:1px solid #d4a63d!important}
 body.scope-app #aiChatThreadView>.split>.inline{gap:8px!important;align-items:center!important}
 body.scope-app #aiChatThreadView>.split>.inline>button{position:absolute!important;right:8px!important;left:auto!important;top:50%!important;transform:translateY(-50%)!important;width:36px!important;height:36px!important;min-width:36px!important;padding:0!important;border-radius:50%!important;font-size:20px!important}
 body.scope-app #aiChatThreadView .chat-status{display:none!important}
 body.scope-app #aiChatThreadView .scope-ai-brand-avatar{flex:0 0 42px!important;width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important}
 #scopeFocusedCommentsOverlay .scope-focused-comments-stage{padding:8px 10px 24px!important;overflow-y:auto!important;overscroll-behavior:contain!important}
 #scopeFocusedCommentsOverlay .scope-focused-comments-card{border:0!important;border-radius:0!important;padding:0!important;margin:0!important;overflow:visible!important;box-shadow:none!important;background:transparent!important}
 #scopeFocusedCommentsOverlay .scope-focused-comments-card>.scope-editbox[id^="scope-comments-"]{display:block!important;background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;overflow:visible!important;height:auto!important;max-height:none!important;box-shadow:none!important}
 #scopeFocusedCommentsOverlay .scope-focused-comments-card .scope-editbox .post-text,
 #scopeFocusedCommentsOverlay .scope-focused-comments-card .post-content{white-space:normal!important;overflow:visible!important;max-height:none!important}
 /* Compact, content-sized comment bubbles; retain the existing light-blue palette. */
 body.scope-app .scope-comment,body.scope-app .scope-editbox .scope-comment{
  display:table!important;table-layout:auto!important;width:fit-content!important;
  min-width:0!important;max-width:min(78vw,460px)!important;
  box-sizing:border-box!important;overflow-wrap:anywhere!important;
 }
 body.scope-app .scope-comment .post-text{
  max-width:100%!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important;
 }
 #scopeFocusedCommentsOverlay .scope-comment{
  display:table!important;table-layout:auto!important;width:fit-content!important;
  min-width:0!important;max-width:min(78vw,460px)!important;
  background:#EAF0F6!important;color:#152536!important;
  border:1px solid #8CB8DC!important;border-radius:13px 13px 13px 4px!important;
  padding:9px 12px 17px!important;box-shadow:0 2px 7px #16324d24!important;
  margin:6px 0 14px!important;box-sizing:border-box!important;
 }
 #scopeFocusedCommentsOverlay .scope-comment .scope-comment{
  max-width:min(74vw,420px)!important;margin-left:12px!important;
  background:#EAF0F6!important;border-color:#8CB8DC!important;
 }

 #scopeFocusedCommentsOverlay .scope-comment .post-text,
 #scopeFocusedCommentsOverlay .scope-comment .post-text *,
 #scopeFocusedCommentsOverlay .scope-comment .scope-mini,
 #scopeFocusedCommentsOverlay .scope-comment .comment-actions,
 #scopeFocusedCommentsOverlay .scope-comment .comment-actions button{color:#152536!important}
 #scopeFocusedCommentsOverlay .scope-comment .comment-actions button{background:transparent!important;border:0!important;box-shadow:none!important}

 /* Give each inbox section and each person's conversation its own breathing room. */
 body.scope-app #messages #inboxView{
  gap:14px!important;
 }
 body.scope-app #messages #inboxView>.split{
  margin:0 0 2px!important;
 }
 body.scope-app #messages #inboxView>.convo-item,
 body.scope-app #messages #conversationList .convo-item{
  display:flex!important;align-items:center!important;gap:12px!important;
  width:100%!important;max-width:100%!important;min-width:0!important;
  margin:0!important;padding:13px 14px!important;
  border-radius:14px!important;box-sizing:border-box!important;
 }
 body.scope-app #messages #conversationList{
  display:flex!important;flex-direction:column!important;align-items:stretch!important;
  gap:12px!important;padding:2px 2px 16px!important;
 }
 body.scope-app #messages #messageSettingsPanel{
  display:block!important;flex:0 0 auto!important;width:100%!important;
  margin:0!important;padding:15px!important;box-sizing:border-box!important;
  border-radius:14px!important;overflow:visible!important;
 }
 body.scope-app #messages #messageSettingsPanel.hidden{display:none!important}
 body.scope-app #messages #messageSettingsPanel+.convo-item,
 body.scope-app #messages #messageSettingsPanel+#conversationList{
  margin-top:2px!important;
 }

 /* Inbox entries are separate cards on desktop and mobile, not one joined strip. */
 body.scope-app #messages #inboxView{
  display:flex!important;flex-direction:column!important;align-items:stretch!important;
  gap:16px!important;
 }
 body.scope-app #messages #inboxView>.split{margin:0 0 2px!important}
 body.scope-app #messages #inboxView>.ai-pin,
 body.scope-app #messages #inboxView>#messageSettingsPanel,
 body.scope-app #messages #inboxView>#conversationList{
  flex:0 0 auto!important;width:100%!important;max-width:100%!important;
  margin:0!important;box-sizing:border-box!important;
 }
 body.scope-app #messages #inboxView>.ai-pin{min-height:82px!important;padding:14px!important}
 body.scope-app #messages #inboxView>#messageSettingsPanel{padding:15px!important}
 body.scope-app #messages #inboxView>#conversationList{
  display:flex!important;flex:1 1 auto!important;min-height:0!important;
  flex-direction:column!important;align-items:stretch!important;overflow-y:auto!important;
  overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;
  gap:13px!important;padding:0 2px 18px!important;
 }
 body.scope-app #messages #inboxView>#conversationList>.convo-item{
  flex:0 0 auto!important;margin:0!important;min-height:78px!important;
  padding:14px!important;border-radius:15px!important;
 }
 body.scope-app #messages #inboxView>#messageSettingsPanel.hidden{display:none!important}

 body.scope-app #messages .convo-meta{flex:1 1 auto!important;min-width:0!important}
 body.scope-app #messages .convo-name,
 body.scope-app #messages .convo-preview{min-width:0!important;overflow-wrap:anywhere!important}

 /* Direct and AI chat messages should hug their text instead of stretching wide. */
 body.scope-app #chatMessages,
 body.scope-app #aiChatMessages{
  align-items:stretch!important;
 }
 body.scope-app #chatMessages .bubble,
 body.scope-app #aiChatMessages .bubble{
  display:inline-block!important;flex:0 1 auto!important;
  width:fit-content!important;min-width:0!important;
  max-width:min(76vw,520px)!important;
  align-self:flex-start!important;
  box-sizing:border-box!important;
  white-space:pre-wrap!important;overflow-wrap:anywhere!important;
  word-break:normal!important;
  padding:8px 11px 13px!important;
  margin:3px 0 9px!important;
 }
 body.scope-app #chatMessages .bubble.mine,
 body.scope-app #aiChatMessages .bubble.mine{
  align-self:flex-end!important;margin-left:auto!important;
 }
 body.scope-app #chatMessages .bubble.theirs,
 body.scope-app #aiChatMessages .bubble.theirs{
  align-self:flex-start!important;margin-right:auto!important;
 }
  /* One continuous scroll surface for the Messages inbox. */
  @media(max-width:850px){
   body.scope-app #messages.scope-view.active{
    overflow-x:hidden!important;overflow-y:auto!important;
    -webkit-overflow-scrolling:touch!important;overscroll-behavior-y:contain!important;
    touch-action:pan-y!important;scrollbar-width:thin!important;
   }
   body.scope-app #messages #inboxView{
    flex:0 0 auto!important;min-height:max-content!important;height:auto!important;
    overflow:visible!important;touch-action:pan-y!important;
   }
   body.scope-app #messages #inboxView>#conversationList{
    flex:0 0 auto!important;min-height:max-content!important;height:auto!important;
    max-height:none!important;overflow:visible!important;touch-action:pan-y!important;
   }
  }
  /* Readable SCOPE comment bubbles: warm gold-tinted surface, generous text area. */
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment,
  body.scope-app #scopeFocusedCommentsOverlay .scope-editbox .scope-comment{
   display:block!important;width:fit-content!important;
   min-width:min(70vw,280px)!important;max-width:min(88vw,560px)!important;
   padding:12px 15px 18px!important;margin:8px 0 14px!important;
   background:#fff4d5!important;color:#253448!important;
   border:1px solid #d9b65b!important;border-radius:15px 15px 15px 5px!important;
   box-shadow:0 3px 9px #1c2b3d1c!important;
   font-size:14px!important;line-height:1.55!important;
   box-sizing:border-box!important;overflow-wrap:anywhere!important;
  }
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .post-text,
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .post-text *,
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .scope-mini,
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .comment-actions,
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .comment-actions button{
   color:#253448!important;-webkit-text-fill-color:#253448!important;
  }
  body.scope-app #scopeFocusedCommentsOverlay .scope-comment .comment-actions button{
   background:transparent!important;border:0!important;box-shadow:none!important;
  }
  `;
 const s=document.createElement('style');s.id='scope-messages-comments-polish-v1';s.textContent=css;document.head.appendChild(s);
 function polishHeader(){
  const root=document.getElementById('aiChatThreadView');if(!root)return;
  const header=root.querySelector(':scope > .split');if(!header)return;
  const inline=header.querySelector(':scope > .inline');if(!inline)return;
  const close=inline.querySelector('button');if(close){if(close.textContent.trim()!=='×')close.textContent='×';close.setAttribute('aria-label','Close SCOPE AI chat');close.title='Close';header.appendChild(close)}
  const status=header.querySelector('.chat-status');if(status)status.remove();
  const brand=header.querySelector('.scope-ai-brand-avatar');if(brand){brand.style.margin='0';brand.style.alignSelf='center'}
  const name=header.querySelector('b');if(name){if(name.textContent.trim()!=='SCOPE AI Help')name.textContent='SCOPE AI Help';name.style.display='block';name.style.lineHeight='1.2'}
 }

 /* Legacy accounts can retain stale/broken avatar URLs after migration.
    Replace failed images with a stable initials circle instead of leaving a blank
    image box that can repeatedly resize the conversation row. */
 document.addEventListener('error',function(event){
  const img=event.target;
  if(!img||img.tagName!=='IMG'||!img.closest('.avatar-wrap'))return;
  if(img.dataset.scopeFallbackApplied==='1')return;
  img.dataset.scopeFallbackApplied='1';
  const fallback=document.createElement('span');
  fallback.className='avatar '+Array.from(img.classList).filter(c=>c!=='expandable-img').join(' ');
  const words=String(img.alt||'SCOPE Member').trim().split(/\s+/).filter(Boolean);
  fallback.textContent=(words.length>1?(words[0][0]+words[words.length-1][0]):(words[0]||'S').slice(0,2)).toUpperCase();
  fallback.setAttribute('aria-label',img.alt||'SCOPE Member');
  img.replaceWith(fallback);
 },true);

 polishHeader();
 new MutationObserver(polishHeader).observe(document.getElementById('aiChatThreadView')||document.body,{childList:true,subtree:true});
 let speakingIndex=null;
 function stopSpeech(){
  try{window.speechSynthesis?.cancel()}catch(_){}
  const native=window.Capacitor?.Plugins?.ScopeTextToSpeech;
  try{native?.stop?.();native?.cancel?.()}catch(_){}
  speakingIndex=null;
  document.querySelectorAll('[onclick*="scopeSpeakAiReply"]').forEach(b=>{b.textContent='🔊';b.setAttribute('aria-label','Listen to SCOPE AI reply')});
 }
 const original=window.scopeSpeakAiReply;
 if(typeof original==='function'&&!original.__scopeToggleAudio){
  const wrapped=async function(index){
   if(speakingIndex===index){stopSpeech();return}
   stopSpeech();speakingIndex=index;
   const result=original.call(this,index);
   const button=Array.from(document.querySelectorAll('[onclick*="scopeSpeakAiReply"]')).find(b=>(b.getAttribute('onclick')||'').includes('('+index+')'));
   if(button){button.textContent='⏹';button.setAttribute('aria-label','Stop audio')}
   try{await result}catch(_){}
   if(window.speechSynthesis){const poll=setInterval(()=>{if(speakingIndex!==index){clearInterval(poll);return}if(!window.speechSynthesis.speaking&&!window.speechSynthesis.pending){speakingIndex=null;clearInterval(poll);if(button){button.textContent='🔊';button.setAttribute('aria-label','Listen to SCOPE AI reply')}}},300)}
   if(window.speechSynthesis&&!window.speechSynthesis.speaking) {if(speakingIndex===index){speakingIndex=null;if(button){button.textContent='🔊';button.setAttribute('aria-label','Listen to SCOPE AI reply')}}}
  };
  wrapped.__scopeToggleAudio=true;window.scopeSpeakAiReply=wrapped;
 }
 document.addEventListener('click',function(e){
  const b=e.target.closest?.('[onclick*="scopeSpeakAiReply"]');if(!b)return;
  const m=(b.getAttribute('onclick')||'').match(/scopeSpeakAiReply\((\d+)\)/);if(!m)return;
  const index=Number(m[1]);if(speakingIndex===index){if(window.speechSynthesis&&!window.speechSynthesis.speaking&&!window.speechSynthesis.pending){speakingIndex=null;return}e.preventDefault();e.stopImmediatePropagation();stopSpeech()}
 },true);
 document.addEventListener('click',e=>{if(e.target.closest?.('#scopeFocusedCommentsClose'))stopSpeech()});
})();
