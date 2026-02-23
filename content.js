(function () {
  'use strict';

  const STORAGE_KEY = 'replacements';
  let replacements = [];
  let floatingBtn = null;
  let currentMatch = null; // { el, from, to }
  let activeEl = null;

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** True if text ends with the given word (as a separate word). */
  function endsWithWord(text, word) {
    if (!word || text.length < word.length) return false;
    const escaped = escapeRegex(word);
    const re = new RegExp('(^|\\s)' + escaped + '$');
    return re.test(text);
  }

  function getMatchedReplacement(text) {
    if (!text) return null;
    const trimmed = text.trimEnd();
    for (const r of replacements) {
      if (!r.from) continue;
      if (endsWithWord(trimmed, r.from)) return r;
    }
    return null;
  }

  function createFloatingButton() {
    if (floatingBtn) return floatingBtn;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'replace-text-floating-btn';
    btn.textContent = 'Replace';
    btn.setAttribute('aria-label', 'Replace with defined value (Ctrl+Enter)');
    btn.setAttribute('title', 'Replace (Ctrl+Enter)');
    btn.addEventListener('click', applyReplacement);
    document.body.appendChild(btn);
    floatingBtn = btn;
    return btn;
  }

  function hideFloatingButton() {
    if (floatingBtn) {
      floatingBtn.classList.remove('replace-text-visible');
      floatingBtn.style.top = '';
      floatingBtn.style.left = '';
    }
    currentMatch = null;
    activeEl = null;
  }

  function positionButton(el) {
    const btn = createFloatingButton();
    const rect = el.getBoundingClientRect();
    const dir = getComputedStyle(el).direction || 'ltr';
    // Above the field, at inset-inline-start (start of field per direction)
    btn.style.top = (rect.top - btn.offsetHeight - 4) + 'px';
    if (dir === 'rtl') {
      btn.style.left = (rect.right - btn.offsetWidth - 8) + 'px';
    } else {
      btn.style.left = (rect.left + 8) + 'px';
    }
    btn.classList.add('replace-text-visible');
  }

  function getElementText(el) {
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return el.value;
    if (el.isContentEditable) return (el.innerText || el.textContent || '').trim();
    return '';
  }

  function setElementText(el, newValue) {
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.value = newValue;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    if (el.isContentEditable) {
      el.textContent = newValue;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }

  function applyReplacement() {
    if (!currentMatch || !currentMatch.el) return;
    const el = currentMatch.el;
    const { from, to } = currentMatch;
    const text = getElementText(el);
    const trimmed = text.trimEnd();
    if (!endsWithWord(trimmed, from)) return;

    const escaped = escapeRegex(from);
    const re = new RegExp('(^|\\s)(' + escaped + ')$');
    const newValue = trimmed.replace(re, '$1' + to);
    setElementText(el, newValue);

    hideFloatingButton();
    el.focus();
  }

  function isEditableElement(el) {
    if (!el || !el.nodeName) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
    return el.isContentEditable === true;
  }

  function onInput(e) {
    const el = e.target;
    if (!isEditableElement(el)) return;

    const text = getElementText(el);
    const match = getMatchedReplacement(text);

    if (match) {
      currentMatch = { el, from: match.from, to: match.to };
      activeEl = el;
      positionButton(el);
    } else {
      if (activeEl === el) hideFloatingButton();
    }
  }

  function onScrollOrResize() {
    if (currentMatch && currentMatch.el && floatingBtn && floatingBtn.classList.contains('replace-text-visible')) {
      positionButton(currentMatch.el);
    }
  }

  function onFocusOut(e) {
    const el = e.target;
    if (!isEditableElement(el)) return;
    if (floatingBtn && e.relatedTarget === floatingBtn) return;
    if (activeEl === el) {
      setTimeout(() => {
        if (document.activeElement !== floatingBtn) hideFloatingButton();
      }, 150);
    }
  }

  function onKeyDown(e) {
    if (!floatingBtn || !floatingBtn.classList.contains('replace-text-visible') || !currentMatch || !currentMatch.el) return;
    if (document.activeElement !== currentMatch.el) return;
    const isShortcut = (e.key === 'Enter' && (e.ctrlKey || e.metaKey));
    if (!isShortcut) return;
    e.preventDefault();
    e.stopPropagation();
    applyReplacement();
  }

  function loadReplacements() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([STORAGE_KEY], (data) => {
        replacements = Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
      });
    }
  }

  function init() {
    loadReplacements();
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[STORAGE_KEY]) {
        replacements = Array.isArray(changes[STORAGE_KEY].newValue) ? changes[STORAGE_KEY].newValue : [];
      }
    });

    document.addEventListener('input', onInput, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
  }

  init();
})();
