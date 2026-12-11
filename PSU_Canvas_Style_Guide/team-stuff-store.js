// ---------------------------------------------------------------------------
// Airtable storage for Team Stuff and (since v1.4.1) My Stuff: one table in
// the CEI Airtable base, one token for both.
//
// Every request to Airtable needs a personal access token (PAT), including
// reads, because Airtable has no anonymous access. Each person creates a token
// scoped to this one base with data.records:read and data.records:write, and
// pastes it in once. The token lives in chrome.storage.local (this Chrome
// profile only, never synced) and is only ever sent to api.airtable.com.
//
// One Airtable record is one shared item. The field names below must match
// the table; a mismatch surfaces as a clear error rather than silent loss.
//
// Every record is one item and belongs to the person who made it (Owner ID,
// the Airtable user id that whoami returns for the token). My Stuff lists
// your own records; Team Stuff lists everyone's records with Shared ticked.
// Removing an item ticks Removed instead of deleting the record.
//
// Airtable has no per-record permissions. Anyone with access to the base can
// open every record in Airtable, and any write-scoped token can edit any
// record. "Only you see your My Stuff" is a filter in this extension, not a
// lock, so nothing private belongs in it.
// ---------------------------------------------------------------------------
(function () {
  const TOKEN_KEY = 'ccbeTeamToken';
  const IDENTITY_KEY = 'ccbeTeamIdentity';
  const CACHE_KEY = 'ccbeTeamCache';

  const BASE_ID = 'appldkXra2ihNjqth';
  const TABLE_ID = 'tblgk58gTfkOUQ5Qr';
  const VIEW_ID = 'viww25ovv2vANTiQA';
  // The base's name as it appears in Airtable's "Add a base" picker. Shown
  // in the token instructions; confirm it against the real base.
  const BASE_NAME = 'CEI Chrome Browser Extension';
  const API = 'https://api.airtable.com/v0';

  // Field names in the shared table. Change these here if CEI renames a column.
  const FIELDS = {
    title: 'Title',
    contentId: 'Content ID',
    type: 'Type',
    desc: 'Description',
    html: 'HTML',
    author: 'Shared By',
    shared: 'Shared',
    createdAt: 'Item Created',
    updatedAt: 'Item Updated',
    owner: 'Owner ID',
    removed: 'Removed'
  };

  const SCOPE_READ = 'data.records:read';
  const SCOPE_WRITE = 'data.records:write';

  // Airtable long-text cells hold at most 100,000 characters.
  const MAX_HTML = 100000;
  const PAGE_SIZE = 100;
  const RATE_LIMIT_WAIT_MS = 30000;

  const TYPES = { page: 'Page', element: 'Element' };

  // ---- Token and identity -------------------------------------------------
  async function getToken() {
    const stored = await chrome.storage.local.get(TOKEN_KEY);
    return typeof stored[TOKEN_KEY] === 'string' ? stored[TOKEN_KEY] : '';
  }

  // What Airtable told us about the token when it was saved: its id, the
  // email (only present if the token has user:email:read, which we do not
  // ask for), its scopes, and whether it can write.
  async function getIdentity() {
    const stored = await chrome.storage.local.get(IDENTITY_KEY);
    return (stored[IDENTITY_KEY] && typeof stored[IDENTITY_KEY] === 'object') ? stored[IDENTITY_KEY] : null;
  }

  // Kept for callers written against the GitHub edition. Returns a short
  // label for the connected token, never a name suitable for "Shared By".
  async function getUser() {
    const identity = await getIdentity();
    return identity ? (identity.email || identity.id || '') : '';
  }

  function clearToken() {
    return chrome.storage.local.remove([TOKEN_KEY, IDENTITY_KEY, CACHE_KEY]);
  }

  // ---- Requests -----------------------------------------------------------
  function airtableMessage(body) {
    if (!body || !body.error) return '';
    if (typeof body.error === 'string') return body.error;
    return body.error.message || body.error.type || '';
  }

  function airtableType(body) {
    return (body && body.error && typeof body.error === 'object') ? (body.error.type || '') : '';
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function request(path, options = {}, { retried = false } = {}) {
    const token = await getToken();
    if (!token) throw new Error('Connect your Airtable token first.');

    const headers = { Authorization: `Bearer ${token}`, ...(options.headers || {}) };
    if (options.body) headers['Content-Type'] = 'application/json';

    let response;
    try {
      response = await fetch(`${API}${path}`, { ...options, headers });
    } catch (error) {
      throw new Error('Could not reach Airtable. Check your internet connection and try again.');
    }

    if (response.status === 429) {
      if (!retried) {
        await sleep(RATE_LIMIT_WAIT_MS);
        return request(path, options, { retried: true });
      }
      throw new Error('Airtable rate limit reached. Try again later.');
    }

    let body = null;
    try { body = await response.json(); } catch (error) { /* no JSON body */ }

    if (response.ok) return body;

    const detail = airtableMessage(body);
    const type = airtableType(body);

    if (response.status === 401) {
      throw new Error('Airtable rejected the token. It may have expired, been revoked, or been mistyped.');
    }
    if (response.status === 403) {
      throw new Error(`The token works, but it cannot reach the ${BASE_NAME} base. When creating the token, add that base under Access and give it both record scopes.`);
    }
    if (response.status === 404) {
      throw new Error('The Team Stuff base or table was not found. CEI may have moved it; ask Jaimen.');
    }
    if (response.status === 422) {
      if (type === 'UNKNOWN_FIELD_NAME' || /unknown field/i.test(detail)) {
        throw new Error(`The Airtable table is missing a field the extension needs. Airtable said: ${detail}`);
      }
      if (type === 'INVALID_FILTER_BY_FORMULA') {
        throw new Error(`The Airtable table is missing one of the fields "${FIELDS.shared}", "${FIELDS.owner}" or "${FIELDS.removed}", or one has a different name. Airtable said: ${detail}`);
      }
      throw new Error(`Airtable could not save that${detail ? `: ${detail}` : ''}.`);
    }
    throw new Error(`Airtable returned ${response.status}${detail ? `: ${detail}` : ''}.`);
  }

  function recordsPath(query) {
    const params = new URLSearchParams(query || {});
    const qs = params.toString();
    return `/${BASE_ID}/${TABLE_ID}${qs ? `?${qs}` : ''}`;
  }

  // Confirms the token works AND reads the table, so a missing base, missing
  // field, or missing read scope shows up now rather than the first time
  // someone opens Team Stuff.
  //
  // whoami lists scopes only for OAuth tokens. For a personal access token
  // the list is absent, so the read scope is proven by the table read below
  // and the write scope can only be proven by the first share; until then
  // canWrite is null (unknown), which the UI treats as "probably fine".
  async function connect(rawToken) {
    const token = String(rawToken || '').trim();
    if (!token) throw new Error('Paste a token first.');
    if (!/^pat[A-Za-z0-9]/.test(token)) throw new Error('That does not look like an Airtable token. It should start with "pat".');

    const previous = await chrome.storage.local.get([TOKEN_KEY, IDENTITY_KEY]);
    await chrome.storage.local.set({ [TOKEN_KEY]: token });
    try {
      const me = await request('/meta/whoami');
      const scopes = Array.isArray(me.scopes) ? me.scopes : null;
      if (scopes && !scopes.includes(SCOPE_READ)) {
        throw new Error(`The token is missing the ${SCOPE_READ} scope, so it cannot read Team Stuff. Create a new token with both record scopes.`);
      }
      // Read one record through the same filters the panels use, so a
      // renamed or missing Shared, Owner ID or Removed field is caught here.
      await request(recordsPath({ maxRecords: 1, filterByFormula: sharedFormula() }));
      if (me.id) await request(recordsPath({ maxRecords: 1, filterByFormula: ownerFormula(me.id) }));

      const identity = {
        id: me.id || '',
        email: me.email || '',
        scopes: scopes || [],
        canWrite: scopes ? scopes.includes(SCOPE_WRITE) : null,
        checkedAt: new Date().toISOString()
      };
      await chrome.storage.local.set({ [IDENTITY_KEY]: identity });
      await chrome.storage.local.remove(CACHE_KEY);
      return identity;
    } catch (error) {
      // Never leave an unverified token behind. Put back whatever was there.
      if (previous[TOKEN_KEY] && previous[IDENTITY_KEY]) {
        await chrome.storage.local.set({ [TOKEN_KEY]: previous[TOKEN_KEY], [IDENTITY_KEY]: previous[IDENTITY_KEY] });
      } else {
        await chrome.storage.local.remove([TOKEN_KEY, IDENTITY_KEY]);
      }
      throw error;
    }
  }

  // ---- Formulas -----------------------------------------------------------
  function formulaString(value) {
    return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }

  function sharedFormula() {
    return `AND({${FIELDS.shared}}=1, NOT({${FIELDS.removed}}))`;
  }

  function ownerFormula(ownerId) {
    return `AND({${FIELDS.owner}}=${formulaString(ownerId)}, NOT({${FIELDS.removed}}))`;
  }

  // The Airtable user id of the connected token. Every My Stuff record is
  // stamped with it, and My Stuff lists only records that carry it.
  async function getOwnerId() {
    const identity = await getIdentity();
    return identity && identity.id ? String(identity.id) : '';
  }

  async function requireOwnerId() {
    const ownerId = await getOwnerId();
    if (!ownerId) throw new Error('Select Connect at the top right of the extension and save your token again, so the extension knows which items are yours.');
    return ownerId;
  }

  // ---- Mapping ------------------------------------------------------------
  function toFields(item, author, shared) {
    return {
      [FIELDS.title]: String(item.title || '').trim() || 'Untitled',
      [FIELDS.contentId]: String(item.id),
      [FIELDS.type]: TYPES[item.type] ? item.type : 'element',
      [FIELDS.desc]: String(item.desc || ''),
      [FIELDS.html]: String(item.html || ''),
      [FIELDS.author]: String(author || '').trim(),
      [FIELDS.shared]: Boolean(shared),
      [FIELDS.createdAt]: item.createdAt || new Date().toISOString(),
      [FIELDS.updatedAt]: item.updatedAt || item.createdAt || new Date().toISOString()
    };
  }

  function checkSize(html) {
    const length = String(html || '').length;
    if (length > MAX_HTML) {
      throw new Error(`This item is ${length.toLocaleString()} characters of HTML; Airtable holds at most ${MAX_HTML.toLocaleString()} per item.`);
    }
  }

  function selectName(value) {
    if (value && typeof value === 'object') return value.name || '';
    return value == null ? '' : String(value);
  }

  function fromRecord(record) {
    const f = record.fields || {};
    const html = String(f[FIELDS.html] || '').trim();
    if (!html) return null;
    const rawType = String(selectName(f[FIELDS.type])).toLowerCase();
    const createdAt = f[FIELDS.createdAt] || record.createdTime || '';
    return {
      id: String(f[FIELDS.contentId] || record.id),
      recordId: record.id,
      type: TYPES[rawType] ? rawType : 'element',
      title: String(f[FIELDS.title] || 'Untitled'),
      desc: String(f[FIELDS.desc] || ''),
      author: String(f[FIELDS.author] || ''),
      shared: Boolean(f[FIELDS.shared]),
      owner: String(f[FIELDS.owner] || ''),
      html,
      createdAt,
      updatedAt: f[FIELDS.updatedAt] || createdAt
    };
  }

  // ---- Reading ------------------------------------------------------------
  async function readCache() {
    const stored = await chrome.storage.local.get(CACHE_KEY);
    return (stored[CACHE_KEY] && typeof stored[CACHE_KEY] === 'object') ? stored[CACHE_KEY] : null;
  }

  // Lists every record that matches a formula, following Airtable's offset
  // pagination. The filter is in the request rather than relying on the
  // view, so a change to the view's filters cannot change what a panel shows.
  async function listRecords(filterByFormula) {
    const records = [];
    let offset = '';
    do {
      const query = { pageSize: PAGE_SIZE, filterByFormula };
      if (offset) query.offset = offset;
      const page = await request(recordsPath(query));
      (page.records || []).forEach((record) => records.push(record));
      offset = page.offset || '';
    } while (offset);
    return records;
  }

  function listSharedRecords() {
    return listRecords(sharedFormula());
  }

  async function loadAll() {
    let records;
    try {
      records = await listSharedRecords();
    } catch (error) {
      // Offline or Airtable down: show what we had last time, and say so.
      const cache = await readCache();
      if (cache && Array.isArray(cache.items) && cache.items.length) {
        return { items: cache.items, total: cache.items.length, hidden: 0, fetched: 0, problems: [], cached: true, cachedAt: cache.at, error: error.message };
      }
      throw error;
    }

    const items = [];
    const problems = [];
    records.forEach((record) => {
      const item = fromRecord(record);
      if (item) items.push(item);
      else problems.push(`${record.id}: no HTML in the record`);
    });
    items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

    await chrome.storage.local.set({ [CACHE_KEY]: { items, at: new Date().toISOString() } });
    return { items, total: records.length, hidden: 0, fetched: records.length, problems, cached: false };
  }

  // ---- Writing ------------------------------------------------------------
  // One item is one record. Items loaded from Airtable carry their record
  // id; anything older is matched on Content ID, preferring your own record
  // (two people can hold the same Content ID after importing the same file).
  async function findExisting(item) {
    if (item && item.recordId) {
      try {
        return await request(`/${BASE_ID}/${TABLE_ID}/${item.recordId}`);
      } catch (error) {
        if (!/not found/i.test(error.message)) throw error;
      }
    }
    const ownerId = await getOwnerId();
    const page = await request(recordsPath({
      maxRecords: 10,
      filterByFormula: `{${FIELDS.contentId}}=${formulaString(item.id)}`
    }));
    const records = page.records || [];
    return records.find((record) => ownerId && (record.fields || {})[FIELDS.owner] === ownerId)
      || records.find((record) => !(record.fields || {})[FIELDS.owner])
      || null;
  }

  async function requireWrite() {
    if (!(await getToken())) throw new Error('Connect your Airtable token before sharing.');
    const identity = await getIdentity();
    if (identity && identity.canWrite === false) {
      throw new Error(`Your token can read Team Stuff but not write to it. Create a new token that also has ${SCOPE_WRITE}.`);
    }
  }

  async function shareItem(item, author) {
    await requireWrite();
    const name = String(author || '').trim();
    if (!name) throw new Error('Add your name first (Connect, top right) before sharing, so teammates know who it came from.');
    checkSize(item.html);

    const ownerId = await requireOwnerId();
    const fields = { ...toFields(item, name, true), [FIELDS.owner]: ownerId, [FIELDS.removed]: false };
    const existing = await findExisting(item);
    let record;
    if (existing) {
      record = await request(`/${BASE_ID}/${TABLE_ID}/${existing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ fields, typecast: true })
      });
    } else {
      record = await request(`/${BASE_ID}/${TABLE_ID}`, {
        method: 'POST',
        body: JSON.stringify({ fields, typecast: true })
      });
    }
    if (!record || !record.id) throw new Error('Airtable did not confirm the save.');
    await chrome.storage.local.remove(CACHE_KEY);
    return { recordId: record.id, updated: Boolean(existing), shared: true, record };
  }

  // Shares one of your own records as it is: ticks Shared and puts your name
  // on it. Used by Team Stuff > Import, after the file is saved as yours.
  async function shareMine(recordId, author) {
    await requireWrite();
    const name = String(author || '').trim();
    if (!name) throw new Error('Add your name first (Connect, top right) before sharing.');
    const record = await request(`/${BASE_ID}/${TABLE_ID}/${recordId}`, {
      method: 'PATCH',
      body: JSON.stringify({ fields: { [FIELDS.shared]: true, [FIELDS.author]: name, [FIELDS.owner]: await requireOwnerId(), [FIELDS.removed]: false }, typecast: true })
    });
    if (!record || !record.id) throw new Error('Airtable did not confirm the change.');
    await chrome.storage.local.remove(CACHE_KEY);
    return record;
  }

  // Unticks Shared. The record and its HTML stay in the table; Team Stuff
  // simply stops listing it, which is the rule the team agreed to.
  async function unshareItem(item) {
    await requireWrite();
    const existing = await findExisting(item);
    if (!existing) return { hidden: false, shared: false };
    const record = await request(`/${BASE_ID}/${TABLE_ID}/${existing.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ fields: { [FIELDS.shared]: false } })
    });
    if (!record || !record.id) throw new Error('Airtable did not confirm the change.');
    await chrome.storage.local.remove(CACHE_KEY);
    return { hidden: true, shared: false };
  }

  // Is this one item currently live in Team Stuff? One record read, so the
  // share button does not have to page through the whole table to find out.
  // Throws on failure rather than guessing, so callers can fall back to the
  // state they already know.
  async function isShared(item) {
    const existing = await findExisting(item);
    return Boolean(existing && existing.fields && existing.fields[FIELDS.shared]);
  }

  // Which item ids are currently live in the shared table.
  async function getSharedIds() {
    try {
      const { items } = await loadAll();
      return new Set(items.map((item) => item.id));
    } catch (error) {
      return new Set();
    }
  }

  // ---- My Stuff records -----------------------------------------------------
  // Your own items that are not removed, newest first.
  async function listMine() {
    const ownerId = await requireOwnerId();
    const records = await listRecords(ownerFormula(ownerId));
    const items = [];
    const problems = [];
    records.forEach((record) => {
      const item = fromRecord(record);
      if (item) items.push(item);
      else problems.push(`${record.id}: no HTML in the record`);
    });
    items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return { items, problems };
  }

  // Records anyone holds under this Content ID, so My Stuff can tell its own
  // record from a teammate's when moving local items up.
  async function findByContentId(contentId) {
    const page = await request(recordsPath({
      maxRecords: 10,
      filterByFormula: `{${FIELDS.contentId}}=${formulaString(contentId)}`
    }));
    return page.records || [];
  }

  // Creates a private record owned by this token's user.
  async function createMine(item) {
    await requireWrite();
    checkSize(item.html);
    const ownerId = await requireOwnerId();
    const fields = { ...toFields(item, item.author, false), [FIELDS.owner]: ownerId, [FIELDS.removed]: false };
    const record = await request(`/${BASE_ID}/${TABLE_ID}`, {
      method: 'POST',
      body: JSON.stringify({ fields, typecast: true })
    });
    if (!record || !record.id) throw new Error('Airtable did not confirm the save.');
    return fromRecord(record);
  }

  // Updates content fields on one of your records. Shared and Shared By are
  // left as they are, so an edit to a shared item reaches Team Stuff at once.
  async function updateMine(recordId, changes, { claim = false } = {}) {
    await requireWrite();
    if (changes.html !== undefined) checkSize(changes.html);
    const fields = {};
    if (changes.title !== undefined) fields[FIELDS.title] = String(changes.title || '').trim() || 'Untitled';
    if (changes.type !== undefined) fields[FIELDS.type] = TYPES[changes.type] ? changes.type : 'element';
    if (changes.desc !== undefined) fields[FIELDS.desc] = String(changes.desc || '');
    if (changes.html !== undefined) fields[FIELDS.html] = String(changes.html || '');
    if (changes.updatedAt !== undefined) fields[FIELDS.updatedAt] = changes.updatedAt;
    if (claim) {
      fields[FIELDS.owner] = await requireOwnerId();
      fields[FIELDS.removed] = false;
    }
    const record = await request(`/${BASE_ID}/${TABLE_ID}/${recordId}`, {
      method: 'PATCH',
      body: JSON.stringify({ fields, typecast: true })
    });
    if (!record || !record.id) throw new Error('Airtable did not confirm the save.');
    await chrome.storage.local.remove(CACHE_KEY);
    return fromRecord(record);
  }

  // Soft delete: ticks Removed and unticks Shared. The record stays, so CEI
  // can restore it in Airtable by unticking Removed.
  async function removeMine(recordId) {
    await requireWrite();
    const record = await request(`/${BASE_ID}/${TABLE_ID}/${recordId}`, {
      method: 'PATCH',
      body: JSON.stringify({ fields: { [FIELDS.removed]: true, [FIELDS.shared]: false } })
    });
    if (!record || !record.id) throw new Error('Airtable did not confirm the change.');
    await chrome.storage.local.remove(CACHE_KEY);
    return { removed: true };
  }

  window.CCBETeamStuff = {
    TOKEN_KEY,
    BASE_ID,
    BASE_NAME,
    TABLE_ID,
    VIEW_ID,
    FIELDS,
    MAX_HTML,
    tableUrl: `https://airtable.com/${BASE_ID}/${TABLE_ID}/${VIEW_ID}`,
    // Interface page "CCBE My Stuff > My records": filtered in Airtable to
    // Created by = current user and Removed unticked.
    myRecordsUrl: `https://airtable.com/${BASE_ID}/pagekgEelb9jKjdNT`,
    tokenUrl: 'https://airtable.com/create/tokens',
    getToken,
    getIdentity,
    getUser,
    connect,
    clearToken,
    loadAll,
    shareItem,
    shareMine,
    unshareItem,
    isShared,
    getSharedIds,
    getOwnerId,
    listMine,
    findByContentId,
    createMine,
    updateMine,
    removeMine
  };
})();
