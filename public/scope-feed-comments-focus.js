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
    overlay.innerHTML = '<div class="scope-focused-comments-bar"><strong>Post comments</strong><button type="button" aria-label="Close comments" id="scopeFocusedCommentsClose">✕</button></div><div class="scope-focused-comments-stage" id="scopeFocusedCommentsStage"></div>';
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
      background:#f5f7fa; color:#172033;
      flex-direction:column; min-height:0; overflow:hidden;
      padding:0 10px max(8px,env(safe-area-inset-bottom));
      box-sizing:border-box;
    }
    #scopeFocusedCommentsOverlay.open { display:flex; }
    .scope-focused-comments-bar {
      flex:0 0 46px; display:flex; align-items:center;
      justify-content:space-between; gap:12px;
      padding:0 5px; border-bottom:1px solid #d5dbe5;
      color:#172033; background:#f5f7fa;
    }
    .scope-focused-comments-bar button {
      width:38px; height:38px; border:1px solid #cbd2dd;
      border-radius:50%; background:#fff; color:#172033;
      font-size:18px; font-weight:700;
    }
    .scope-focused-comments-stage {
      flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden;
      display:block; padding-top:7px; overscroll-behavior:contain;
      -webkit-overflow-scrolling:touch;
    }
    .scope-focused-comments-card {
      display:flex!important; flex:0 0 auto!important;
      flex-direction:column!important; min-height:0!important;
      max-height:none!important; height:auto!important;
      overflow:visible!important; margin:0!important;
      border:0!important; box-shadow:none!important;
      box-sizing:border-box!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] {
      display:flex!important; flex:0 0 auto!important;
      flex-direction:column!important; min-height:0!important;
      max-height:none!important; height:auto!important; overflow:visible!important;
      border:0!important; box-shadow:none!important;
      padding:8px 4px max(16px,env(safe-area-inset-bottom))!important;
      margin:0!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] > .scope-comment {
      flex:0 0 auto!important;
    }
    .scope-focused-comments-card > .scope-editbox[id^="scope-comments-"] > .inline {
      flex:0 0 auto!important;
      position:sticky!important; bottom:0!important;
      z-index:5!important; background:#f5f7fa!important;
      padding:8px 0!important;
    }
    .scope-focused-post-placeholder { pointer-events:none; }
    @media (max-width:520px) {
      #scopeFocusedCommentsOverlay { padding-left:7px; padding-right:7px; }
      .scope-focused-comments-card { border-radius:0!important; }
    }
  `;
  document.head.appendChild(style);
})();
