// ---------------------------------------------------------------------------
// Team Stuff > Import and export. Runs in the popup's Team Stuff tools view
// and in my-stuff-tools.html?scope=team (the fallback window).
//   - Import: each .html file is saved as your own item and shared with the
//     team under your name (CCBEMyStuff.importFromFiles with share: true).
//   - Export: every item listed in Team Stuff, as .html files in a folder.
// ---------------------------------------------------------------------------
(function () {
  const store = window.CCBEMyStuff;
  const team = window.CCBETeamStuff;
  const $ = (id) => document.getElementById(id);
  const importButton = $('tsImportButton');
  if (!store || !team || !importButton) return;
  const exportButton = $('tsExportButton');
  const fileInput = $('tsFileInput');
  const message = $('tsShareMessage');
  const failures = $('tsImportFailures');

  // The fallback page holds both My Stuff and Team Stuff cards; show one.
  if (new URLSearchParams(window.location.search).get('scope') === 'team') {
    ['msLocalCard', 'msToolsCard'].forEach((id) => { const el = $(id); if (el) el.remove(); });
    const card = $('tsToolsCard');
    if (card) card.hidden = false;
    document.title = 'Team Stuff: import and export — CEI Style Guide';
  }

  function say(text, isError) {
    message.textContent = text || '';
    message.classList.toggle('is-error', Boolean(isError));
  }

  function listFailures(failed) {
    failures.innerHTML = '';
    failures.hidden = !failed.length;
    failed.forEach(({ title, message: why }) => {
      const li = document.createElement('li');
      li.textContent = `${title}: ${why}`;
      failures.appendChild(li);
    });
  }

  async function run(button, task) {
    button.disabled = true;
    try {
      await task();
    } catch (error) {
      if (error && error.name === 'AbortError') say('No folder chosen.');
      else say(`Something went wrong: ${error && error.message ? error.message : error}`, true);
    } finally {
      button.disabled = false;
    }
  }

  async function setUp() {
    return Boolean((await team.getToken()) && (await team.getOwnerId()) && (await store.getAuthorName()).trim());
  }

  function summary(result) {
    if (!result.total) return 'No .html files found to import.';
    const shared = result.total - result.failed.length;
    const parts = [`${shared} shared with the team`];
    if (result.added) parts.push(`${result.added} new`);
    if (result.updated) parts.push(`${result.updated} updated`);
    if (result.failed.length) parts.push(`${result.failed.length} could not be imported`);
    return `Import complete: ${parts.join(', ')}.`;
  }

  importButton.addEventListener('click', async () => {
    if (!(await setUp())) {
      say('Connect first: select Connect at the top right and save your name and token.', true);
      return;
    }
    fileInput.click();
  });

  fileInput.addEventListener('change', () => run(importButton, async () => {
    const files = fileInput.files;
    if (!files || !files.length) { say('No files chosen.'); return; }
    say('Importing and sharing…');
    const result = await store.importFromFiles(files, { share: true });
    fileInput.value = '';
    listFailures(result.failed);
    say(summary(result), result.failed.length > 0);
  }));

  exportButton.addEventListener('click', () => run(exportButton, async () => {
    const { items } = await team.loadAll();
    if (!items.length) { say('Team Stuff has no shared items to export yet.'); return; }
    const result = await store.exportToFolder(items);
    say(`Exported ${result.written} of ${result.total} item(s) to “${result.folderName}”.`, !result.ok);
  }));

  if (!store.supportsFolders()) exportButton.hidden = true;

  window.CCBETeamStuffToolsUI = {
    render() {
      say('');
      listFailures([]);
    }
  };
})();
