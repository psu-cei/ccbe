// ---------------------------------------------------------------------------
// Team Stuff panel: browse and insert what teammates have shared.
//
// Everything here goes through the CEI Airtable base, and Airtable has no
// anonymous access, so the panel asks for a token before it can show
// anything. Sharing from My Stuff needs the same token; that lives in
// my-stuff.js.
// ---------------------------------------------------------------------------
(function () {
  const store = window.CCBETeamStuff;
  const $ = (id) => document.getElementById(id);

  const mainView = $('teamStuffMainView');
  const detailView = $('teamStuffDetailView');
  const settingsView = $('teamStuffSettingsView');
  if (!store || !mainView) return;

  const statusText = $('teamStuffStatusText');
  const settingsButton = $('teamStuffSettingsButton');
  const searchInput = $('teamStuffSearch');
  const authorFilter = $('teamStuffAuthorFilter');
  const grid = $('teamStuffGrid');
  const emptyState = $('teamStuffEmpty');
  const refreshButton = $('teamStuffRefreshButton');

  const detailBack = $('teamStuffDetailBack');
  const detailTitle = $('teamStuffDetailTitle');
  const detailDesc = $('teamStuffDetailDesc');
  const detailMeta = $('teamStuffDetailMeta');
  const detailPreview = $('teamStuffDetailPreview');
  const insertButton = $('teamStuffInsertButton');
  const copyButton = $('teamStuffCopyButton');
  const saveButton = $('teamStuffSaveButton');

  const settingsBack = $('teamStuffSettingsBack');
  const connState = $('teamStuffConnState');
  const connText = $('teamStuffConnText');
  const tokenInput = $('teamStuffToken');
  const connectButton = $('teamStuffConnect');
  const disconnectButton = $('teamStuffDisconnect');
  const openTableButton = $('teamStuffOpenTable');
  const connectPrompt = $('teamStuffConnectPrompt');
  const connectPromptButton = $('teamStuffConnectPromptButton');
  const connMessage = $('teamStuffConnMessage');
  const baseIdText = $('teamStuffBaseId');

  const THUMB_IMAGE = 'assets/images/my-stuff-card.svg';
  const TYPES = { page: 'Page', element: 'Element' };

  let items = [];
  let selectedRecordId = null;
  let previewTimer = null;

  const notify = (message, isError) => {
    if (typeof setStatus === 'function') setStatus(message, isError);
  };

  function say(message, isError) {
    connMessage.textContent = message || '';
    connMessage.classList.toggle('is-error', Boolean(isError));
  }

  function showView(name) {
    mainView.hidden = name !== 'main';
    detailView.hidden = name !== 'detail';
    settingsView.hidden = name !== 'settings';
    window.scrollTo({ top: 0 });
  }

  function selectedItem() {
    return items.find((item) => item.recordId === selectedRecordId) || null;
  }

  function previewDoc(html) {
    return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:10px; color:#2d3b45;">${html}</body></html>`;
  }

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
    badge.textContent = TYPES[item.type] || 'Element';
    thumb.appendChild(badge);
    return thumb;
  }

  function who(item) {
    return item.author || 'a teammate';
  }

  function renderAuthorFilter() {
    const current = authorFilter.value;
    const names = Array.from(new Set(items.map(who))).sort((a, b) => a.localeCompare(b));
    authorFilter.innerHTML = '<option value="all">Everyone</option>'
      + names.map((name) => `<option value="${name.replace(/"/g, '&quot;')}">${name}</option>`).join('');
    authorFilter.value = names.includes(current) ? current : 'all';
  }

  function renderGrid() {
    grid.innerHTML = '';
    const query = String(searchInput.value || '').toLowerCase().trim();
    const author = authorFilter.value;
    const visible = items.filter((item) => {
      const matchesAuthor = author === 'all' || who(item) === author;
      const text = `${item.title} ${item.desc} ${item.type} ${who(item)}`.toLowerCase();
      return matchesAuthor && (!query || text.includes(query));
    });

    emptyState.hidden = items.length !== 0;
    grid.hidden = items.length === 0;

    visible.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'layout-card ms-card';
      card.dataset.teamStuffRecord = item.recordId;
      card.appendChild(makeThumb(item));
      const title = document.createElement('strong');
      title.textContent = item.title;
      const badge = document.createElement('span');
      badge.className = 'ms-author-badge';
      badge.textContent = `from ${who(item)}`;
      title.appendChild(badge);
      const desc = document.createElement('small');
      desc.textContent = item.desc || 'No description';
      card.appendChild(title);
      card.appendChild(desc);
      card.addEventListener('click', () => openDetail(item.recordId));
      grid.appendChild(card);
    });

    if (items.length && !visible.length) {
      const none = document.createElement('div');
      none.className = 'no-results';
      none.textContent = 'No matching items found.';
      grid.appendChild(none);
    }

    if (typeof applyLayoutView === 'function') applyLayoutView();
  }

  function openDetail(recordId) {
    selectedRecordId = recordId;
    const item = selectedItem();
    if (!item) return;
    detailTitle.textContent = item.title;
    detailDesc.textContent = item.desc || 'No description';
    const when = item.updatedAt ? new Date(item.updatedAt) : null;
    const dateText = when && !Number.isNaN(when.valueOf()) ? ` · updated ${when.toLocaleDateString()}` : '';
    detailMeta.textContent = `${TYPES[item.type] || 'Element'} · shared by ${who(item)}${dateText}`;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { detailPreview.srcdoc = previewDoc(item.html); }, 60);
    showView('detail');
  }

  // ---- Loading ----------------------------------------------------------
  // While there is no token the search, filter, and view controls have
  // nothing to act on, so they step aside for the connect prompt.
  const browseControls = Array.from(mainView.querySelectorAll('.ms-filters, .layout-view-control'));

  function showConnectPrompt(show) {
    if (connectPrompt) connectPrompt.hidden = !show;
    browseControls.forEach((el) => { el.hidden = show; });
    if (show) {
      grid.hidden = true;
      emptyState.hidden = true;
    }
  }

  async function load({ force = false } = {}) {
    if (!(await store.getToken())) {
      items = [];
      statusText.textContent = 'Not connected to Airtable.';
      showConnectPrompt(true);
      return;
    }
    showConnectPrompt(false);
    statusText.textContent = 'Loading Team Stuff…';
    try {
      const result = await store.loadAll();
      items = result.items;
      renderAuthorFilter();
      renderGrid();
      const count = items.length;
      const people = new Set(items.map(who)).size;
      let text = count
        ? `${count} shared item${count === 1 ? '' : 's'} from ${people} ${people === 1 ? 'person' : 'people'}.`
        : 'No shared items yet.';
      // Say so when the table holds records the panel cannot show, rather
      // than quietly displaying fewer items than exist.
      if (result.problems && result.problems.length) {
        text += ` ${result.problems.length} record${result.problems.length === 1 ? '' : 's'} could not be read.`;
        console.warn('[Team Stuff] records skipped:', result.problems);
      }
      // Airtable was unreachable, so this is the last copy we fetched.
      if (result.cached) {
        const when = result.cachedAt ? new Date(result.cachedAt) : null;
        const dateText = when && !Number.isNaN(when.valueOf()) ? ` from ${when.toLocaleString()}` : '';
        text += ` Showing a saved copy${dateText}; ${result.error || 'Airtable could not be reached.'}`;
      }
      statusText.textContent = text;
    } catch (error) {
      statusText.textContent = error && error.message ? error.message : 'Could not reach Airtable.';
      grid.hidden = true;
      emptyState.hidden = true;
    }
  }

  // ---- Settings ---------------------------------------------------------
  async function renderSettings() {
    const [token, identity] = await Promise.all([store.getToken(), store.getIdentity()]);
    const connected = Boolean(token && identity);
    const readOnly = connected && identity.canWrite === false;
    connState.dataset.state = readOnly ? 'prompt' : (connected ? 'granted' : 'none');
    if (!connected) {
      connText.textContent = 'Not connected. Team Stuff needs your Airtable token before it can show or share anything.';
    } else if (readOnly) {
      connText.textContent = 'Connected, read only. Your token can show Team Stuff but is missing the data.records:write scope, so you cannot share. Create a new token with both scopes.';
    } else {
      const whoText = identity.email ? ` as ${identity.email}` : '';
      connText.textContent = `Connected${whoText}. You can browse Team Stuff and share your own items; shared items carry the name set in My Stuff.`;
    }
    disconnectButton.hidden = !connected;
    connectButton.textContent = connected ? 'Replace and test' : 'Save and test';
    tokenInput.value = '';
    tokenInput.placeholder = connected ? 'A token is saved in this browser' : 'pat...';
  }

  async function openSettings() {
    say('');
    await renderSettings();
    showView('settings');
  }

  async function handleConnect() {
    connectButton.disabled = true;
    say('Checking the token with Airtable…');
    try {
      const result = await store.connect(tokenInput.value);
      say(result.canWrite === false
        ? 'Connected, but this token can only read. Sharing will not work until you create a token with data.records:write.'
        : 'Connected. Team Stuff is ready, and you can share items from My Stuff.', result.canWrite === false);
      await renderSettings();
      await load({ force: true });
    } catch (error) {
      say(error && error.message ? error.message : String(error), true);
      await renderSettings();
    } finally {
      connectButton.disabled = false;
    }
  }

  async function handleDisconnect() {
    await store.clearToken();
    say('Token removed from this browser. Nothing was changed in Airtable.');
    await renderSettings();
    items = [];
    await load();
  }

  // ---- Actions ----------------------------------------------------------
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

  // Optional: keeps a private copy so it survives the teammate unsharing it.
  async function handleSave() {
    const item = selectedItem();
    if (!item || !window.CCBEMyStuff) return;
    saveButton.disabled = true;
    try {
      await window.CCBEMyStuff.addItem({
        type: item.type,
        title: item.title,
        desc: item.desc,
        html: item.html
      });
      notify(`${item.title} saved to My Stuff.`, false);
    } catch (error) {
      notify(`Could not save: ${error && error.message ? error.message : error}`, true);
    } finally {
      saveButton.disabled = false;
    }
  }

  // ---- Wiring -----------------------------------------------------------
  if (baseIdText) baseIdText.textContent = store.BASE_ID;
  settingsView.querySelectorAll('.ts-base-name').forEach((el) => { el.textContent = store.BASE_NAME; });
  settingsButton.addEventListener('click', openSettings);
  if (connectPromptButton) connectPromptButton.addEventListener('click', openSettings);
  settingsBack.addEventListener('click', () => showView('main'));
  detailBack.addEventListener('click', () => showView('main'));
  searchInput.addEventListener('input', renderGrid);
  authorFilter.addEventListener('change', renderGrid);
  if (refreshButton) refreshButton.addEventListener('click', () => load({ force: true }));
  insertButton.addEventListener('click', handleInsert);
  copyButton.addEventListener('click', handleCopy);
  if (saveButton) saveButton.addEventListener('click', handleSave);
  connectButton.addEventListener('click', handleConnect);
  disconnectButton.addEventListener('click', handleDisconnect);
  openTableButton.addEventListener('click', () => chrome.tabs.create({ url: store.tableUrl }));

  window.CCBETeamStuffUI = {
    onShow: () => load(),
    reload: () => load({ force: true })
  };
})();
