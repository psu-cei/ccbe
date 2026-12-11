// ---------------------------------------------------------------------------
// My Stuff > Import and export. Runs in the popup's tools view and in
// my-stuff-tools.html, the fallback window for when a file or folder picker
// closes the popup:
//   - move items saved on this computer (before v1.4.1) to Airtable
//   - import .html files, export My Stuff to a folder
// ---------------------------------------------------------------------------
(function () {
  const store = window.CCBEMyStuff;
  const team = window.CCBETeamStuff;
  if (!store || !team) return;
  const $ = (id) => document.getElementById(id);

  function say(el, text, isError) {
    el.textContent = text || '';
    el.classList.toggle('is-error', Boolean(isError));
  }

  function listFailures(el, failed) {
    el.innerHTML = '';
    el.hidden = !failed.length;
    failed.forEach(({ title, message }) => {
      const li = document.createElement('li');
      li.textContent = `${title}: ${message}`;
      el.appendChild(li);
    });
  }

  // Disables the button while a task runs and reports any failure.
  async function run(button, messageEl, task) {
    button.disabled = true;
    try {
      await task();
    } catch (error) {
      if (error && error.name === 'AbortError') say(messageEl, 'No folder chosen.');
      else say(messageEl, `Something went wrong: ${error && error.message ? error.message : error}`, true);
    } finally {
      button.disabled = false;
    }
  }

  async function connected() {
    return Boolean((await team.getToken()) && (await team.getOwnerId()));
  }

  // ---- Items on this computer ---------------------------------------------
  const localCard = $('msLocalCard');
  const localText = $('msLocalText');
  const localStatus = $('msLocalStatus');
  const moveButton = $('msMoveButton');
  const exportLocalButton = $('msExportLocalButton');
  const localMessage = $('msLocalMessage');
  const localFailures = $('msLocalFailures');

  async function renderLocal() {
    const [all, unmoved, isConnected] = await Promise.all([store.getLocalItems(), store.getUnmovedLocalItems(), connected()]);
    localCard.hidden = all.length === 0;
    if (!all.length) return;
    moveButton.hidden = !unmoved.length;
    moveButton.disabled = !isConnected;
    localStatus.dataset.state = unmoved.length ? 'prompt' : 'granted';
    if (!unmoved.length) {
      localText.textContent = `All ${all.length} item(s) from this computer are in Airtable. The copy here is kept as a backup.`;
    } else if (!isConnected) {
      localText.textContent = `${unmoved.length} item(s) are saved only on this computer. Connect your Airtable token in the extension (Connect, top right) to move them.`;
    } else {
      localText.textContent = `${unmoved.length} item(s) are saved only on this computer.`;
    }
  }

  moveButton.addEventListener('click', () => run(moveButton, localMessage, async () => {
    say(localMessage, 'Moving items to Airtable…');
    const result = await store.moveLocalToAirtable(({ done, total }) => {
      say(localMessage, `Moving items to Airtable… ${done} of ${total}`);
    });
    listFailures(localFailures, result.failed);
    say(localMessage, result.failed.length
      ? `Moved ${result.moved} of ${result.total}. These did not move and are still safe on this computer:`
      : `Moved ${result.moved} item(s). They now show in My Stuff on any computer where you connect your token.`,
    result.failed.length > 0);
    await renderLocal();
  }));

  exportLocalButton.addEventListener('click', () => run(exportLocalButton, localMessage, async () => {
    const result = await store.exportToFolder(await store.getLocalItems());
    say(localMessage, `Exported ${result.written} of ${result.total} item(s) to “${result.folderName}”.`, !result.ok);
  }));

  if (!store.supportsFolders()) exportLocalButton.hidden = true;

  // ---- Import and export ------------------------------------------------------
  const importButton = $('msImportButton');
  const exportButton = $('msExportButton');
  const fileInput = $('msFileInput');
  const shareMessage = $('msShareMessage');
  const importFailures = $('msImportFailures');

  function importSummary(result) {
    if (!result.total) return 'No .html files found to import.';
    const parts = [];
    if (result.added) parts.push(`${result.added} added`);
    if (result.updated) parts.push(`${result.updated} updated`);
    if (result.skipped) parts.push(`${result.skipped} already up to date`);
    if (result.failed.length) parts.push(`${result.failed.length} could not be imported`);
    return `Import complete: ${parts.join(', ')}.`;
  }

  importButton.addEventListener('click', async () => {
    if (!(await connected())) {
      say(shareMessage, 'Connect your Airtable token first (Connect, top right of the extension).', true);
      return;
    }
    fileInput.click();
  });

  fileInput.addEventListener('change', () => run(importButton, shareMessage, async () => {
    const files = fileInput.files;
    if (!files || !files.length) { say(shareMessage, 'No files chosen.'); return; }
    say(shareMessage, 'Importing…');
    const result = await store.importFromFiles(files);
    fileInput.value = '';
    listFailures(importFailures, result.failed);
    say(shareMessage, importSummary(result), result.failed.length > 0);
  }));

  exportButton.addEventListener('click', () => run(exportButton, shareMessage, async () => {
    const { items } = await store.loadItems();
    if (!items.length) { say(shareMessage, 'You have no My Stuff items in Airtable to export yet.'); return; }
    const result = await store.exportToFolder(items);
    say(shareMessage, `Exported ${result.written} of ${result.total} item(s) to “${result.folderName}”.`, !result.ok);
  }));

  if (!store.supportsFolders()) exportButton.hidden = true;

  // ---- Start ------------------------------------------------------------------
  window.CCBEMyStuffToolsUI = {
    render() {
      say(localMessage, '');
      say(shareMessage, '');
      listFailures(localFailures, []);
      listFailures(importFailures, []);
      return renderLocal();
    }
  };
  renderLocal();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes[store.MOVED_KEY] || changes[store.ITEMS_KEY])) renderLocal();
  });
})();
