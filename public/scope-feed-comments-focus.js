/* SCOPE: focused comments surface — preserve the original post template, remove wrapper frames. */
(function () {
  'use strict';
  if (window.__scopeFocusedCommentsInstalledV3) return;
  window.__scopeFocusedCommentsInstalledV3 = true;

  let active = null;

  function ensureOverlay() {
    let overlay = document.getElementById('scopeFocusedCommentsOverlay');
    if (overlay) return overlay;
    overlay = document.createElement('section');
    overlay.id = 'scopeFocusedCommentsOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Post comments');
    overlay.innerHTML =
      '<div class="scope-focused-comments-stage" id="scopeFocusedCommentsStage"><button type="button" aria-label="Close comments" id="scopeFocusedCommentsClose">×</button></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#scopeFocusedCommentsClose').addEventListener('click', closeFocusedComments);
    return overlay;
  }

  function makePostPreview(card) {
    const preview = document.createElement('div');
    preview.className = 'scope-focused-comments-post';
    const byline = card.querySelector('.byline');
    const postText = card.querySelector('.post-text');
    const media = card.querySelector('.post-image, .post-video');
    if (byline) {
      const author = byline.cloneNode(true);
      author.removeAttribute('onclick');
      author.querySelectorAll('[onclick]').forEach(node => node.removeAttribute('onclick'));
      preview.appendChild(author);
    }
    if (postText) {
      const post = postText.cloneNode(true);
      post.classList.remove('scope-read-more-ready', 'scope-read-collapsed', 'scope-read-expanded');
      post.removeAttribute('id');
      post.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      post.querySelectorAll('[onclick]').forEach(node => node.removeAttribute('onclick'));
      post.style.removeProperty('max-height');
      post.style.removeProperty('overflow');
      const original = window.getComputedStyle(postText);
      Object.assign(post.style, {
        width: original.width,
        maxWidth: '100%',
        minHeight: original.minHeight,
        aspectRatio: original.aspectRatio,
        padding: original.padding,
        margin: '0 auto',
        background: original.background,
        color: original.color,
        border: original.border,
        borderRadius: original.borderRadius,
        boxShadow: original.boxShadow,
        fontFamily: original.fontFamily,
        fontSize: original.fontSize,
        fontWeight: original.fontWeight,
        lineHeight: original.lineHeight,
        textAlign: original.textAlign,
        display: original.display,
        alignItems: original.alignItems,
        justifyContent: original.justifyContent,
        boxSizing: 'border-box',
        overflowWrap: 'anywhere'
      });
      preview.appendChild(post);
    } else if (media) {
      const copy = media.cloneNode(true);
      if (copy.tagName === 'VIDEO') {
        copy.pause?.();
        copy.removeAttribute('autoplay');
        copy.preload = 'none';
      }
      preview.appendChild(copy);
    }
    preview.querySelectorAll('[class*="suggested" i],[aria-label*="suggested" i],[data-testid*="suggested" i]').forEach(node=>node.remove());
    Array.from(preview.querySelectorAll('*')).filter(node=>/^suggested for you$/i.test((node.textContent||'').trim())).forEach(node=>node.remove());
    return preview;
  }

  function closeFocusedComments() {
    if (!active) return;
    const { panel, placeholder, originalClass, originalStyle, previousOverflow } = active;
    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(panel, placeholder);
      placeholder.remove();
    }
    panel.className = originalClass;
    if (originalStyle === null) panel.removeAttribute('style');
    else panel.setAttribute('style', originalStyle);
    document.body.style.overflow = previousOverflow;
    document.getElementById('scopeFocusedCommentsOverlay')?.remove();
    active = null;
  }

  function openFocusedComments(button) {
    const card = button.closest('.feed-card');
    if (!card || active) return;
    const panel = card.querySelector('.scope-editbox[id^="scope-comments-"]');
    if (!panel) return;

    const placeholder = document.createElement('div');
    placeholder.className = 'scope-focused-comments-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');

    active = {
      panel,
      placeholder,
      originalClass: panel.className,
      originalStyle: panel.hasAttribute('style') ? panel.getAttribute('style') : null,
      previousOverflow: document.body.style.overflow
    };
    panel.parentNode.insertBefore(placeholder, panel);

    const overlay = ensureOverlay();
    const stage = overlay.querySelector('#scopeFocusedCommentsStage');
    const closeButton=overlay.querySelector('#scopeFocusedCommentsClose');
    const preview = makePostPreview(card);
    stage.replaceChildren(closeButton, preview, panel);
    panel.classList.remove('hidden');
    panel.classList.add('scope-focused-comments-active');
    panel.style.display = 'block';
    document.body.style.overflow = 'hidden';
    overlay.classList.add('open');
    stage.scrollTop = 0;
    stage.setAttribute('aria-label', 'Post preview and comments');
    // Start at the original post. The post and comments share one natural scroll area.
    // Do not focus the composer automatically: mobile keyboards must not hide the post.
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
  style.id = 'scope-focused-comments-style-v3';
  style.textContent = `
    body.scope-app .feed-card .scope-editbox[id^="scope-comments-"]:not(.scope-focused-comments-active) {
      display:none!important;
    }
    #scopeFocusedCommentsOverlay {
      display:none!important;
      position:fixed!important;
      inset:var(--scope-header-bottom, 120px) 0 var(--scope-dock-height, 76px) 0!important;
      z-index:1100!important;
      background:#fff!important;
      color:#fff!important;
      flex-direction:column!important;
      min-height:0!important;
      overflow:hidden!important;
      padding:0!important;
      margin:0!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
      box-sizing:border-box!important;
    }
    #scopeFocusedCommentsOverlay.open { display:flex!important; }
    #scopeFocusedCommentsClose {
      align-self:flex-end!important;
      flex:0 0 32px!important;
      display:grid!important;
      place-items:center!important;
      width:32px!important;
      height:32px!important;
      min-width:32px!important;
      margin:0 0 -4px auto!important;
      padding:0!important;
      border:0!important;
      border-radius:0!important;
      background:transparent!important;
      color:#172033!important;
      box-shadow:none!important;
      font-size:25px!important;
      line-height:1!important;
      position:sticky!important;
      top:0!important;
      z-index:5!important;
    }
    #scopeFocusedCommentsStage {
      flex:1 1 auto!important;
      min-height:0!important;
      height:100%!important;
      width:100%!important;
      max-width:none!important;
      margin:0!important;
      overflow-y:auto!important;
      overflow-x:hidden!important;
      display:flex!important;
      flex-direction:column!important;
      gap:12px!important;
      padding:4px 12px 18px!important;
      background:#fff!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
      overscroll-behavior-y:contain!important;
      -webkit-overflow-scrolling:touch!important;
      touch-action:pan-y!important;
      scrollbar-width:none!important;
      box-sizing:border-box!important;
    }
    #scopeFocusedCommentsStage .scope-focused-comments-post {
      display:flex!important;
      flex-direction:column!important;
      gap:8px!important;
      width:100%!important;
      max-width:100%!important;
      margin:0!important;
      padding:0!important;
      border:0!important;
      border-radius:0!important;
      background:transparent!important;
      box-shadow:none!important;
      overflow:visible!important;
    }
    #scopeFocusedCommentsStage .scope-focused-comments-post>.byline {
      display:flex!important;
      align-items:center!important;
      gap:9px!important;
      margin:0!important;
      padding:0!important;
      background:transparent!important;
      border:0!important;
      box-shadow:none!important;
    }
    #scopeFocusedCommentsStage .scope-focused-comments-post>.post-template {
      display:block!important;
      width:min(100%,420px)!important;
      max-width:100%!important;
      margin:0 auto!important;
      box-sizing:border-box!important;
      overflow-wrap:anywhere!important;
    }
    #scopeFocusedCommentsStage > .scope-editbox[id^="scope-comments-"] {
      display:block!important;
      width:100%!important;
      max-width:none!important;
      min-width:0!important;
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
      color:#172033!important;
      overflow:visible!important;
      box-sizing:border-box!important;
    }
    #scopeFocusedCommentsStage .scope-comment {
      display:table!important;
      table-layout:auto!important;
      width:fit-content!important;
      max-width:min(88%,560px)!important;
      min-width:0!important;
      margin:8px 0 16px!important;
      padding:8px 11px 18px!important;
      border:1px solid #2875b8!important;
      border-radius:13px 13px 13px 4px!important;
      outline:0!important;
      box-shadow:0 2px 8px #0003!important;
      background:#123b67!important;
      color:#fff!important;
      overflow-wrap:anywhere!important;
      box-sizing:border-box!important;
    }
    #scopeFocusedCommentsStage .scope-comment .scope-comment {
      display:table!important;
      width:fit-content!important;
      max-width:min(88%,520px)!important;
      margin:6px 0 8px 12px!important;
      background:#174a78!important;
      border-color:#3986c3!important;
      color:#fff!important;
    }
    #scopeFocusedCommentsStage .scope-comment .post-text,
    #scopeFocusedCommentsStage .scope-comment .post-text *,
    #scopeFocusedCommentsStage .scope-comment .comment-actions {
      color:#fff!important;
    }
    #scopeFocusedCommentsStage .scope-comment .comment-reaction-attachment,
    #scopeFocusedCommentsStage .scope-comment .comm-react-chip {
      background:transparent!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
      color:#f5cf70!important;
    }
    #scopeFocusedCommentsStage .scope-comment .comment-actions button {
      background:transparent!important;
      border:0!important;
      box-shadow:none!important;
      color:#f5cf70!important;
    }
    #scopeFocusedCommentsStage .scope-comment .scope-mini{color:#dbeafe!important}
    #scopeFocusedCommentsStage .scope-comment .scope-comment{background:#174a78!important;color:#fff!important}
    #scopeFocusedCommentsStage .scope-comment .scope-mini{color:#dbeafe!important}
    #scopeFocusedCommentsStage .scope-editbox > .inline:last-child {
      position:sticky!important;
      bottom:0!important;
      z-index:6!important;
      display:flex!important;
      align-items:center!important;
      gap:7px!important;
      width:100%!important;
      margin:12px 0 0!important;
      padding:8px 0 max(8px,env(safe-area-inset-bottom))!important;
      background:#fff!important;
      border:0!important;
      border:0!important;
      border-radius:0!important;
      box-shadow:none!important;
    }
    #scopeFocusedCommentsStage .scope-editbox > .inline:last-child input {
      flex:1 1 auto!important;
      min-width:0!important;
      margin:0!important;
      background:#fff!important;
      color:#172033!important;
      border:1px solid #cbd5e1!important;
      border-radius:8px!important;
    }
    #scopeFocusedCommentsStage .scope-editbox > .inline:last-child button {
      flex:0 0 auto!important;
      box-shadow:none!important;
    }
    #scopeFocusedCommentsStage .scope-read-more {
      display:block!important;
      position:relative!important;
      clear:both!important;
      width:max-content!important;
      max-width:100%!important;
      margin:8px auto 10px!important;
      padding:6px 10px!important;
      line-height:1.25!important;
      white-space:nowrap!important;
    }
    /* Read-more controls stay in normal flow below the post; they never cover its text or template. */
    body.scope-app .feed-card > .scope-read-more,
    body.scope-app .feed-card > .repost-embed > .scope-read-more {
      display:flex!important;
      position:relative!important;
      float:none!important;
      clear:both!important;
      width:max-content!important;
      max-width:100%!important;
      min-height:32px!important;
      margin:8px 0 10px auto!important;
      padding:6px 10px!important;
      line-height:1.25!important;
      white-space:nowrap!important;
      box-sizing:border-box!important;
      z-index:auto!important;
    }
    body.scope-app .feed-card > .post-text.scope-read-collapsed,
    body.scope-app .feed-card > .repost-embed > .post-text.scope-read-collapsed {
      position:relative!important;
      z-index:auto!important;
    }
    .scope-focused-comments-placeholder { display:none!important; }
    @media(max-width:600px) {
      #scopeFocusedCommentsStage { padding-left:12px!important;padding-right:12px!important; }
    }
  `;
  document.head.appendChild(style);
})();
