/* SCOPE shortcut selection: synchronise all five shortcuts immediately. */
(function () {
  'use strict';
  const selector = '.scope-top-shortcuts [data-scope-shortcut]';
  function select(key) {
    if (!key) return;
    document.querySelectorAll(selector).forEach(button => {
      const active = button.dataset.scopeShortcut === key;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest(selector);
    if (button) select(button.dataset.scopeShortcut);
  }, true);
  const original = window.scopeTopGo;
  if (typeof original === 'function' && !original.__scopeShortcutSynced) {
    const wrapped = function (key) {
      select(key);
      const result = original.apply(this, arguments);
      select(key);
      requestAnimationFrame(() => select(key));
      return result;
    };
    wrapped.__scopeShortcutSynced = true;
    window.scopeTopGo = wrapped;
  }
  const style = document.createElement('style');
  style.id = 'scope-shortcut-selection-fix-v1';
  style.textContent = `
    body.scope-app nav.scope-top-shortcuts [data-scope-shortcut]{
      position:relative!important;transition:background-color .08s linear,border-color .08s linear,color .08s linear!important;
      -webkit-tap-highlight-color:transparent;
    }
    body.scope-app nav.scope-top-shortcuts [data-scope-shortcut].active{
      background:#f0c45b!important;color:#142033!important;-webkit-text-fill-color:#142033!important;
      border:1px solid #f0c45b!important;box-shadow:0 0 0 1px #f0c45b55!important;
      opacity:1!important;transform:none!important;
    }
  `;
  document.head.appendChild(style);
})();