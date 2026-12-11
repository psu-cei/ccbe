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
  const headerConnect = $('airtableConnectButton');
  const toolsView = $('teamStuffToolsView');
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
  const nameInput = $('teamStuffName');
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
    if (toolsView) toolsView.hidden = name !== 'tools';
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
    paintSaveButton(item);
  }

  // Your own shared items need no copy. 'mine' is already in your My Stuff;
  // 'claimable' was shared under your name before 1.4.1 and has no owner, so
  // Save claims that same record instead of copying it.
  async function ownership(item) {
    const ownerId = await store.getOwnerId().catch(() => '');
    if (item.owner) return item.owner === ownerId ? 'mine' : 'other';
    const myName = window.CCBEMyStuff ? (await window.CCBEMyStuff.getAuthorName()).trim().toLowerCase() : '';
    return myName && item.author.trim().toLowerCase() === myName ? 'claimable' : 'other';
  }

  async function paintSaveButton(item) {
    if (!saveButton) return;
    saveButton.hidden = false;
    saveButton.textContent = 'Save to My Stuff';
    const how = await ownership(item);
    if (selectedRecordId !== item.recordId) return;
    saveButton.hidden = how === 'mine';
    if (how === 'claimable') saveButton.textContent = 'Add to My Stuff';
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

  // Setup is one step: a name and a token, saved together on the
  // connection screen. The name lives with My Stuff (shared items carry it).
  async function getName() {
    return window.CCBEMyStuff ? window.CCBEMyStuff.getAuthorName() : '';
  }

  async function isSetUp() {
    return Boolean((await store.getToken()) && (await getName()).trim());
  }

  async function load({ force = false } = {}) {
    if (!(await isSetUp())) {
      items = [];
      statusText.textContent = (await store.getToken()) ? 'Add your name to finish setup.' : 'Not connected to Airtable.';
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
    const [token, identity, name] = await Promise.all([store.getToken(), store.getIdentity(), getName()]);
    const connected = Boolean(token && identity);
    const readOnly = connected && identity.canWrite === false;
    connState.dataset.state = readOnly || (connected && !name) ? 'prompt' : (connected ? 'granted' : 'none');
    if (document.activeElement !== nameInput) nameInput.value = name;
    if (!connected) {
      connText.textContent = 'Not set up. Add your name and your Airtable token, then select Save and test. You only do this once on each computer.';
    } else if (!name) {
      connText.textContent = 'Your token is connected. Add your name and select Save to finish setup.';
    } else if (readOnly) {
      connText.textContent = 'Connected, read only. Your token can show items but is missing the data.records:write scope, so you cannot save or share. Create a new token with both scopes.';
    } else {
      connText.textContent = `Connected as ${name}. My Stuff and Team Stuff are ready. Items you share show this name.`;
    }
    disconnectButton.hidden = !connected;
    // Once connected, the button saves a changed name; a pasted token is
    // tested and replaces the saved one.
    connectButton.textContent = connected ? 'Save' : 'Save and test';
    tokenInput.value = '';
    tokenInput.placeholder = connected ? 'A token is saved. Paste a new one only to replace it.' : 'pat...';
  }

  // My Stuff shares this connection screen. returnPanel says which panel
  // the Back button goes to (4 = My Stuff); without it, Back stays here.
  let returnPanel = null;
  const settingsBackLabel = settingsBack.textContent;

  async function openSettings({ returnPanel: from = null } = {}) {
    returnPanel = from;
    const fromTab = from === null ? null : document.querySelector(`.panel-tab[data-panel="${from}"]`);
    settingsBack.textContent = fromTab ? `← Back to ${fromTab.textContent.trim()}` : settingsBackLabel;
    say('');
    await renderSettings();
    if (typeof showPanel === 'function') {
      const onTeam = document.querySelector('.panel-tab.is-active[data-panel="5"]');
      if (!onTeam) showPanel(5);
    }
    showView('settings');
  }

  function leaveSettings() {
    if (returnPanel !== null && typeof showPanel === 'function') {
      const panel = returnPanel;
      returnPanel = null;
      showView('main');
      showPanel(panel);
      return;
    }
    showView('main');
  }

  async function handleConnect() {
    const name = nameInput.value.trim();
    if (!name) {
      say('Add your name first. Teammates see it on anything you share.', true);
      nameInput.focus();
      return;
    }
    const hasNewToken = Boolean(tokenInput.value.trim());
    const alreadyConnected = Boolean((await store.getToken()) && (await store.getIdentity()));
    if (!hasNewToken && !alreadyConnected) {
      say('Paste your Airtable token too. The step-by-step instructions above show how to get one.', true);
      tokenInput.focus();
      return;
    }
    connectButton.disabled = true;
    try {
      // Name only: the saved token stays as it is.
      if (!hasNewToken) {
        await window.CCBEMyStuff.setAuthorName(name);
        say(`Saved. You are set up as ${name}.`);
        await renderSettings();
        await load({ force: true });
        if (window.CCBEMyStuffUI) window.CCBEMyStuffUI.reload();
        return;
      }
      say('Checking the token with Airtable…');
      const result = await store.connect(tokenInput.value);
      // Save the name only once the token is proven, so setup is all or nothing.
      await window.CCBEMyStuff.setAuthorName(name);
      say(result.canWrite === false
        ? 'Connected, but this token can only read. Saving and sharing will not work until you create a token with data.records:write.'
        : `Connected as ${name}. My Stuff and Team Stuff are ready.`, result.canWrite === false);
      await renderSettings();
      await load({ force: true });
      if (window.CCBEMyStuffUI) window.CCBEMyStuffUI.reload();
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
    if (window.CCBEMyStuffUI) window.CCBEMyStuffUI.reload();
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

  // A teammate's item: keeps your own private copy, so it survives the
  // teammate unsharing it; their name stays on it as "from <name>". Your own
  // pre-1.4.1 shared item is claimed instead of copied (see ownership()).
  async function handleSave() {
    const item = selectedItem();
    if (!item || !window.CCBEMyStuff) return;
    saveButton.disabled = true;
    try {
      const how = await ownership(item);
      if (how !== 'other') {
        if (how === 'claimable') await store.updateMine(item.recordId, {}, { claim: true });
        item.owner = await store.getOwnerId();
        saveButton.hidden = true;
        if (window.CCBEMyStuffUI) window.CCBEMyStuffUI.reload();
        notify(`${item.title} is in your My Stuff. It is still shared with the team.`, false);
        return;
      }
      await window.CCBEMyStuff.addItem({
        type: item.type,
        title: item.title,
        desc: item.desc,
        html: item.html,
        author: item.author
      });
      if (window.CCBEMyStuffUI) window.CCBEMyStuffUI.reload();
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
  if (connectPromptButton) connectPromptButton.addEventListener('click', () => openSettings());

  // Import and export opens inside the popup (team-stuff-tools.js); its own
  // window is only a fallback for when a file or folder picker closes it.
  const toolsButton = $('teamStuffToolsButton');
  if (toolsButton && toolsView) {
    toolsButton.addEventListener('click', () => {
      if (window.CCBETeamStuffToolsUI) window.CCBETeamStuffToolsUI.render();
      showView('tools');
    });
    $('teamStuffToolsBack').addEventListener('click', () => { showView('main'); load({ force: true }); });
    $('tsToolsWindowLink').addEventListener('click', () => {
      chrome.windows.create({ url: chrome.runtime.getURL('my-stuff-tools.html?scope=team'), type: 'popup', width: 720, height: 820 })
        .then(() => window.close())
        .catch(() => chrome.tabs.create({ url: chrome.runtime.getURL('my-stuff-tools.html?scope=team') }));
    });
  }

  // Header Connect button (top right, beside Support). It opens this
  // connection screen from any panel; Back returns to that panel. Once a
  // token and a name are saved it becomes a green circle with the name's
  // first letter.
  async function paintHeaderConnect() {
    if (!headerConnect) return;
    const ok = await isSetUp();
    const name = ok ? (await getName()).trim() : '';
    // Connected: a green circle with the first letter of the saved name,
    // like an account avatar. The full name is in the label and tooltip.
    headerConnect.textContent = ok ? Array.from(name)[0].toUpperCase() : 'Connect';
    headerConnect.classList.toggle('is-connected', ok);
    const label = ok
      ? `Connected as ${name}: Airtable connection for My Stuff and Team Stuff`
      : 'Connect to Airtable for My Stuff and Team Stuff';
    headerConnect.setAttribute('aria-label', label);
    headerConnect.title = ok ? `Connected as ${name}` : '';
  }

  if (headerConnect) {
    headerConnect.addEventListener('click', () => {
      const active = document.querySelector('.panel-tab.is-active');
      const from = active ? Number(active.dataset.panel) : null;
      openSettings({ returnPanel: from === 5 ? null : from });
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && (changes[store.TOKEN_KEY] || changes.ccbeMyStuffAuthor)) paintHeaderConnect();
    });
    paintHeaderConnect();
  }
  settingsBack.addEventListener('click', leaveSettings);
  detailBack.addEventListener('click', () => showView('main'));
  searchInput.addEventListener('input', renderGrid);
  authorFilter.addEventListener('change', renderGrid);
  if (refreshButton) refreshButton.addEventListener('click', () => load({ force: true }));
  insertButton.addEventListener('click', handleInsert);
  copyButton.addEventListener('click', handleCopy);
  if (saveButton) saveButton.addEventListener('click', handleSave);
  connectButton.addEventListener('click', handleConnect);
  disconnectButton.addEventListener('click', handleDisconnect);
  openTableButton.addEventListener('click', () => chrome.tabs.create({ url: store.myRecordsUrl }));
  // The token steps open in their own small window, so they stay in view
  // beside Airtable's token page instead of hiding behind another tab. The
  // popup itself would close as soon as it lost focus.
  document.querySelectorAll('[data-token-help]').forEach((button) => {
    button.addEventListener('click', () => {
      chrome.windows.create({ url: chrome.runtime.getURL('token-help.html'), type: 'popup', width: 640, height: 860 })
        .catch(() => chrome.tabs.create({ url: chrome.runtime.getURL('token-help.html') }));
    });
  });

  window.CCBETeamStuffUI = {
    onShow: () => load(),
    reload: () => load({ force: true }),
    openSettings
  };
})();
