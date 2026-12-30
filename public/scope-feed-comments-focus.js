/* SCOPE: comments open only on explicit tap, on a plain comments-only surface. */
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
    overlay.innerHTML =
      '<button type="button" aria-label="Close comments" id="scopeFocusedCommentsClose" class="scope-focused-comments-close">✕</button>' +
      '<div class="scope-focused-comments-stage" id="scopeFocusedCommentsStage"></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#scopeFocusedCommentsClose').addEventListener('click', closeFocusedComments);
    return overlay;
  }

  function closeFocusedComments() {
    if (!active) return;
    const { panel, placeholder, originalClass, originalStyle } = active;
    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(panel, placeholder);
      placeholder.remove();
    }
    panel.className = originalClass;
    if (originalStyle === null) panel.removeAttribute('style');
    else panel.setAttribute('style', originalStyle);
    document.getElementById('scopeFocusedCommentsOverlay')?.remove();
    active = null;
  }

  function openFocusedComments(button) {
    const card = button.closest('.feed-card');
    if (!card || active) return;
    const panel = card.querySelector('.scope-editbox[id^="scope-comments-"]');
    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    const placeholder = document.createElement('div');
    placeholder.className = 'scope-focused-comments-placeholder';
    placeholder.style.height = Math.max(1, rect.height) + 'px';
    placeholder.style.width = '100%';
    placeholder.setAttribute('aria-hidden', 'true');

    active = {
      panel,
      placeholder,
      originalClass: panel.className,
      originalStyle: panel.hasAttribute('style') ? panel.getAttribute('style') : null
    };
    panel.parentNode.insertBefore(placeholder, panel);

    const overlay = ensureOverlay();
    overlay.classList.add('open');
    overlay.querySelector('#scopeFocusedCommentsStage').appendChild(panel);
    panel.classList.remove('hidden');
    panel.classList.add('scope-focused-comments-active');
    panel.style.display = 'block';
    overlay.querySelector('#scopeFocusedCommentsStage').scrollTop = 0;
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
  style.id = 'scope-focused-comments-style-v2';
  style.textContent = `
    /* Comments never appear inline in the feed; the panel is moved only after a tap. */
    body.scope-app .feed-card .scope-editbox[id^="scope-comments-"]:not(.scope-focused-comments-active) {
      display:none!important;
    }
    #scopeFocusedCommentsOverlay {
      display:none;
      position:fixed;
      top:var(--scope-header-bottom,150px);
      bottom:var(--scope-dock-height,72px);
      left:0;
      right:0;
      z-index:1450;
      background:var(--bg,inherit);
      color:inherit;
      flex-direction:column;
      min-height:0;
      overflow:hidden;
      padding:0;
      box-sizing:border-box;
    }
    #scopeFocusedCommentsOverlay.open { display:flex; }
    .scope-focused-comments-close {
      position:absolute;
      top:5px;
      right:10px;
      z-index:10;
      width:36px;
      height:36px;
      padding:0;
      border:0;
      border-radius:0;
      background:transparent;
      color:inherit;
      font-size:20px;
      font-weight:700;
      box-shadow:none;
    }
    .scope-focused-comments-stage {
      flex:1 1 auto;
      min-height:0;
      height:100%;
      overflow-y:auto;
      overflow-x:hidden;
      display:block;
      padding:42px 12px 14px;
      overscroll-behavior-y:contain;
      -webkit-overflow-scrolling:touch;
      touch-action:pan-y;
      scrollbar-width:none;
    }
    #scopeFocusedCommentsStage > .scope-editbox[id^="scope-comments-"] {
      display:block!important;
      width:100%!important;
      max-width:none!important;
      min-height:0!important;
      height:auto!important;
      max-height:none!important;
      margin:0!important;
      padding:0!important;
      border:0!important;
      border-radius:0!important;
      outline:0!important;
      box-shadow:none!important;
      background:transparent!important;
      color:inherit!important;
      overflow:visible!important;
      box-sizing:border-box!important;
    }
    /* Plain comments: no added cards, colored panels, outlines or decorative bubbles. */
    #scopeFocusedCommentsStage .scope-comment,
    #scopeFocusedCommentsStage .scope-comment .scope-comment {
      display:block!important;
      width:100%!important;
      max-width:100%!important;
      min-width:0!important;
      margin:0!important;
      padding:9px 0!important;
      border:0!important;
      border-radius:0!important;
      outline:0!important;
      box-shadow:none!important;
      background:transparent!important;
      color:inherit!important;
      overflow-wrap:anywhere!important;
      box-sizing:border-box!important;
    }
    #scopeFocusedCommentsStage .scope-comment .post-text,
    #scopeFocusedCommentsStage .scope-comment .post-text *,
    #scopeFocusedCommentsStage .scope-comment .scope-mini,
    #scopeFocusedCommentsStage .scope-comment .comment-actions,
    #scopeFocusedCommentsStage .scope-comment .comment-actions button {
      color:inherit!important;
    }
    #scopeFocusedCommentsStage .scope-comment .comment-reaction-attachment,
    #scopeFocusedCommentsStage .scope-comment .comm-react-chip {
      background:transparent!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
      color:inherit!important;
    }
    #scopeFocusedCommentsStage .scope-comment .comment-actions button {
      background:transparent!important;
      border:0!important;
      box-shadow:none!important;
    }
    .scope-focused-comments-placeholder { pointer-events:none; }
  `;
  document.head.appendChild(style);
})();
