// ---------------------------------------------------------------------------
// My Stuff storage (shared by popup.html, editor.html and my-stuff-tools.html)
//
// Since v1.4.1 each person's saved pages and elements are records in the CEI
// Airtable base, the same table Team Stuff uses, stamped with their Owner ID.
// All Airtable calls go through window.CCBETeamStuff (team-stuff-store.js),
// so there is one token and one client. Load that file first.
//
// Before v1.4.1 items lived in chrome.storage.local (ITEMS_KEY), optionally
// mirrored to a folder. That list is never deleted here: it is the backup
// that the "move to Airtable" step reads from, and it can still be exported
// as .html files. MOVED_KEY maps each local id to the record it became.
// ---------------------------------------------------------------------------
(function () {
  const ITEMS_KEY = 'ccbeMyStuffItems';
  const MOVED_KEY = 'ccbeMyStuffMoved';
  const CACHE_KEY = 'ccbeMyStuffCache';
  const AUTHOR_KEY = 'ccbeMyStuffAuthor';
  // Which item the side-panel editor should open: { id: recordId or '', at }.
  const EDITOR_REQUEST_KEY = 'ccbeEditorRequest';
  const MARK_START = '<!-- ccbe:my-stuff:start -->';
  const MARK_END = '<!-- ccbe:my-stuff:end -->';
  const TYPES = { page: 'Page', element: 'Element' };

  function airtable() {
    if (!window.CCBETeamStuff) throw new Error('The Airtable connection did not load. Reload the extension and try again.');
    return window.CCBETeamStuff;
  }

  function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function slugify(text) {
    return String(text || 'untitled')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'untitled';
  }

  function fileNameFor(item) {
    return `${item.type}-${slugify(item.title)}-${item.id}.html`;
  }

  function escapeAttr(value) {
    return String(value || '')
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function timeOf(item) {
    return Date.parse((item && (item.updatedAt || item.createdAt)) || '') || 0;
  }

  // ---- Author -----------------------------------------------------------
  // A display name the user sets once. Shared items carry it in Shared By,
  // and exported files carry it so a teammate can see where they came from.
  async function getAuthorName() {
    const stored = await chrome.storage.local.get(AUTHOR_KEY);
    return typeof stored[AUTHOR_KEY] === 'string' ? stored[AUTHOR_KEY] : '';
  }

  function setAuthorName(name) {
    return chrome.storage.local.set({ [AUTHOR_KEY]: String(name || '').trim().slice(0, 60) });
  }

  // An item keeps its author only when it came from someone else, so your
  // own work is never labelled "from <you>".
  async function foreignAuthor(author) {
    const name = String(author || '').trim();
    const mine = (await getAuthorName()).trim().toLowerCase();
    return name && name.toLowerCase() !== mine ? name : '';
  }

  // ---- Reading ------------------------------------------------------------
  async function readCache() {
    const stored = await chrome.storage.local.get(CACHE_KEY);
    return (stored[CACHE_KEY] && typeof stored[CACHE_KEY] === 'object') ? stored[CACHE_KEY] : null;
  }

  function writeCache(items) {
    return chrome.storage.local.set({ [CACHE_KEY]: { items, at: new Date().toISOString() } });
  }

  // Your items from Airtable. When Airtable cannot be reached, the last list
  // fetched on this computer comes back with cached: true (read only).
  async function loadItems() {
    const team = airtable();
    if (!(await team.getToken())) return { items: [], connected: false };
    try {
      const { items, problems } = await team.listMine();
      await writeCache(items);
      return { items, problems, connected: true, cached: false };
    } catch (error) {
      const cache = await readCache();
      if (cache && Array.isArray(cache.items)) {
        return { items: cache.items, connected: true, cached: true, cachedAt: cache.at, error: error.message };
      }
      throw error;
    }
  }

  // The last list fetched, without asking Airtable. Used by the editor tab to
  // find an item quickly and to check for duplicate titles.
  async function getCachedItems() {
    const cache = await readCache();
    return cache && Array.isArray(cache.items) ? cache.items : [];
  }

  // Refreshes the cache after a write so an open popup redraws from it.
  async function touchCache(changed, { remove = false } = {}) {
    const items = (await getCachedItems()).filter((item) => item.recordId !== changed.recordId);
    if (!remove) items.unshift(changed);
    await writeCache(items);
  }

  // ---- Writing ------------------------------------------------------------
  function cleanFields({ type, title, desc, html }) {
    return {
      type: TYPES[type] ? type : 'element',
      title: String(title || '').trim(),
      desc: String(desc || '').trim(),
      html: String(html || '').trim()
    };
  }

  async function addItem(fields) {
    const clean = cleanFields(fields);
    const now = new Date().toISOString();
    const item = await airtable().createMine({
      id: makeId(),
      ...clean,
      author: await foreignAuthor(fields.author),
      createdAt: now,
      updatedAt: now
    });
    await touchCache(item);
    return { item };
  }

  async function updateItem(recordId, fields) {
    const clean = cleanFields(fields);
    const item = await airtable().updateMine(recordId, { ...clean, updatedAt: new Date().toISOString() });
    await touchCache(item);
    return { item };
  }

  async function removeItem(item) {
    await airtable().removeMine(item.recordId);
    await touchCache(item, { remove: true });
    return { removed: true };
  }

  // ---- Items still on this computer (before v1.4.1) ----------------------
  async function getLocalItems() {
    const stored = await chrome.storage.local.get(ITEMS_KEY);
    return Array.isArray(stored[ITEMS_KEY]) ? stored[ITEMS_KEY] : [];
  }

  async function getMoved() {
    const stored = await chrome.storage.local.get(MOVED_KEY);
    return (stored[MOVED_KEY] && typeof stored[MOVED_KEY] === 'object') ? stored[MOVED_KEY] : {};
  }

  // Local items that have not been moved to Airtable yet. Marked local: true
  // so the panel can show them read only.
  async function getUnmovedLocalItems() {
    const [items, moved] = await Promise.all([getLocalItems(), getMoved()]);
    return items
      .filter((item) => item && item.id && item.html && !moved[item.id])
      .map((item) => ({ ...item, local: true }));
  }

  // Moves one local item to Airtable. Rules, in order:
  //  1. You already have a record with this Content ID: update it if the
  //     local copy is newer, otherwise leave it.
  //  2. A v1.4.0 shared record with this Content ID has no owner and its
  //     Shared By is your name: it is yours, so claim it (stays shared).
  //  3. Anyone else's record uses this Content ID (two people imported the
  //     same file): make a new private record under a new id.
  //  4. Otherwise: make a new private record with the same id.
  async function moveOne(local, ownerId, myName) {
    const team = airtable();
    const F = team.FIELDS;
    const records = await team.findByContentId(local.id);
    const mine = records.find((r) => (r.fields || {})[F.owner] === ownerId && !(r.fields || {})[F.removed]);
    const changes = { type: local.type, title: local.title, desc: local.desc || '', html: local.html, updatedAt: local.updatedAt || local.createdAt };

    if (mine) {
      const remoteTime = Date.parse((mine.fields || {})[F.updatedAt] || '') || 0;
      if (timeOf(local) > remoteTime) await team.updateMine(mine.id, changes);
      return { recordId: mine.id, how: 'matched' };
    }

    const unowned = records.find((r) => !(r.fields || {})[F.owner]
      && myName && String((r.fields || {})[F.author] || '').trim().toLowerCase() === myName);
    if (unowned) {
      await team.updateMine(unowned.id, changes, { claim: true });
      return { recordId: unowned.id, how: 'claimed' };
    }

    const taken = records.length > 0;
    const item = await team.createMine({
      ...local,
      id: taken ? makeId() : local.id,
      desc: local.desc || '',
      author: await foreignAuthor(local.author),
      updatedAt: local.updatedAt || local.createdAt
    });
    return { recordId: item.recordId, how: 'created' };
  }

  // Moves every unmoved local item, one at a time, recording each success
  // as it lands so a closed popup can pick up where it stopped. Never
  // deletes the local copy.
  async function moveLocalToAirtable(onProgress) {
    const team = airtable();
    const ownerId = await team.getOwnerId();
    if (!ownerId) throw new Error('Select Connect at the top right of the extension and save your token first.');
    const myName = (await getAuthorName()).trim().toLowerCase();
    const pending = await getUnmovedLocalItems();
    const failed = [];
    let moved = 0;

    for (const local of pending) {
      try {
        const result = await moveOne(local, ownerId, myName);
        const map = await getMoved();
        map[local.id] = { recordId: result.recordId, at: new Date().toISOString() };
        await chrome.storage.local.set({ [MOVED_KEY]: map });
        moved += 1;
      } catch (error) {
        failed.push({ title: local.title || 'Untitled', message: error && error.message ? error.message : String(error) });
      }
      if (onProgress) onProgress({ done: moved + failed.length, total: pending.length });
    }
    if (moved) await chrome.storage.local.remove(CACHE_KEY);
    return { moved, failed, total: pending.length };
  }

  // ---- .html files ----------------------------------------------------------
  // Same format as the folder files of v1.4.0 and earlier, so old files
  // import cleanly and exports open in any browser.
  function buildFileContents(item, fallbackAuthor) {
    const author = item.author || fallbackAuthor || '';
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeAttr(item.title)}</title>
<meta name="ccbe-id" content="${escapeAttr(item.id)}">
<meta name="ccbe-type" content="${escapeAttr(item.type)}">
<meta name="ccbe-title" content="${escapeAttr(item.title)}">
<meta name="ccbe-description" content="${escapeAttr(item.desc)}">
<meta name="ccbe-author" content="${escapeAttr(author)}">
<meta name="ccbe-created" content="${escapeAttr(item.createdAt)}">
<meta name="ccbe-updated" content="${escapeAttr(item.updatedAt || item.createdAt)}">
</head>
<body>
${MARK_START}
${item.html}
${MARK_END}
</body>
</html>
`;
  }

  function parseFileContents(text, fileName) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const meta = (name) => (doc.querySelector(`meta[name="${name}"]`) || {}).content || '';
    const start = text.indexOf(MARK_START);
    const end = text.lastIndexOf(MARK_END);
    const html = (start !== -1 && end > start)
      ? text.slice(start + MARK_START.length, end).trim()
      : (doc.body ? doc.body.innerHTML.trim() : '');
    if (!html) return null;
    const type = TYPES[meta('ccbe-type')] ? meta('ccbe-type') : 'element';
    const createdAt = meta('ccbe-created') || new Date().toISOString();
    return {
      id: meta('ccbe-id') || makeId(),
      type,
      title: meta('ccbe-title') || (doc.title || fileName.replace(/\.html?$/i, '')),
      desc: meta('ccbe-description'),
      author: meta('ccbe-author'),
      html,
      createdAt,
      updatedAt: meta('ccbe-updated') || createdAt
    };
  }

  // Imports .html files into your Airtable My Stuff with the "take newer"
  // rule: a file whose id you already have replaces it only when newer.
  // With { share: true } (Team Stuff > Import) each imported item is also
  // shared with the team under your name. A file whose id belongs to a
  // teammate's record never changes theirs; it becomes a new record of yours.
  async function importFromFiles(fileList, { share = false } = {}) {
    const files = Array.from(fileList || []).filter((file) => /\.html?$/i.test(file.name));
    const incoming = [];
    for (const file of files) {
      const item = parseFileContents(await file.text(), file.name);
      if (item) incoming.push(item);
    }
    const team = airtable();
    const ownerId = await team.getOwnerId();
    if (!ownerId) throw new Error('Connect your Airtable token before importing.');
    const author = (await getAuthorName()).trim();
    const myName = author.toLowerCase();
    if (share && !author) throw new Error('Add your name first (Connect, top right) before sharing.');
    let added = 0;
    let updated = 0;
    let skipped = 0;
    const failed = [];
    for (const item of incoming) {
      try {
        const recordId = await importOne(item);
        if (share && recordId) await team.shareMine(recordId, author);
      } catch (error) {
        failed.push({ title: item.title || 'Untitled', message: error && error.message ? error.message : String(error) });
      }
    }

    // Saves one parsed file as yours and returns its record id.
    async function importOne(item) {
      const records = await team.findByContentId(item.id);
      const mine = records.find((r) => (r.fields || {})[team.FIELDS.owner] === ownerId && !(r.fields || {})[team.FIELDS.removed]);
      if (mine) {
        const remoteTime = Date.parse((mine.fields || {})[team.FIELDS.updatedAt] || '') || 0;
        if (timeOf(item) > remoteTime) {
          await team.updateMine(mine.id, { type: item.type, title: item.title, desc: item.desc, html: item.html, updatedAt: item.updatedAt });
          updated += 1;
        } else {
          skipped += 1;
        }
        return mine.id;
      }
      const result = await moveOne(item, ownerId, myName);
      if (result.how === 'matched') skipped += 1; else added += 1;
      return result.recordId;
    }
    if (added || updated || share) await chrome.storage.local.remove(CACHE_KEY);
    return { added, updated, skipped, failed, total: incoming.length };
  }

  function supportsFolders() {
    return typeof window.showDirectoryPicker === 'function';
  }

  // Writes items as .html files into a folder the user picks (a backup or a
  // hand-off to a teammate). Must run from a click in a normal tab.
  async function exportToFolder(items) {
    if (!supportsFolders()) throw new Error('This browser cannot open folders.');
    if (!items.length) return { written: 0, total: 0, ok: true, folderName: '' };
    const dir = await window.showDirectoryPicker({ id: 'ccbe-my-stuff-export', mode: 'readwrite', startIn: 'documents' });
    const author = await getAuthorName();
    const errors = [];
    let written = 0;
    for (const item of items) {
      try {
        const handle = await dir.getFileHandle(fileNameFor(item), { create: true });
        const writable = await handle.createWritable();
        await writable.write(buildFileContents(item, author));
        await writable.close();
        written += 1;
      } catch (error) {
        errors.push(error);
      }
    }
    return { written, total: items.length, ok: errors.length === 0, folderName: dir.name, errors };
  }

  window.CCBEMyStuff = {
    ITEMS_KEY,
    MOVED_KEY,
    CACHE_KEY,
    EDITOR_REQUEST_KEY,
    TYPES,
    loadItems,
    getCachedItems,
    addItem,
    updateItem,
    removeItem,
    getLocalItems,
    getUnmovedLocalItems,
    moveLocalToAirtable,
    importFromFiles,
    exportToFolder,
    supportsFolders,
    getAuthorName,
    setAuthorName
  };
})();
