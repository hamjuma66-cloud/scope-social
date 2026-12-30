/* SCOPE regression repair layer — loaded after the legacy application scripts. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const style = document.createElement('style');
  style.id = 'scope-regression-repair-layer-v1';
  style.textContent = `
    /* 11. Mobile top navigation must touch both screen edges on Web and Android. */
    @media (max-width: 850px) {
      html body.scope-app header.scope-header {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        width: 100vw !important;
        max-width: 100vw !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        border-radius: 0 !important;
        border-left: 0 !important;
        border-right: 0 !important;
        z-index: 1200 !important;
      }
      body.scope-app header.scope-header .scope-top-shortcuts {
        width: 100% !important;
        box-sizing: border-box !important;
      }
    }

    /* 3. A single scrollable profile surface; no nested, trapped scroll area. */
    @media (max-width: 850px) {
      body.scope-app #scopeProfileModal.open {
        position: fixed !important;
        top: var(--scope-header-bottom, 150px) !important;
        right: 0 !important;
        bottom: var(--scope-dock-height, 80px) !important;
        left: 0 !important;
        width: 100vw !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        display: block !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        overscroll-behavior: contain !important;
        touch-action: pan-y !important;
        align-items: stretch !important;
        justify-content: flex-start !important;
      }
      body.scope-app #scopeProfileModal.open .scope-modal-inner {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        min-height: 100% !important;
        max-height: none !important;
        margin: 0 !important;
        overflow: visible !important;
        box-sizing: border-box !important;
      }
      body.scope-app #scopeProfileModal.open #scopeProfileContent {
        display: block !important;
        flex: none !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        overflow: visible !important;
        padding-bottom: 32px !important;
        touch-action: pan-y !important;
      }
    }

    /* 5. Narrow speech bubbles: the bubble should wrap the text, not fill the row. */
    body.scope-app #chatMessages .bubble,
    body.scope-app .chat-thread .bubble,
    body.scope-app #communityChatList .bubble,
    body.scope-app #communityDiscussionList .bubble.comment,
    body.scope-app .scope-comment {
      display: inline-block !important;
      width: max-content !important;
      min-width: 0 !important;
      max-width: min(76vw, 520px) !important;
      padding: 5px 8px 13px !important;
      margin: 5px 0 10px !important;
      border-radius: 12px 12px 12px 3px !important;
      font-size: 15px !important;
      line-height: 1.38 !important;
      overflow-wrap: anywhere !important;
      word-break: normal !important;
      box-sizing: border-box !important;
      flex: 0 1 auto !important;
      align-self: flex-start !important;
    }
    body.scope-app #chatMessages .bubble.mine,
    body.scope-app .chat-thread .bubble.mine,
    body.scope-app #communityChatList .bubble.mine,
    body.scope-app #communityDiscussionList .bubble.comment.mine {
      margin-left: auto !important;
      margin-right: 0 !important;
      align-self: flex-end !important;
      border-radius: 12px 12px 3px 12px !important;
    }
    body.scope-app #chatMessages .bubble.theirs,
    body.scope-app .chat-thread .bubble.theirs,
    body.scope-app #communityChatList .bubble.theirs,
    body.scope-app #communityDiscussionList .bubble.comment.theirs {
      margin-left: 0 !important;
      margin-right: auto !important;
      align-self: flex-start !important;
      border-radius: 12px 12px 12px 3px !important;
    }

    /* 10. Reaction symbols stay orange; their enclosing pills use a separate neutral tone. */
    body.scope-app .scope-reaction-total,
    body.scope-app .scope-post-action-line .scope-reaction-total,
    body.scope-app .message-reaction-summary,
    body.scope-app .scope-comment .comment-reaction-attachment,
    body.scope-app .scope-comment .comm-react-chip,
    body.scope-app .comm-react-bar .comm-react-chip {
      background: #343434 !important;
      border: 1px solid #666 !important;
      box-shadow: none !important;
      border-radius: 999px !important;
    }
    body.scope-app .scope-reaction-total,
    body.scope-app .message-reaction-summary {
      padding: 2px 6px !important;
      color: #f2f2f2 !important;
    }
    body.scope-app .scope-post-reactions .scope-star-react.active {
      background: #343434 !important;
      border-color: #777 !important;
      box-shadow: none !important;
    }
    body.scope-app .scope-comment .comm-react-chip,
    body.scope-app .comm-react-bar .comm-react-chip {
      padding: 2px 6px !important;
      color: #f2f2f2 !important;
    }

    /* 6. Reels: continuous vertical stack, standard portrait frame, compact one-line copy. */
    body.scope-app #reelsList.reels-snap {
      display: flex !important;
      flex-direction: column !important;
      gap: 2px !important;
      row-gap: 2px !important;
      column-gap: 2px !important;
      scroll-snap-type: y proximity !important;
    }
    body.scope-app #reelsList > .reel-card {
      display: flex !important;
      flex-direction: column !important;
      width: 100% !important;
      max-width: 760px !important;
      margin: 0 auto 3px !important;
      padding: 0 !important;
      scroll-snap-align: start !important;
    }
    body.scope-app #reelsList .reel-video-wrap {
      width: 100% !important;
      height: min(72dvh, 720px) !important;
      min-height: 180px !important;
      max-height: 72dvh !important;
      aspect-ratio: 9 / 16 !important;
      overflow: hidden !important;
    }
    body.scope-app #reelsList .reel-video-wrap video {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      max-height: none !important;
      object-fit: contain !important;
      background: #000 !important;
    }
    body.scope-app #reelsList .reel-body {
      min-width: 0 !important;
      overflow: hidden !important;
      padding: 4px 8px !important;
    }
    body.scope-app #reelsList .reel-body > .post-text {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin: 3px 0 !important;
      padding: 0 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      line-height: 1.25 !important;
    }

    /* 9. The DP lightbox close control remains visible above the image and safe area. */
    #imageLightbox.open {
      z-index: 1600 !important;
      pointer-events: auto !important;
    }
    #imageLightbox .lightbox-topbar {
      position: fixed !important;
      top: max(12px, env(safe-area-inset-top, 12px)) !important;
      right: 12px !important;
      z-index: 1602 !important;
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      pointer-events: auto !important;
    }
    #imageLightbox .lightbox-topbar button {
      min-width: 44px !important;
      min-height: 44px !important;
      pointer-events: auto !important;
    }
    #imageLightbox #lightboxImg {
      max-height: calc(100dvh - 110px) !important;
    }

    /* 7–8. Make profile names and member actions unmistakably interactive. */
    body.scope-app .member-card .member-name,
    body.scope-app .byline,
    body.scope-app .comm-msg-meta b,
    body.scope-app .comm-msg-meta span,
    body.scope-app .convo-item .convo-name,
    body.scope-app #chatHeaderName,
    body.scope-app #chatHeaderAvatar {
      cursor: pointer !important;
      -webkit-tap-highlight-color: transparent;
    }
    body.scope-app .member-card .post-actions button {
      position: relative !important;
      z-index: 2 !important;
      pointer-events: auto !important;
      touch-action: manipulation !important;
    }
  `;
  document.head.appendChild(style);

  /* 1. Remove only visible escaped-newline marker leaks, not legitimate text/code. */
  const onlyMarkers = /^(?:\\n[ \t]*)+$/;
  const markerRuns = /(?:\\n[ \t]*){2,}/g;
  function cleanTextNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentElement;
    if (parent && parent.closest('script,style,textarea,pre,code')) return;
    const value = node.nodeValue || '';
    if (onlyMarkers.test(value.trim())) {
      node.remove();
      return;
    }
    const cleaned = value.replace(markerRuns, '');
    if (cleaned !== value) node.nodeValue = cleaned;
  }
  function cleanVisibleMarkers(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(cleanTextNode);
  }
  function installMarkerObserver() {
    cleanVisibleMarkers(document.body);
    if (!document.body || window.__scopeMarkerObserver) return;
    window.__scopeMarkerObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'characterData') cleanTextNode(record.target);
        record.addedNodes && record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) cleanTextNode(node);
          else if (node.nodeType === Node.ELEMENT_NODE) cleanVisibleMarkers(node);
        });
      });
    });
    window.__scopeMarkerObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installMarkerObserver, { once: true });
  } else {
    installMarkerObserver();
  }

  function getInlineId(element, pattern) {
    const value = element && element.getAttribute ? element.getAttribute('onclick') || '' : '';
    const match = value.match(pattern);
    return match ? match[1] : '';
  }
  function openMemberProfile(id) {
    if (!id || typeof window.openScopeProfile !== 'function') return false;
    window.openScopeProfile(id);
    return true;
  }
  async function openDirectMessage(id) {
    let me = window.currentUser || null;
    try { if (typeof currentUser !== 'undefined' && currentUser && currentUser.id) me = currentUser; } catch (_) {}
    if (!id || (me && id === me.id)) return false;
    if (typeof window.openChatWith !== 'function') {
      window.notify && window.notify('Messaging is temporarily unavailable. Please try again.', true);
      return false;
    }
    try {
      /* Remember the actual page behind the conversation before changing routes. */
      const profile = $('scopeProfileModal');
      const activeView = document.querySelector('#dashboard>.scope-view.active, main>section.scope-view.active');
      const currentView = activeView && activeView.id ? activeView.id : 'messages';
      window.__scopeDmReturnView = currentView;
      window.__scopeDmReturnScroll = window.scrollY || document.querySelector('body.scope-app main')?.scrollTop || 0;
      if (profile && profile.classList.contains('open') && typeof window.closeScopeProfile === 'function') window.closeScopeProfile();
      if (typeof window.navigateScope === 'function') window.navigateScope('messages');
      await window.openChatWith(id);
      document.querySelectorAll('#dashboard>.scope-view, main>section.scope-view')
        .forEach(view => view.classList.toggle('active', view.id === 'messages'));
      $('inboxView')?.classList.add('hidden');
      $('aiChatThreadView')?.classList.add('hidden');
      $('chatThreadView')?.classList.remove('hidden');
      $('chatInput')?.focus({ preventScroll: true });
      return true;
    } catch (error) {
      window.notify && window.notify('Could not open this conversation: ' + (error && error.message || error), true);
      return false;
    }
  }
  function startMemberCall(id, video, name) {
    if (!id || typeof window.startInAppCall !== 'function') {
      window.notify && window.notify('This calling option is not available right now.', true);
      return;
    }
    if (typeof window.initPresence === 'function') {
      try { window.initPresence(); } catch (_) {}
    }
    window.startInAppCall('dm', id, name || 'SCOPE Member', !!video);
  }

  /* Preserve the selected profile ID for reliable profile-header actions. */
  const originalOpenProfile = window.openScopeProfile;
  if (typeof originalOpenProfile === 'function' && !originalOpenProfile.__scopeRepairWrapped) {
    const wrapped = function (id) {
      const modal = $('scopeProfileModal');
      if (modal && id) modal.dataset.scopeProfileId = String(id);
      return originalOpenProfile.apply(this, arguments);
    };
    wrapped.__scopeRepairWrapped = true;
    window.openScopeProfile = wrapped;
  }

  /* Return a direct conversation to the section that opened it. */
  const originalCloseChatThread = window.closeChatThread;
  if (typeof originalCloseChatThread === 'function' && !originalCloseChatThread.__scopeOriginAware) {
    const wrappedClose = function () {
      const origin = window.__scopeDmReturnView || 'messages';
      const scrollTop = Number(window.__scopeDmReturnScroll || 0);
      const result = originalCloseChatThread.apply(this, arguments);
      if (origin && origin !== 'messages' && typeof window.navigateScope === 'function') {
        window.navigateScope(origin);
        const main = document.querySelector('body.scope-app main');
        if (main) main.scrollTop = scrollTop;
        window.__scopeDmReturnView = null;
        window.__scopeDmReturnScroll = 0;
      } else {
        window.__scopeDmReturnView = null;
        window.__scopeDmReturnScroll = 0;
      }
      return result;
    };
    wrappedClose.__scopeOriginAware = true;
    window.closeChatThread = wrappedClose;
  }

  /* Conversation header names/photos open the other member's profile. */
  const originalOpenChat = window.openChatWith;
  if (typeof originalOpenChat === 'function' && !originalOpenChat.__scopeRepairWrapped) {
    const wrapped = function (userId) {
      const result = originalOpenChat.apply(this, arguments);
      const name = $('chatHeaderName');
      const avatar = $('chatHeaderAvatar');
      if (name && userId) {
        name.dataset.scopeProfileId = String(userId);
        name.setAttribute('role', 'button');
        name.tabIndex = 0;
      }
      if (avatar && userId) {
        avatar.dataset.scopeProfileId = String(userId);
        avatar.setAttribute('role', 'button');
        avatar.tabIndex = 0;
      }
      return result;
    };
    wrapped.__scopeRepairWrapped = true;
    window.openChatWith = wrapped;
  }

  /* Route taps on names to the correct member profile, not the enclosing chat/card. */
  document.addEventListener('click', function (event) {
    const target = event.target && event.target.closest
      ? event.target.closest('#chatHeaderName, #chatHeaderAvatar, .member-card .member-name, .comm-msg-meta b, .comm-msg-meta span')
      : null;
    if (!target) return;

    let id = target.dataset.scopeProfileId || '';
    if (!id) {
      const bubble = target.closest('[data-owner-id]');
      if (bubble) id = bubble.dataset.ownerId || '';
    }
    if (!id) {
      const card = target.closest('.member-card');
      id = getInlineId(card, /openScopeProfile\s*\(\s*['"]([^'"]+)['"]\s*\)/);
    }
    if (!id) {
      const convo = target.closest('.convo-item');
      id = getInlineId(convo, /openChatWith\s*\(\s*['"]([^'"]+)['"]\s*\)/);
    }
    if (!id) return;

    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    openMemberProfile(id);
  }, true);

  /* Member directory actions are explicitly dispatched and never trigger the card click. */
  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('.member-card .post-actions button')
      : null;
    if (!button) return;
    const card = button.closest('.member-card');
    const id = getInlineId(button, /openChatWith\s*\(\s*['"]([^'"]+)['"]\s*\)/) ||
      getInlineId(card, /openScopeProfile\s*\(\s*['"]([^'"]+)['"]\s*\)/);
    if (!id) return;
    const label = (button.textContent || '').trim();
    if (/^message$/i.test(label)) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      void openDirectMessage(id);
    } else if (label.includes('📞') || /voice call/i.test(button.title || '')) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      startMemberCall(id, false, card.querySelector('.member-name')?.textContent || 'SCOPE Member');
    } else if (label.includes('📹') || /video call/i.test(button.title || '')) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      startMemberCall(id, true, card.querySelector('.member-name')?.textContent || 'SCOPE Member');
    }
  }, true);

  /* Profile page Message / Call / Video buttons use the exact profile being viewed. */
  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('#scopeProfileContent .post-actions button')
      : null;
    if (!button) return;
    const label = (button.textContent || '').trim();
    const modal = $('scopeProfileModal');
    const id = modal && modal.dataset.scopeProfileId;
    if (!id || id === (window.currentUser && window.currentUser.id)) return;
    if (/^message$/i.test(label)) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      void openDirectMessage(id);
    } else if (label.includes('📞') || /^call$/i.test(label)) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      window.closeScopeProfile && window.closeScopeProfile();
      startMemberCall(id, false, $('scopeProfileContent')?.querySelector('.profile-hero h2')?.textContent || 'SCOPE Member');
    } else if (label.includes('📹') || /^video$/i.test(label)) {
      event.preventDefault(); event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      window.closeScopeProfile && window.closeScopeProfile();
      startMemberCall(id, true, $('scopeProfileContent')?.querySelector('.profile-hero h2')?.textContent || 'SCOPE Member');
    }
  }, true);

  /* Ensure the lightbox always has an accessible exit, including Android Back/Escape. */
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && $('imageLightbox')?.classList.contains('open')) {
      event.preventDefault();
      window.closeImageLightbox && window.closeImageLightbox();
    }
  }, true);
  document.addEventListener('click', function (event) {
    const close = event.target && event.target.closest
      ? event.target.closest('#imageLightbox .lightbox-topbar button[onclick*=closeImageLightbox]')
      : null;
    if (close && $('imageLightbox')?.classList.contains('open')) {
      event.preventDefault();
      event.stopPropagation();
      window.closeImageLightbox && window.closeImageLightbox();
    }
  }, true);

  /* Cleanly restore post menus after an option is selected. */
  document.addEventListener('click', function (event) {
    const item = event.target && event.target.closest
      ? event.target.closest('.dropdown-menu.scope-menu-open button')
      : null;
    if (!item) return;
    const menu = item.closest('.dropdown-menu');
    window.setTimeout(function () {
      if (!menu) return;
      menu.classList.add('hidden');
      menu.classList.remove('scope-menu-open');
      menu.style.cssText = '';
      const origin = menu._scopeMenuOrigin;
      const button = menu._scopeMenuButton;
      if (button) button.setAttribute('aria-expanded', 'false');
      if (origin && origin.isConnected && menu.parentElement !== origin) origin.appendChild(menu);
      menu._scopeMenuOrigin = null;
      menu._scopeMenuButton = null;
    }, 0);
  }, false);

  /* Give directory and profile actions a visible response while the operation starts. */
  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('.member-card .post-actions button, #scopeProfileContent .post-actions button')
      : null;
    if (!button) return;
    const label = (button.textContent || '').trim();
    if (/^message$/i.test(label)) {
      button.setAttribute('aria-busy', 'true');
      window.setTimeout(() => button.removeAttribute('aria-busy'), 900);
    }
  }, false);

  /* Pause all Reel playback when the app is backgrounded or leaves the Reels view. */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      document.querySelectorAll('#reelsList .reel-autoplay-video').forEach((video) => video.pause());
    }
  });
  const originalNavigate = window.navigateScope;
  if (typeof originalNavigate === 'function' && !originalNavigate.__scopeReelPauseWrapped) {
    const wrapped = function (view) {
      if (view !== 'reels') {
        document.querySelectorAll('#reelsList .reel-autoplay-video').forEach((video) => video.pause());
      }
      return originalNavigate.apply(this, arguments);
    };
    wrapped.__scopeReelPauseWrapped = true;
    window.navigateScope = wrapped;
  }
})();


/* SCOPE profile scroll + direct-message handoff hardening (Dec 30). */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.id = 'scope-profile-scroll-and-dm-handoff-v2';
  style.textContent = `
    /* Profile is one continuous scroll surface between the fixed app bars. */
    body.scope-app #scopeProfileModal.open {
      position: fixed !important;
      inset: var(--scope-header-bottom, 150px) 0 var(--scope-dock-height, 80px) 0 !important;
      display: block !important;
      width: 100vw !important;
      height: auto !important;
      max-height: none !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      overscroll-behavior-y: contain !important;
      touch-action: pan-y !important;
      align-items: initial !important;
      justify-content: initial !important;
      box-sizing: border-box !important;
    }
    body.scope-app #scopeProfileModal.open > .scope-modal-inner {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      min-height: 100% !important;
      max-height: none !important;
      margin: 0 !important;
      padding: 12px 14px 28px !important;
      overflow: visible !important;
      border-radius: 0 !important;
      box-sizing: border-box !important;
    }
    body.scope-app #scopeProfileModal.open #scopeProfileContent {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow: visible !important;
      padding: 12px 0 30px !important;
      touch-action: pan-y !important;
    }
    body.scope-app #scopeProfileModal.open #scopeProfileContent > * {
      max-width: 100% !important;
    }
    /* Direct-message thread has a bounded history scroller and a fixed composer row. */
    @media (max-width: 850px) {
      body.scope-app #messages #chatThreadView {
        display: flex !important;
        flex-direction: column !important;
        min-height: 0 !important;
        height: auto !important;
        max-height: none !important;
        overflow: hidden !important;
      }
      body.scope-app #messages #chatThreadView.hidden {
        display: none !important;
      }
      body.scope-app #messages #chatThreadView #chatMessages {
        flex: 1 1 0 !important;
        min-height: 0 !important;
        height: 0 !important;
        max-height: none !important;
        overflow-x: hidden !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        overscroll-behavior: contain !important;
      }
      body.scope-app #messages #chatThreadView > .inline:has(#chatInput) {
        flex: 0 0 auto !important;
        position: relative !important;
        z-index: 2 !important;
        background: #091426 !important;
        padding-bottom: max(6px, env(safe-area-inset-bottom)) !important;
      }
    }
  `;
  document.head.appendChild(style);

  /* A profile's Message action must always open that exact member's DM thread. */
  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('#scopeProfileContent .post-actions button, .member-card .post-actions button')
      : null;
    if (!button || !/^message$/i.test((button.textContent || '').trim())) return;
    const modal = document.getElementById('scopeProfileModal');
    const card = button.closest('.member-card');
    const id = (modal && modal.dataset.scopeProfileId) ||
      (card && getInlineId(card, /openScopeProfile\\s*\\(\\s*['"]([^'"]+)['"]\\s*\\)/));
    if (!id || !window.currentUser || id === window.currentUser.id) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    const run = async function () {
      try {
        if (typeof window.closeScopeProfile === 'function') window.closeScopeProfile();
        if (typeof window.openChatWith !== 'function') throw new Error('Messaging is not ready. Please try again.');
        await window.openChatWith(id);
        document.querySelectorAll('#dashboard>.scope-view, main>section.scope-view')
          .forEach(view => view.classList.toggle('active', view.id === 'messages'));
        document.getElementById('inboxView')?.classList.add('hidden');
        document.getElementById('aiChatThreadView')?.classList.add('hidden');
        document.getElementById('chatThreadView')?.classList.remove('hidden');
        const input = document.getElementById('chatInput');
        if (input) input.focus({ preventScroll: true });
      } catch (error) {
        window.notify && window.notify('Could not open this conversation: ' + (error && error.message || error), true);
      }
    };
    void run();
  }, true);
})();


/* SCOPE finalisation pass: stable Reel playback, collapsing shortcut row, AI header alignment. */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.id = 'scope-finalisation-layout-v1';
  style.textContent = `
    @media (max-width: 850px) {
      html, body.scope-app {
        background: #101b32 !important;
      }
      body.scope-app header.scope-header {
        background: #101b32 !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        width: 100vw !important;
        max-width: 100vw !important;
        border-radius: 0 !important;
        padding-top: calc(10px + var(--scope-native-safe-top, env(safe-area-inset-top, 0px))) !important;
      }
      body.scope-app header.scope-header .scope-top-shortcuts {
        display: flex !important;
        max-height: 42px !important;
        opacity: 1 !important;
        overflow: hidden !important;
        transform: translateY(0) !important;
        transition: max-height 180ms cubic-bezier(.2,.75,.25,1), opacity 140ms ease, transform 180ms cubic-bezier(.2,.75,.25,1) !important;
        will-change: max-height, opacity, transform;
      }
      body.scope-app header.scope-header.scope-shortcuts-collapsed .scope-top-shortcuts {
        max-height: 0 !important;
        opacity: 0 !important;
        transform: translateY(-8px) !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        pointer-events: none !important;
      }
      body.scope-app header.scope-header {
        transition: none !important;
      }
      body.scope-app header.scope-header.scope-shortcuts-collapsed {
        gap: 0 !important;
        padding-bottom: 10px !important;
      }
      body.scope-app #reelsList.reels-snap {
        scroll-snap-type: none !important;
        scroll-behavior: auto !important;
      }
      body.scope-app #reelsList > .reel-card {
        scroll-snap-align: none !important;
        transform: none !important;
        animation: none !important;
      }
      body.scope-app #reelsList .reel-video-wrap,
      body.scope-app #reelsList .reel-video-wrap video {
        transform: none !important;
        animation: none !important;
      }
      body.scope-app #messages #aiChatThreadView > .split {
        display: flex !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 10px !important;
        width: 100% !important;
        min-height: 56px !important;
        max-height: none !important;
        padding: 8px 12px !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: inset 0 -1px 0 #d9e1e9 !important;
        box-sizing: border-box !important;
        overflow: visible !important;
      }
      body.scope-app #messages #aiChatThreadView > .split > .inline {
        display: flex !important;
        align-items: center !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        gap: 10px !important;
        border: 0 !important;
        background: transparent !important;
      }
      body.scope-app #messages #aiChatThreadView > .split > .inline > button {
        flex: 0 0 40px !important;
        width: 40px !important;
        height: 40px !important;
        position: relative !important;
        z-index: 2 !important;
      }
      body.scope-app #messages #aiChatThreadView .scope-ai-brand-avatar {
        position: relative !important;
        z-index: 2 !important;
        flex: 0 0 40px !important;
        width: 40px !important;
        height: 40px !important;
        border-radius: 50% !important;
        border: 1px solid #d6aa4b !important;
        background: #101b32 !important;
        overflow: hidden !important;
      }
      body.scope-app #messages #aiChatThreadView > .split::before,
      body.scope-app #messages #aiChatThreadView > .split::after {
        content: none !important;
        display: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  /* Hide only the shortcut row while the main workspace scrolls upward; keep the logo row fixed. */
  function installHeaderScroll() {
    const header = document.querySelector('body.scope-app header.scope-header');
    const main = document.querySelector('body.scope-app main');
    if (!header || !main || document.documentElement.dataset.scopeHeaderScrollBound === '1') return;
    document.documentElement.dataset.scopeHeaderScrollBound = '1';
    const positions = new WeakMap();
    let accumulated = 0;
    const updateBottom = function () {
      const bottom = Math.ceil(header.getBoundingClientRect().bottom);
      document.documentElement.style.setProperty('--scope-header-bottom', bottom + 'px');
    };
    document.addEventListener('scroll', function (event) {
      const target = event.target && event.target.nodeType === 1 ? event.target : main;
      const now = target === document.documentElement || target === document.body
        ? (window.scrollY || 0)
        : (Number(target.scrollTop) || 0);
      const previous = positions.get(target);
      positions.set(target, now);
      if (previous === undefined) return;
      const delta = now - previous;
      /* Detail-thread scrolling must not fight the fixed header or animate its shortcut row. */
      if (document.getElementById('scopeFocusedCommentsOverlay')?.classList.contains('open') ||
          target.closest?.('#aiChatThreadView')) return;
      if (target === main && now <= 8) {
        accumulated = 0;
        header.classList.remove('scope-shortcuts-collapsed');
      } else if (Math.abs(delta) >= 2) {
        accumulated += delta;
        if (accumulated > 12) {
          header.classList.add('scope-shortcuts-collapsed');
          accumulated = 0;
        } else if (accumulated < -8) {
          header.classList.remove('scope-shortcuts-collapsed');
          accumulated = 0;
        }
      }
      requestAnimationFrame(updateBottom);
    }, { passive: true, capture: true });
    window.addEventListener('resize', updateBottom, { passive: true });
    header.addEventListener('transitionend', function (event) {
      if (event.target !== header && !event.target.classList.contains('scope-top-shortcuts')) return;
      updateBottom();
    });
    updateBottom();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHeaderScroll, { once: true });
  } else installHeaderScroll();
  const bodyObserver = new MutationObserver(installHeaderScroll);
  bodyObserver.observe(document.documentElement, { childList: true, subtree: true });

  /* One lazy-loading observer owns Reel playback: never start every Reel together. */
  window.bindReelsAutoplay = function () {
    if (window.reelsObserver) window.reelsObserver.disconnect();
    const videos = Array.from(document.querySelectorAll('#reelsSection .reel-autoplay-video, #reelsList .reel-autoplay-video'));
    videos.forEach(function (video) {
      video.pause();
      video.dataset.scopeReelActive = '0';
      video.preload = 'none';
      video.playsInline = true;
      video.loop = true;
      video.muted = !window.scopeReelAudioUnlocked || video.dataset.scopeUserMuted === '1';
      video.defaultMuted = video.muted;
    });
    if (!('IntersectionObserver' in window)) {
      let ticking = false;
      const activateVisible = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          const visible = videos.filter(function (video) {
            const rect = video.getBoundingClientRect();
            const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
            return visibleHeight / Math.max(1, rect.height) >= 0.6;
          }).sort(function (a, b) {
            return Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top);
          })[0];
          videos.forEach(function (video) {
            video.dataset.scopeReelActive = video === visible ? '1' : '0';
            if (video !== visible) video.pause();
          });
          if (visible) {
            if (!visible.dataset.loaded && visible.dataset.src) {
              visible.src = visible.dataset.src;
              visible.dataset.loaded = '1';
              visible.load();
            }
            visible.muted = !window.scopeReelAudioUnlocked || visible.dataset.scopeUserMuted === '1';
            visible.play().catch(function () {});
          }
        });
      };
      if (window.scopeReelFallbackHandler) {
        window.removeEventListener('scroll', window.scopeReelFallbackHandler);
        window.removeEventListener('resize', window.scopeReelFallbackHandler);
      }
      window.scopeReelFallbackHandler = activateVisible;
      window.addEventListener('scroll', activateVisible, { passive: true });
      window.addEventListener('resize', activateVisible, { passive: true });
      activateVisible();
      return;
    }
    window.reelsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          videos.forEach(function (other) { other.dataset.scopeReelActive = other === video ? '1' : '0'; if (other !== video) other.pause(); });
          if (!video.dataset.loaded && video.dataset.src) {
            video.src = video.dataset.src;
            video.dataset.loaded = '1';
            video.preload = 'auto';
            video.load();
          }
          const nextVideo = videos[videos.indexOf(video) + 1];
          if (nextVideo && !nextVideo.dataset.loaded && nextVideo.dataset.src) {
            nextVideo.src = nextVideo.dataset.src;
            nextVideo.dataset.loaded = '1';
            nextVideo.preload = 'metadata';
            nextVideo.load();
          }
          video.muted = !window.scopeReelAudioUnlocked || video.dataset.scopeUserMuted === '1';
          video.defaultMuted = video.muted;
          const playWhenReady = function () {
            if (video.isConnected && !document.hidden && video.dataset.scopeReelActive === '1') video.play().catch(function () {});
          };
          if (video.readyState >= 2) playWhenReady();
          else {
            video.addEventListener('canplay', playWhenReady, { once: true });
          }
        } else {
          video.dataset.scopeReelActive = '0';
          video.pause();
        }
      });
    }, { threshold: [0.2, 0.6, 0.85] });
    videos.forEach(function (video) { window.reelsObserver.observe(video); });
  };

})();

