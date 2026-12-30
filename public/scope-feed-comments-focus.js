/* SCOPE focused post-comments view: isolate one post while its comments are open. */
(function () {
  'use strict';
  if (window.__scopeFocusedCommentsInstalled) return;
  window.__scopeFocusedCommentsInstalled = true;

  let active = null;

  function ensureOverlay() {
    let overlay = document.getElementById('scopeFocusedCommentsOverlay');
    if (overlay) return overlay;
    overlay = document.createElement('section');
    overlay.id = 'scopeFocusedCommentsOverlay';
    overlay.setAttribute('aria-label', 'Post comments');
    overlay.innerHTML = '<button type="button" aria-label="Close comments" id="scopeFocusedCommentsClose" class="scope-focused-comments-close">✕</button><div class="scope-focused-comments-stage" id="scopeFocusedCommentsStage"></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#scopeFocusedCommentsClose').addEventListener('click', closeFocusedComments);
    return overlay;
  }

  function closeFocusedComments() {
    if (!active) return;
    const { card, placeholder, panel } = active;
    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(card, placeholder);
      placeholder.remove();
    }
    if (panel) {
      panel.classList.add('hidden');
      panel.style.display = '';
    }
    card.classList.remove('scope-focused-comments-card');
    card.style.cssText = active.originalStyle || '';
    document.getElementById('scopeFocusedCommentsOverlay')?.remove();
    active = null;
  }

  function openFocusedComments(button) {
    const card = button.closest('.feed-card');
    if (!card || active) return;
    const panel = card.querySelector('.scope-editbox[id^="scope-comments-"]');
    if (!panel) return;
    const rect = card.getBoundingClientRect();
    const placeholder = document.createElement('div');
    placeholder.className = 'scope-focused-post-placeholder';
    placeholder.style.height = Math.max(1, rect.height) + 'px';
    placeholder.style.width = '100%';
    placeholder.setAttribute('aria-hidden', 'true');

    active = { card, placeholder, panel, originalStyle: card.getAttribute('style') || '' };
    card.parentNode.insertBefore(placeholder, card);
    const overlay = ensureOverlay();
    overlay.classList.add('open');
    overlay.querySelector('#scopeFocusedCommentsStage').appendChild(card);
    card.classList.add('scope-focused-comments-card');
    panel.classList.remove('hidden');
    panel.style.display = 'flex';
    panel.scrollTop = 0;
    overlay.querySelector('#scopeFocusedCommentsClose').focus({ preventScroll: true });
  }

  document.addEventListener('click', function (event) {
    const button = event.target && event.target.closest
      ? event.target.closest('.feed-card .post-actions button[onclick*="openPostComments"], .feed-card .post-actions button[onclick*="scopeToggleComments"]')
      : null;
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    if (active) closeFocusedComments();
    else openFocusedComments(button);
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && active) {
      event.preventDefault();
      closeFocusedComments();
    }
  });
  window.scopeCloseFocusedComments = closeFocusedComments;

  const style = document.createElement('style');
  style.id = 'scope-focused-comments-style-v1';
  style.textContent = `
    #scopeFocusedCommentsOverlay {
      display:none; position:fixed;
      top:var(--scope-header-bottom,150px);
      bottom:var(--scope-dock-height,72px);
      left:0; right:0; z-index:1450;
      background:#09111f; color:#f5f7fc;
      flex-direction:column; min-height:0; overflow:hidden;
      padding:0; box-sizing:border-box;
    }
    #scopeFocusedCommentsOverlay.open { display:flex; }
    .scope-focused-comments-close {
      position:absolute; top:8px; right:12px; z-index:10;
      width:36px; height:36px; border:1px solid #8c6c32;
      border-radius:50%; background:#e9b94e; color:#172033;
      font-size:18px; font-weight:800;
    }
    .scope-focused-comments-stage {
      flex:1 1 auto; min-height:0; height:100%;
      overflow-y:auto; overflow-x:hidden; display:block;
      padding:8px 10px 20px; overscroll-behavior-y:contain;
      -webkit-overflow-scrolling:touch; touch-action:pan-y;
      scrollbar-width:none;
    }
    .scope-focused-comments-card {
      display:block!important; min-height:0!important;
      max-height:none!important; height:auto!important;
      overflow:visible!important; margin:0 0 12px!important;
      box-sizing:border-box!important;
      background:#101d31!important;
      border:1px solid #2b3b54!important;
      border-radius:14px!important;
      padding:14px!important;
      box-shadow:none!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] {
      display:block!important; min-height:0!important;
      max-height:none!important; height:auto!important;
      overflow:visible!important; border:0!important;
      box-shadow:none!important; padding:8px 0 16px!important;
      margin:0!important; background:transparent!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] > * {
      flex-shrink:0!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] > .inline {
      position:relative!important; bottom:auto!important;
      z-index:1!important; background:transparent!important;
      padding:8px 0!important;
    }
    .scope-focused-post-placeholder { pointer-events:none; }
  `;
  `;
  document.head.appendChild(style);
})();
