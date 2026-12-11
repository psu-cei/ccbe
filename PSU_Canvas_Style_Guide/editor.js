// ---------------------------------------------------------------------------
// editor.html: Add and Edit for My Stuff (v1.4.1). It runs in Chrome's side
// panel, docked beside the Canvas page, because the popup is too small for
// long HTML and closes when it loses focus.
// Which item to show comes from the popup through EDITOR_REQUEST_KEY
// ({ id: recordId or '' }); an empty id means a new item. When Chrome has no
// side panel the popup opens this page in a tab as editor.html?id=recXXX.
// Insert puts a saved item into the Canvas editor of the tab beside the
// panel, the same way the popup does (canvas-insert.js, host permissions).
// ---------------------------------------------------------------------------
(function () {
  const store = window.CCBEMyStuff;
  const team = window.CCBETeamStuff;
  if (!store || !team) return;
  const $ = (id) => document.getElementById(id);

  const form = $('editorForm');
  const heading = $('editorHeading');
  const typeInput = $('editorType');
  const titleInput = $('editorTitle');
  const descInput = $('editorDesc');
  const htmlInput = $('editorHtml');
  const errorBox = $('editorError');
  const saveButton = $('editorSave');
  const newButton = $('editorNew');
  const insertButton = $('editorInsert');
  const closeButton = $('editorClose');
  const statusText = $('editorStatus');
  const preview = $('editorPreview');
  const connState = $('editorConnState');
  const connText = $('editorConnText');

  let recordId = new URLSearchParams(window.location.search).get('id') || '';
  let items = [];
  let dirty = false;
  let previewTimer = null;

  function previewDoc(html) {
    return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:10px; font-family:'Lato', Arial, Helvetica, sans-serif; color:#2d3b45;">${html}</body></html>`;
  }

  function renderPreview() {
    const html = htmlInput.value.trim();
    preview.srcdoc = previewDoc(html || '<p style="color:#5f6f7a;">Paste HTML to see a preview.</p>');
  }

  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(renderPreview, 200);
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function setMode() {
    const editing = Boolean(recordId);
    const title = editing ? `Edit “${titleInput.value.trim() || 'item'}”` : 'Add to My Stuff';
    heading.textContent = title;
    document.title = `${title} — CEI Style Guide`;
    saveButton.textContent = editing ? 'Save changes' : 'Save';
    insertButton.hidden = !editing;
  }

  function showConnection(message) {
    connState.hidden = !message;
    connState.dataset.state = 'prompt';
    connText.textContent = message || '';
    saveButton.disabled = Boolean(message);
  }

  // Fills the form with one of your items, or clears it for a new one.
  function showItem(id) {
    errorBox.hidden = true;
    statusText.textContent = '';
    newButton.hidden = true;
    dirty = false;
    form.reset();
    recordId = id || '';
    if (recordId) {
      const item = items.find((entry) => entry.recordId === recordId);
      if (!item) {
        showError('This item was not found in your My Stuff. It may have been removed. You can still save what is here as a new item.');
        recordId = '';
      } else {
        typeInput.value = item.type;
        titleInput.value = item.title;
        descInput.value = item.desc || '';
        htmlInput.value = item.html;
      }
    }
    setMode();
    renderPreview();
    titleInput.focus();
  }

  // Takes the popup's request (which item to open) and clears it, so opening
  // the side panel later from Chrome's own menu starts with a new item.
  async function takeRequest() {
    const stored = await chrome.storage.local.get(store.EDITOR_REQUEST_KEY);
    const request = stored[store.EDITOR_REQUEST_KEY];
    if (request) await chrome.storage.local.remove(store.EDITOR_REQUEST_KEY);
    return request && typeof request === 'object' ? request : null;
  }

  async function load() {
    if (!(await team.getToken()) || !(await team.getOwnerId())) {
      showConnection('Connect your Airtable token first: select the extension icon, then Connect at the top right. Then close and reopen this panel.');
      return;
    }
    try {
      const result = await store.loadItems();
      items = result.items;
      if (result.cached) showConnection(`Airtable could not be reached, so saving is off for now. ${result.error || ''}`.trim());
    } catch (error) {
      items = await store.getCachedItems();
      showConnection(`Could not load My Stuff: ${error && error.message ? error.message : error}`);
    }
    const request = await takeRequest();
    showItem(request ? request.id : recordId);
  }

  async function handleSave(event) {
    event.preventDefault();
    errorBox.hidden = true;
    statusText.textContent = '';
    const title = titleInput.value.trim();
    const html = htmlInput.value.trim();
    if (!title) { showError('Add a title.'); titleInput.focus(); return; }
    if (!html) { showError('Paste the HTML you want to save.'); htmlInput.focus(); return; }
    if (html.length > team.MAX_HTML) {
      showError(`This HTML is ${html.length.toLocaleString()} characters; Airtable holds at most ${team.MAX_HTML.toLocaleString()} per item.`);
      htmlInput.focus();
      return;
    }
    if (items.some((item) => item.recordId !== recordId && item.title.toLowerCase() === title.toLowerCase() && item.type === typeInput.value)) {
      showError(`You already have a ${typeInput.value} called “${title}”. Use a different title.`);
      titleInput.focus();
      return;
    }

    saveButton.disabled = true;
    statusText.textContent = 'Saving to Airtable…';
    try {
      const fields = { type: typeInput.value, title, desc: descInput.value, html };
      const { item } = recordId ? await store.updateItem(recordId, fields) : await store.addItem(fields);
      const wasNew = !recordId;
      recordId = item.recordId;
      items = [item, ...items.filter((entry) => entry.recordId !== item.recordId)];
      dirty = false;
      setMode();
      newButton.hidden = false;
      statusText.textContent = wasNew
        ? `“${item.title}” saved to My Stuff. Select Insert to add it to the Canvas page you are editing.`
        : `“${item.title}” updated.${item.shared ? ' It is shared, so the team sees the change too.' : ''}`;
    } catch (error) {
      statusText.textContent = '';
      showError(`Could not save: ${error && error.message ? error.message : error}`);
    } finally {
      saveButton.disabled = false;
    }
  }

  // Inserts the saved item into the Canvas editor in this window's active
  // tab. Unsaved edits must be saved first, so what goes into Canvas is
  // what is in My Stuff.
  async function handleInsert() {
    errorBox.hidden = true;
    const item = items.find((entry) => entry.recordId === recordId);
    if (!item) return;
    if (dirty) { showError('Save your changes first, then select Insert.'); return; }
    const html = String(item.html).trim();
    insertButton.disabled = true;
    let inserted = false;
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const onCanvas = tab && tab.id && /^https?:/i.test(tab.url || tab.pendingUrl || 'https:');
      if (onCanvas) {
        try {
          inserted = Boolean((await executeCanvasInsertFallback(tab.id, html, 'block')).ok);
        } catch (error) { inserted = false; }
        if (!inserted) {
          try {
            const response = await chrome.tabs.sendMessage(tab.id, { type: 'PSU_INSERT_CANVAS_HTML', html, insertMode: 'block' });
            inserted = Boolean(response && response.ok);
          } catch (error) { inserted = false; }
        }
      }
      if (inserted) {
        statusText.textContent = `“${item.title}” inserted into the Canvas editor.`;
      } else {
        await navigator.clipboard.writeText(html);
        statusText.textContent = 'Could not insert automatically, so the HTML was copied. Open a Canvas page in edit mode, click inside the editor, and paste with Command/Ctrl + V.';
      }
    } catch (error) {
      showError(`Could not insert: ${error && error.message ? error.message : error}`);
    } finally {
      insertButton.disabled = false;
    }
  }

  function startNew() {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    showItem('');
  }

  // The panel is already open and the popup asks for another item.
  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area !== 'local' || !changes[store.EDITOR_REQUEST_KEY] || !changes[store.EDITOR_REQUEST_KEY].newValue) return;
    const request = await takeRequest();
    if (!request) return;
    if (dirty && !window.confirm('You have unsaved changes. Discard them and open the other item?')) return;
    // Pick up items saved elsewhere since this panel loaded.
    try { items = (await store.loadItems()).items; } catch (error) { /* keep the list we have */ }
    showItem(request.id);
  });

  form.addEventListener('submit', handleSave);
  form.addEventListener('input', () => { dirty = true; });
  htmlInput.addEventListener('input', schedulePreview);
  titleInput.addEventListener('input', () => { if (recordId) setMode(); });
  newButton.addEventListener('click', startNew);
  insertButton.addEventListener('click', handleInsert);
  closeButton.addEventListener('click', () => window.close());
  window.addEventListener('beforeunload', (event) => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  load();
})();
