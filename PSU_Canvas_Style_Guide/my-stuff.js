// ---------------------------------------------------------------------------
// My Stuff panel (popup). Depends on team-stuff-store.js, my-stuff-store.js
// and popup.js globals: setStatus, pasteCustomHtml, showPanel.
//
// Since v1.4.1 items come from Airtable (your own records). Add and Edit
// open editor.html, which has room for long HTML; this panel browses,
// inserts, copies, shares and removes. Items still saved only on this
// computer (before v1.4.1) are listed read only until they are moved.
// ---------------------------------------------------------------------------
(function () {
  const store = window.CCBEMyStuff;
  const team = window.CCBETeamStuff;
  if (!store || !team) return;

  const $ = (id) => document.getElementById(id);
  const mainView = $('myStuffMainView');
  const detailView = $('myStuffDetailView');
  const toolsView = $('myStuffToolsView');
  const grid = $('myStuffGrid');
  const emptyState = $('myStuffEmpty');
  const searchInput = $('myStuffSearch');
  const typeFilter = $('myStuffTypeFilter');
  const statusText = $('myStuffStatusText');
  const connectPrompt = $('myStuffConnectPrompt');
  const localNotice = $('myStuffLocalNotice');
  const localText = $('myStuffLocalText');
  const moveButton = $('myStuffMoveButton');
  const addButton = $('myStuffAddButton');
  const editButton = $('myStuffEditButton');
  const detailTitle = $('myStuffDetailTitle');
  const detailDesc = $('myStuffDetailDesc');
  const detailMeta = $('myStuffDetailMeta');
  const detailPreview = $('myStuffDetailPreview');
  const insertButton = $('myStuffInsertButton');
  const copyButton = $('myStuffCopyButton');
  const removeButton = $('myStuffRemoveButton');
  const shareToggle = $('myStuffShareToggle');
  const shareNote = $('myStuffShareNote');
  const shareRow = shareToggle ? shareToggle.parentElement : null;

  const THUMB_IMAGE = 'assets/images/my-stuff-card.svg';
  const browseControls = Array.from(mainView.querySelectorAll('.ms-filters, .layout-view-control'));

  let items = [];        // Airtable items (or the cached copy)
  let localItems = [];   // not yet moved to Airtable; read only
  let connected = false;
  let readOnly = false;  // showing the cached copy because Airtable is unreachable
  let selectedKey = null;
  let removeArmed = false;
  let previewTimer = null;
  let loading = null;

  const notify = (message, isError) => {
    if (typeof setStatus === 'function') setStatus(message, isError);
  };

  // Airtable items are keyed by record id, local ones by their old id.
  const keyOf = (item) => (item.local ? `local:${item.id}` : item.recordId);
  const allItems = () => items.concat(localItems);

  // ---- Views -------------------------------------------------------------
  function showView(name) {
    mainView.hidden = name !== 'main';
    detailView.hidden = name !== 'detail';
    toolsView.hidden = name !== 'tools';
    window.scrollTo({ top: 0 });
  }

  function openTab(page) {
    chrome.tabs.create({ url: chrome.runtime.getURL(page) });
  }

  // Add and Edit open editor.html in Chrome's side panel, docked beside the
  // Canvas page, instead of the small popup. The panel reads which item to
  // show from EDITOR_REQUEST_KEY. sidePanel.open() must run inside the click
  // (a user gesture), so nothing is awaited before it. Chrome older than 116
  // has no sidePanel.open, so the editor opens in a tab instead.
  let currentWindowId = null;
  if (chrome.windows && chrome.windows.getCurrent) {
    chrome.windows.getCurrent().then((win) => { currentWindowId = win.id; }).catch(() => {});
  }

  function openEditor(recordId) {
    const id = recordId || '';
    chrome.storage.local.set({ [store.EDITOR_REQUEST_KEY]: { id, at: Date.now() } });
    if (chrome.sidePanel && chrome.sidePanel.open && currentWindowId !== null) {
      chrome.sidePanel.open({ windowId: currentWindowId })
        .then(() => window.close())
        .catch(() => openTab(id ? `editor.html?id=${encodeURIComponent(id)}` : 'editor.html'));
      return;
    }
    openTab(id ? `editor.html?id=${encodeURIComponent(id)}` : 'editor.html');
  }

  // Import and export opens in its own small window, like the token steps.
  // File pickers work there; the popup would close when one opens.
  // Import and export opens inside the popup. Its own window is only a
  // fallback for when a file or folder picker closes the popup.
  function openTools() {
    if (window.CCBEMyStuffToolsUI) window.CCBEMyStuffToolsUI.render();
    showView('tools');
  }

  function openToolsWindow() {
    chrome.windows.create({ url: chrome.runtime.getURL('my-stuff-tools.html'), type: 'popup', width: 720, height: 820 })
      .then(() => window.close())
      .catch(() => openTab('my-stuff-tools.html'));
  }

  // One Airtable connection screen serves both panels; it lives in Team Stuff.
  function openConnection() {
    if (window.CCBETeamStuffUI && window.CCBETeamStuffUI.openSettings) {
      window.CCBETeamStuffUI.openSettings({ returnPanel: 4 });
    }
  }

  // ---- Preview helpers ---------------------------------------------------
  function previewDoc(html) {
    return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:10px; font-family:'Lato', Arial, Helvetica, sans-serif; color:#2d3b45;">${html}</body></html>`;
  }

  // Cards use one shared local placeholder image instead of rendering each
  // saved item's HTML, so opening the popup never fetches remote images.
  function makeThumb(item) {
    const thumb = document.createElement('span');
    thumb.className = 'preview ms-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    const image = document.createElement('img');
    image.className = 'ms-thumb-image';
    image.src = THUMB_IMAGE;
    image.alt = '';
    thumb.appendChild(image);
    const badge = document.createElement('span');
    badge.className = `ms-type-badge ms-type-${item.type}`;
    badge.textContent = store.TYPES[item.type] || 'Element';
    thumb.appendChild(badge);
    return thumb;
  }

  // ---- Grid --------------------------------------------------------------
  function renderGrid() {
    grid.innerHTML = '';
    const list = allItems();
    const query = String(searchInput.value || '').toLowerCase().trim();
    const type = typeFilter.value;
    const visible = list.filter((item) => {
      const matchesType = type === 'all' || item.type === type;
      const text = `${item.title} ${item.desc} ${item.type} ${item.author || ''}`.toLowerCase();
      return matchesType && (!query || text.includes(query));
    });

    const showBrowse = connected || list.length > 0;
    browseControls.forEach((el) => { el.hidden = !showBrowse; });
    emptyState.hidden = !connected || list.length !== 0;
    grid.hidden = list.length === 0;

    visible.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'layout-card ms-card';
      card.dataset.myStuffKey = keyOf(item);
      card.appendChild(makeThumb(item));
      const title = document.createElement('strong');
      title.textContent = item.title;
      // Items that arrived from a teammate are labelled so they aren't
      // mistaken for your own work.
      if (item.author) {
        const badge = document.createElement('span');
        badge.className = 'ms-author-badge';
        badge.textContent = `from ${item.author}`;
        title.appendChild(badge);
      }
      if (item.local) {
        const badge = document.createElement('span');
        badge.className = 'ms-local-badge';
        badge.textContent = 'On this computer';
        title.appendChild(badge);
      }
      const desc = document.createElement('small');
      desc.textContent = item.desc || 'No description';
      card.appendChild(title);
      card.appendChild(desc);
      card.addEventListener('click', () => openDetail(keyOf(item)));
      grid.appendChild(card);
    });

    if (list.length && !visible.length) {
      const none = document.createElement('div');
      none.className = 'no-results';
      none.textContent = 'No matching items found.';
      grid.appendChild(none);
    }
  }

  function renderLocalNotice() {
    const count = localItems.length;
    localNotice.hidden = count === 0;
    if (!count) return;
    moveButton.hidden = !connected || readOnly;
    localText.textContent = connected
      ? `${count} item${count === 1 ? ' is' : 's are'} saved only on this computer. Move them to Airtable so they are backed up and show on every computer you use. The copy here is kept as a backup.`
      : `${count} item${count === 1 ? ' is' : 's are'} saved on this computer. They are safe. Connect your Airtable token to move them into the new My Stuff.`;
  }

  // ---- Loading -----------------------------------------------------------
  async function load() {
    if (loading) return loading;
    loading = (async () => {
      localItems = await store.getUnmovedLocalItems();
      // Set up means both a token and a name (one step on the connection
      // screen); without either, show the setup prompt.
      const hasToken = Boolean(await team.getToken());
      const hasName = Boolean((await store.getAuthorName()).trim());
      connected = hasToken && hasName;
      connectPrompt.hidden = connected;
      if (!connected) {
        items = [];
        readOnly = false;
        statusText.textContent = hasToken ? 'Add your name to finish setup.' : 'Not connected to Airtable.';
      } else {
        // Show the last list right away, then ask Airtable.
        if (!items.length) items = await store.getCachedItems();
        renderGrid();
        statusText.textContent = 'Loading My Stuff…';
        try {
          const result = await store.loadItems();
          items = result.items;
          readOnly = Boolean(result.cached);
          const count = items.length;
          let text = count ? `${count} item${count === 1 ? '' : 's'} in your My Stuff.` : 'Your My Stuff is empty.';
          if (result.problems && result.problems.length) {
            text += ` ${result.problems.length} record${result.problems.length === 1 ? '' : 's'} could not be read.`;
            console.warn('[My Stuff] records skipped:', result.problems);
          }
          if (result.cached) {
            const when = result.cachedAt ? new Date(result.cachedAt) : null;
            const dateText = when && !Number.isNaN(when.valueOf()) ? ` from ${when.toLocaleString()}` : '';
            text += ` Showing a saved copy${dateText}, read only; ${result.error || 'Airtable could not be reached.'}`;
          }
          statusText.textContent = text;
        } catch (error) {
          readOnly = true;
          statusText.textContent = error && error.message ? error.message : 'Could not reach Airtable.';
        }
      }
      addButton.disabled = !connected || readOnly;
      renderGrid();
      renderLocalNotice();
      // Leave the detail view if its item is gone.
      if (!detailView.hidden && !selectedItem()) { selectedKey = null; showView('main'); }
    })();
    try { await loading; } finally { loading = null; }
  }

  // ---- Detail view -------------------------------------------------------
  function resetRemoveButton() {
    removeArmed = false;
    removeButton.textContent = 'Remove';
    removeButton.classList.remove('is-armed');
  }

  function selectedItem() {
    return allItems().find((entry) => keyOf(entry) === selectedKey) || null;
  }

  function openDetail(key) {
    selectedKey = key;
    const item = selectedItem();
    if (!item) return;
    resetRemoveButton();
    detailTitle.textContent = item.title;
    detailDesc.textContent = item.desc || 'No description.';
    const parts = [store.TYPES[item.type] || 'Element'];
    if (item.author) parts.push(`from ${item.author}`);
    if (item.local) parts.push('saved only on this computer');
    else if (item.shared) parts.push('shared with the team');
    detailMeta.textContent = parts.join(' · ');
    insertButton.textContent = item.type === 'page' ? 'Insert Page' : 'Insert Element';

    // Local and cached items can be inserted and copied, not changed.
    const canChange = !item.local && connected && !readOnly;
    editButton.hidden = !canChange;
    removeButton.hidden = !canChange;
    if (shareRow) shareRow.hidden = !canChange;
    if (canChange) paintShareToggle(Boolean(item.shared));

    showView('detail');
    // Assign srcdoc only after the view is on screen. Saved items often embed
    // a Canvas file with loading="lazy"; an iframe created inside a hidden,
    // transformed subtree never intersects the viewport, so its load is
    // deferred and does not reliably fire once the subtree is shown.
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { detailPreview.srcdoc = previewDoc(item.html); }, 60);
  }

  // ---- Team sharing ------------------------------------------------------
  // Sharing ticks Shared on your own record, so Team Stuff lists it under the
  // name set on the Connect screen. Edits reach the team at once.
  function paintShareToggle(shared) {
    shareToggle.dataset.action = shared ? 'unshare' : 'share';
    shareToggle.textContent = shared ? 'Shared with the team' : 'Share with the team';
    shareToggle.setAttribute('aria-pressed', String(shared));
    shareToggle.disabled = false;
    shareNote.textContent = shared
      ? 'Listed in Team Stuff. Turning this off hides it from teammates; it stays in your My Stuff.'
      : 'Lists this item in Team Stuff. Everyone with access to the base can see and insert it.';
  }

  async function handleShareToggle() {
    const item = selectedItem();
    if (!item || item.local) return;
    const unsharing = shareToggle.dataset.action === 'unshare';
    const author = await store.getAuthorName();
    // Shared records carry a name so teammates know who to ask. Setup
    // requires one, so this only catches a name cleared some other way.
    if (!unsharing && !author) {
      notify('Add your name first (Connect, top right), so teammates can see who shared it.', true);
      openConnection();
      return;
    }
    shareToggle.disabled = true;
    shareToggle.textContent = unsharing ? 'Hiding…' : 'Sharing…';
    try {
      if (unsharing) {
        const result = await team.unshareItem(item);
        item.shared = false;
        notify(result.hidden ? `${item.title} is no longer listed in Team Stuff.` : `Could not find ${item.title} in Airtable, so nothing changed.`, !result.hidden);
      } else {
        await team.shareItem(item, author);
        item.shared = true;
        notify(`${item.title} shared with the team.`, false);
      }
      paintShareToggle(Boolean(item.shared));
      openDetail(keyOf(item));
      if (window.CCBETeamStuffUI) window.CCBETeamStuffUI.reload();
    } catch (error) {
      notify(`Sharing failed: ${error && error.message ? error.message : error}`, true);
      paintShareToggle(Boolean(item.shared));
    }
  }

  // ---- Actions -----------------------------------------------------------
  async function handleInsert() {
    const item = selectedItem();
    if (!item) return;
    await pasteCustomHtml(item.html, `${item.title} pasted into the Canvas editor.`);
  }

  async function handleCopy() {
    const item = selectedItem();
    if (!item) return;
    await navigator.clipboard.writeText(item.html);
    notify(`${item.title} HTML copied to the clipboard.`, false);
  }

  async function handleRemove() {
    const item = selectedItem();
    if (!item || item.local) return;
    if (!removeArmed) {
      removeArmed = true;
      removeButton.textContent = 'Select again to remove';
      removeButton.classList.add('is-armed');
      setTimeout(() => { if (removeArmed) resetRemoveButton(); }, 4000);
      return;
    }
    removeButton.disabled = true;
    try {
      // Removing also takes it out of Team Stuff, in the same Airtable write.
      await store.removeItem(item);
      items = items.filter((entry) => entry.recordId !== item.recordId);
      selectedKey = null;
      renderGrid();
      showView('main');
      notify(`“${item.title}” removed from My Stuff${item.shared ? ' and Team Stuff' : ''}.`, false);
      if (item.shared && window.CCBETeamStuffUI) window.CCBETeamStuffUI.reload();
    } catch (error) {
      notify(`Could not remove: ${error && error.message ? error.message : error}`, true);
    } finally {
      removeButton.disabled = false;
      resetRemoveButton();
    }
  }

  async function handleMove() {
    moveButton.disabled = true;
    try {
      const result = await store.moveLocalToAirtable(({ done, total }) => {
        localText.textContent = `Moving items to Airtable… ${done} of ${total}`;
      });
      if (result.failed.length) {
        notify(`Moved ${result.moved} of ${result.total}. ${result.failed.length} did not move and are still on this computer. Open Import and export to see which.`, true);
      } else {
        notify(`Moved ${result.moved} item${result.moved === 1 ? '' : 's'} to Airtable.`, false);
      }
    } catch (error) {
      notify(`Could not move items: ${error && error.message ? error.message : error}`, true);
    } finally {
      moveButton.disabled = false;
      items = [];
      await load();
    }
  }

  // ---- Wire up -----------------------------------------------------------
  addButton.addEventListener('click', () => openEditor());
  $('myStuffEmptyAddButton').addEventListener('click', () => openEditor());
  editButton.addEventListener('click', () => { const item = selectedItem(); if (item && !item.local) openEditor(item.recordId); });
  $('myStuffDetailBack').addEventListener('click', () => showView('main'));
  $('myStuffConnectPromptButton').addEventListener('click', openConnection);
  $('myStuffToolsButton').addEventListener('click', openTools);
  $('myStuffToolsBack').addEventListener('click', () => { showView('main'); load(); });
  $('msToolsWindowLink').addEventListener('click', openToolsWindow);
  moveButton.addEventListener('click', handleMove);
  searchInput.addEventListener('input', renderGrid);
  typeFilter.addEventListener('change', renderGrid);
  insertButton.addEventListener('click', handleInsert);
  copyButton.addEventListener('click', handleCopy);
  removeButton.addEventListener('click', handleRemove);
  if (shareToggle) shareToggle.addEventListener('click', handleShareToggle);

  // The editor tab and the tools tab write through the same cache key, so an
  // open popup redraws when they save.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[store.CACHE_KEY] && changes[store.CACHE_KEY].newValue) {
      items = changes[store.CACHE_KEY].newValue.items || items;
      renderGrid();
    }
    if (changes[store.MOVED_KEY] || changes[team.TOKEN_KEY]) load();
  });

  // The popup opens on My Stuff, before this file has loaded, so start here.
  if (document.querySelector('.panel-tab.is-active[data-panel="4"]')) load();

  window.CCBEMyStuffUI = {
    onShow: () => load(),
    reload: () => { items = []; return load(); }
  };
})();
