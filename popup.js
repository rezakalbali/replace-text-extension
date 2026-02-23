(function () {
  'use strict';

  const STORAGE_KEY = 'replacements';
  const listEl = document.getElementById('list');
  const emptyEl = document.getElementById('empty');
  const fromInput = document.getElementById('from');
  const toInput = document.getElementById('to');
  const addBtn = document.getElementById('add');
  const cancelBtn = document.getElementById('cancel');
  let editingIndex = null;

  function setEditMode(index) {
    editingIndex = index;
    addBtn.textContent = 'Update';
    cancelBtn.style.display = editingIndex !== null ? 'inline-block' : 'none';
  }

  function clearEditMode() {
    editingIndex = null;
    addBtn.textContent = 'Add';
    cancelBtn.style.display = 'none';
    fromInput.value = '';
    toInput.value = '';
    fromInput.focus();
  }

  function load() {
    chrome.storage.local.get([STORAGE_KEY], function (data) {
      const items = Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
      render(items);
    });
  }

  function save(items) {
    chrome.storage.local.set({ [STORAGE_KEY]: items }, function () {
      render(items);
    });
  }

  function render(items) {
    listEl.innerHTML = '';
    items.forEach(function (r, i) {
      const li = document.createElement('li');
      li.innerHTML =
        '<span class="text">' +
        '<span class="from">' + escapeHtml(r.from) + '</span> → ' +
        '<span class="to">' + escapeHtml(r.to) + '</span>' +
        '</span>' +
        '<span class="actions">' +
        '<button type="button" class="edit" data-index="' + i + '">Edit</button>' +
        '<button type="button" class="remove" data-index="' + i + '">Remove</button>' +
        '</span>';
      listEl.appendChild(li);
    });

    listEl.querySelectorAll('.edit').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const i = parseInt(btn.getAttribute('data-index'), 10);
        const r = items[i];
        fromInput.value = r.from || '';
        toInput.value = r.to || '';
        setEditMode(i);
        fromInput.focus();
      });
    });

    listEl.querySelectorAll('.remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const i = parseInt(btn.getAttribute('data-index'), 10);
        const next = items.filter(function (_, idx) { return idx !== i; });
        if (editingIndex === i) clearEditMode();
        else if (editingIndex !== null && editingIndex > i) editingIndex--;
        save(next);
      });
    });

    if (items.length === 0) {
      emptyEl.classList.add('visible');
      clearEditMode();
    } else {
      emptyEl.classList.remove('visible');
    }
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function add() {
    const from = (fromInput.value || '').trim();
    const to = (toInput.value || '').trim();
    if (!from) return;
    chrome.storage.local.get([STORAGE_KEY], function (data) {
      const items = Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
      if (editingIndex !== null) {
        items[editingIndex] = { from: from, to: to };
        clearEditMode();
      } else {
        const existing = items.findIndex(function (r) { return r.from === from; });
        const newItem = { from: from, to: to };
        if (existing >= 0) {
          items[existing] = newItem;
        } else {
          items.push(newItem);
        }
        fromInput.value = '';
        toInput.value = '';
        fromInput.focus();
      }
      save(items);
    });
  }

  addBtn.addEventListener('click', add);
  cancelBtn.addEventListener('click', clearEditMode);
  fromInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { toInput.focus(); }
  });
  toInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { add(); }
  });

  load();
  fromInput.focus();
})();