/* SCOPE shortcut-row collapse correction: reclaim the row's layout height. */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.id = 'scope-shortcut-row-space-reclaim-v1';
  style.textContent = `
    @media (max-width: 850px) {
      body.scope-app header.scope-header .scope-top-shortcuts {
        box-sizing: border-box !important;
        flex: 0 0 42px !important;
        height: 42px !important;
        min-height: 42px !important;
        max-height: 42px !important;
        margin-block: 0 !important;
        padding-block: 0 !important;
        overflow: hidden !important;
        transform: none !important;
        transition:
          height 180ms cubic-bezier(.2,.75,.25,1),
          min-height 180ms cubic-bezier(.2,.75,.25,1),
          max-height 180ms cubic-bezier(.2,.75,.25,1),
          flex-basis 180ms cubic-bezier(.2,.75,.25,1),
          opacity 140ms ease !important;
      }
      body.scope-app header.scope-header.scope-shortcuts-collapsed .scope-top-shortcuts {
        flex: 0 0 0px !important;
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        margin-block: 0 !important;
        padding-block: 0 !important;
        border-width: 0 !important;
        opacity: 0 !important;
        transform: none !important;
        overflow: hidden !important;
        pointer-events: none !important;
      }
      body.scope-app header.scope-header.scope-shortcuts-collapsed {
        gap: 0 !important;
      }
    }
  `;
  document.head.appendChild(style);
})();
