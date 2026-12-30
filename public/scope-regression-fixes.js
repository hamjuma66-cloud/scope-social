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
        top: max(8px, var(--scope-native-safe-top, env(safe-area-inset-top, 0px))) !important;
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
      const profile = $('scopeProfileModal');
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


/* SCOPE focused visual polish and safe post-link support — isolated release patch. */
(function () {
  'use strict';

  if (!document.getElementById('scope-status-profile-link-polish-v1')) {
    const style = document.createElement('style');
    style.id = 'scope-status-profile-link-polish-v1';
    style.textContent = `
      /* Replace the old white 2px top hairline with a quiet SCOPE navy tone.
         This does not change the header, safe-area inset, or navigation geometry. */
      @media (max-width: 850px) {
        html::before {
          background: #11283f !important;
          border: 0 !important;
          box-shadow: none !important;
        }
      }

      /* Profiles use the same clean white canvas as the rest of the app. */
      body.scope-app #scopeProfileModal,
      body.scope-app #scopeProfileModal > .scope-modal-inner,
      body.scope-app #scopeProfileModal #scopeProfileContent {
        background: #ffffff !important;
        color: #172033 !important;
        border-color: #e2e8f0 !important;
      }
      body.scope-app #scopeProfileModal > .scope-modal-inner > .split {
        background: #ffffff !important;
        color: #172033 !important;
        border-bottom-color: #e2e8f0 !important;
      }
      body.scope-app #scopeProfileModal #scopeProfileContent .profile-detail,
      body.scope-app #scopeProfileModal #scopeProfileContent .scope-editbox,
      body.scope-app #scopeProfileModal #scopeProfileContent .feed-card,
      body.scope-app #scopeProfileModal #scopeProfileContent .member-card,
      body.scope-app #scopeProfileModal #scopeProfileContent .card,
      body.scope-app #scopeProfileModal #scopeProfileContent .empty,
      body.scope-app #scopeProfileModal #scopeProfileContent .repost-embed {
        background: #ffffff !important;
        color: #172033 !important;
        border-color: #e2e8f0 !important;
        box-shadow: none !important;
      }
      body.scope-app #scopeProfileModal #scopeProfileContent h1,
      body.scope-app #scopeProfileModal #scopeProfileContent h2,
      body.scope-app #scopeProfileModal #scopeProfileContent h3,
      body.scope-app #scopeProfileModal #scopeProfileContent h4,
      body.scope-app #scopeProfileModal #scopeProfileContent p,
      body.scope-app #scopeProfileModal #scopeProfileContent b,
      body.scope-app #scopeProfileModal #scopeProfileContent strong,
      body.scope-app #scopeProfileModal #scopeProfileContent .profile-detail span {
        color: #172033 !important;
      }
      body.scope-app #scopeProfileModal #scopeProfileContent .scope-mini,
      body.scope-app #scopeProfileModal #scopeProfileContent .sub,
      body.scope-app #scopeProfileModal #scopeProfileContent .muted,
      body.scope-app #scopeProfileModal #scopeProfileContent .stats,
      body.scope-app #scopeProfileModal #scopeProfileContent label,
      body.scope-app #scopeProfileModal #scopeProfileContent .profile-detail strong {
        color: #64748b !important;
      }
      body.scope-app #scopeProfileModal #scopeProfileContent input,
      body.scope-app #scopeProfileModal #scopeProfileContent textarea,
      body.scope-app #scopeProfileModal #scopeProfileContent select {
        background: #ffffff !important;
        color: #172033 !important;
        border-color: #cbd5e1 !important;
      }
      body.scope-app #scopeProfileModal #scopeProfileContent .scope-chip {
        background: #f1f5f9 !important;
        color: #9a6a13 !important;
        border-color: #dbe3ed !important;
      }

      /* External post URLs look like links and remain easy to tap on phones. */
      body.scope-app .scope-post-link {
        color: #1764a4 !important;
        text-decoration: underline !important;
        text-decoration-thickness: 1px !important;
        text-underline-offset: 2px !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
        cursor: pointer !important;
      }
    `;
    document.head.appendChild(style);
  }

  const urlPattern = /(?:https?:\\/\\/|www\\.)[^\\s<>"']+/gi;

  function linkifyTextNode(node) {
    const value = node.nodeValue || '';
    if (!/(?:https?:\\/\\/|www\\.)/i.test(value)) return false;

    const parent = node.parentElement;
    if (!parent || parent.closest('a,button,script,style,textarea,input,select,.mention-link,.scope-chip,.scope-post-link')) return false;

    const matches = [...value.matchAll(urlPattern)];
    if (!matches.length) return false;

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    let changed = false;

    for (const match of matches) {
      let candidate = match[0];
      let trailing = '';
      while (/[.,!?;:)}\\]]$/.test(candidate)) {
        trailing = candidate.slice(-1) + trailing;
        candidate = candidate.slice(0, -1);
      }
      if (!candidate) continue;

      const href = /^www\\./i.test(candidate) ? 'https://' + candidate : candidate;
      let parsed;
      try {
        parsed = new URL(href);
      } catch (_) {
        continue;
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;

      fragment.appendChild(document.createTextNode(value.slice(cursor, match.index)));
      const anchor = document.createElement('a');
      anchor.className = 'scope-post-link';
      anchor.href = parsed.href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer nofollow';
      anchor.textContent = candidate;
      anchor.setAttribute('aria-label', 'Open link: ' + candidate);
      fragment.appendChild(anchor);
      if (trailing) fragment.appendChild(document.createTextNode(trailing));
      cursor = match.index + match[0].length;
      changed = true;
    }

    if (!changed) return false;
    fragment.appendChild(document.createTextNode(value.slice(cursor)));
    node.parentNode.replaceChild(fragment, node);
    return true;
  }

  function linkifyPostText(root) {
    if (!root || !root.querySelectorAll) return;
    const containers = [];
    if (root.matches && root.matches('.post-text,.post-template-content')) containers.push(root);
    root.querySelectorAll('.feed-card .post-text, .feed-card .post-template-content, #scopeProfileContent .post-text, #scopeProfileContent .post-template-content')
      .forEach(el => containers.push(el));

    for (const container of containers) {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (/(?:https?:\\/\\/|www\\.)/i.test(node.nodeValue || '') &&
            !node.parentElement?.closest('a,button,script,style,textarea,input,select,.mention-link,.scope-chip,.scope-post-link')) {
          nodes.push(node);
        }
      }
      nodes.forEach(linkifyTextNode);
    }
  }

  linkifyPostText(document);

  if (!window.__scopePostUrlLinkifierV1) {
    window.__scopePostUrlLinkifierV1 = true;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) linkifyPostText(node);
          else if (node.nodeType === Node.TEXT_NODE) {
            const parent = node.parentElement?.closest('.post-text,.post-template-content');
            if (parent) linkifyPostText(parent);
          }
        });
      }
    });
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });

    /* In the APK, open external URLs in Android's browser via the native bridge.
       On the web, the normal new-tab link behaviour is retained. */
    document.addEventListener('click', function (event) {
      const anchor = event.target && event.target.closest
        ? event.target.closest('a.scope-post-link')
        : null;
      if (!anchor) return;
      const bridge = window.ScopeExternalLinks;
      if (!bridge || typeof bridge.openExternal !== 'function') return;
      event.preventDefault();
      try {
        bridge.openExternal(anchor.href);
      } catch (error) {
        window.open(anchor.href, '_blank', 'noopener,noreferrer');
      }
    }, true);
  }
})();
