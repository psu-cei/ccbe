# CCBE Airtable: Team Stuff migration plan

> **Outcome (8 December 2026):** v1.4.0 brings the Airtable build into `psu-cei/ccbe`. It replaces the GitHub edition rather than sitting beside it. The manifest keeps the original `key` and name, so v1.4.0 installs over 1.3.x and keeps each person's My Stuff. Sections 1 to 8 below are the record of how the change was planned and built; where they say the two editions run side by side, that no longer applies.

Status: **Implemented, verification pending** (approved and implemented 3 December 2026). Sections 1 to 7 are the approved plan; section 8 records what was done.

## 1. What was verified

### Project directory and isolation

| Check | Result |
|---|---|
| Airtable edition directory | a separate local copy (`ccbe-at`) |
| Original edition directory | the existing local clone (untouched) |
| Extension source | `PSU_Canvas_Style_Guide/` (manifest v3, name "PSU Canvas Style Guide", version 1.3.0) |
| Git remote of `ccbe-at` | `origin` still points at `https://github.com/psu-cei/ccbe.git` |
| Working tree | clean apart from the untracked `CLAUDE.md` |

**Risk:** because `origin` still points at the original repository, a `git push` from `ccbe-at` would land in `psu-cei/ccbe`. Before any commit in this edition, the remote should be repointed (`git remote rename origin upstream`, then add the Airtable edition's own remote) or removed. This is a decision for the project owner; it has not been changed.

**Second isolation issue:** `manifest.json` carries a fixed `key`, so Chrome gives this build the same extension ID as the original. The two editions cannot be installed side by side until the Airtable edition drops or changes that key, and its `name` should change (for example "PSU Canvas Style Guide (Airtable)") so people can tell them apart in `chrome://extensions`.

### Existing Team Stuff architecture

GitHub-specific code is well contained. Everything that talks to GitHub lives in one file.

| File | Role | GitHub coupling |
|---|---|---|
| `team-stuff-store.js` | The whole backend layer. Exposes `window.CCBETeamStuff` with `getToken`, `getUser`, `connect`, `clearToken`, `loadAll`, `shareItem`, `unshareItem`, `getSharedIds`, `sharedFileName`, plus `REPO`, `DIR`, `BRANCH`, `folderUrl`, `tokenUrl`. | Entire file: Contents API, base64, blob-sha cache, per-file fetches. |
| `team-stuff.js` | Team Stuff panel UI, detail view, connection-settings view. | Settings view labels and messages; items are keyed by GitHub `path`. |
| `my-stuff.js` | Share/unshare toggle on a My Stuff item; removing an item unshares it first. | Button and note copy ("Connect GitHub to share", public-repo warning). Calls `team.getToken`, `team.getUser`, `team.shareItem`, `team.unshareItem`, `team.getSharedIds`. |
| `popup.html` | Markup for the settings view (token field, Connect, Disconnect, "Open the folder on GitHub") and the share note. | Copy and link targets. |
| `popup.js` | Loads the panel lazily on tab 5. `CEI_PUBLIC_ASSET_BASE` points at raw.githubusercontent for icons. | Keep: icon hosting is explicitly out of scope. |
| `manifest.json` | `host_permissions` includes `https://api.github.com/*`. | Replace with the Airtable API host. |
| `TEAM_STUFF_QUICKSTART.md`, `CCBE_TEAM_GUIDE.md`, `README.md` | Onboarding docs. | Token steps, public-repo warnings, troubleshooting table. |

The My Stuff store (`my-stuff-store.js`) does not touch GitHub and stays as it is.

### Existing shared-item data model

Each shared item is an HTML file whose `<meta>` tags carry the record, and whose body between `<!-- ccbe:my-stuff:start -->` and `<!-- ccbe:my-stuff:end -->` is the raw HTML.

| Property | Where it comes from | Used for |
|---|---|---|
| `id` | My Stuff item id (`makeId()`) | Stable identity; share toggle; dedupe |
| `type` | `page` or `element` | Badge, filter |
| `title`, `desc` | item | Cards, search |
| `author` | My Stuff author name, falling back to GitHub login | "from X" badge, Shared-by filter |
| `githubUser` | GitHub login of the sharer | Fallback display name |
| `shared` | `ccbe-shared` meta | Unshare is a soft hide, not a delete |
| `html` | body between markers | Preview, Insert, Copy, Save to My Stuff |
| `createdAt`, `updatedAt` | item timestamps | Sort newest first, detail meta |
| `sha`, `path`, `fileName` | GitHub | Cache key, UI selection key |

### Existing sharing rules (preserved unless noted)

- Sharing takes a snapshot. Editing a My Stuff item does not push; toggling share off and on republishes.
- Unsharing rewrites the file with `ccbe-shared=false`. The file stays; Team Stuff stops listing it.
- Renaming a shared item writes a new file and hides the old one.
- Removing an item from My Stuff unshares it first (failure does not block the removal).
- Anyone with a write token can overwrite any shared file whose name ends in the item id. There is no ownership enforcement today; Airtable will be the same (a PAT with `data.records:write` can edit any record in the base).

## 2. Airtable table: what I could and could not confirm

I could not inspect base `appldkXra2ihNjqth`:

- The Airtable connector in this session only has access to the "CEI World" base (interface-only).
- The Airtable URL in the built-in browser lands on Airtable's sign-in page.

So the mapping below is a proposal built from the extension's data model, as the project instructions require. **Please confirm the actual field names and types** (sign in to Airtable in the browser pane, share the base with the connector account, or paste the field list) before implementation starts.

### Proposed field mapping (minimal)

| Airtable field | Type | Extension property | Notes |
|---|---|---|---|
| `Title` | Single line text (primary) | `title` | |
| `Content ID` | Single line text | `id` | Dedupe key. Create vs update is decided by looking this up. |
| `Type` | Single select: `page`, `element` | `type` | |
| `Description` | Long text | `desc` | |
| `HTML` | Long text | `html` | Stored raw, no escaping. Airtable long text caps at 100,000 characters; the extension will refuse to share larger items with a clear message. |
| `Shared By` | Single line text | `author` | Replaces `githubUser`. Comes from the My Stuff author name, which sharing will require to be set. |
| `Shared` | Checkbox | `shared` | Unshare sets this false, which keeps the "hide, don't delete" rule. |
| `Item Created` | Date (with time) | `createdAt` | |
| `Item Updated` | Date (with time) | `updatedAt` | Sort key, same as now. |
| `Created` / `Last modified` | Airtable created time / last modified time | none | Audit only; not written by the extension. |

Not needed: `Category`, `Metadata`, folders (the codebase has none), `fileName`/`sha`/`path` (the Airtable record id replaces `path` as the UI key).

The designated view (`viww25ovv2vANTiQA`) is used only for the "Open in Airtable" link. Reads filter on `Shared` in the request so a change to the view's filters cannot silently change what the extension shows.

## 3. Proposed change, file by file

### `team-stuff-store.js` (rewrite internals, keep the public shape)

Keep `window.CCBETeamStuff` with the same method names so `team-stuff.js` and `my-stuff.js` need only copy changes, with two renames: `connect` becomes `connect` (still "save and test"), `getUser` returns the connected identity from Airtable's `whoami` endpoint.

- Constants: `BASE_ID`, `TABLE_ID`, `VIEW_ID`, `API = https://api.airtable.com/v0`.
- Storage keys: keep `ccbeTeamToken` in `chrome.storage.local` (never `sync`), add `ccbeTeamIdentity` for the whoami result.
- `request()`: one central fetch wrapper with `Authorization: Bearer`, JSON bodies, and error mapping:
  - 401 → "Airtable rejected the token."
  - 403 → "The token works but cannot reach the CEI base. Check its scopes and that the base is selected."
  - 404 → "The base or table was not found."
  - 422 `UNKNOWN_FIELD_NAME` → "The Airtable table is missing field …" (schema mismatch surfaced, not hidden).
  - 429 → wait 30 seconds once, then retry; afterwards "Airtable rate limit reached."
  - Network failure → "Could not reach Airtable."
- `connect(token)`: save, call `GET /meta/whoami` (verifies the token and reports scopes), then `GET` one record from the table (verifies base access, table, and read scope). Missing `data.records:write` scope is reported as a warning: browsing works, sharing will not.
- `loadAll()`: paginated `GET` with `filterByFormula={Shared}=1`, `offset` loop, mapped into the existing item shape plus `recordId`. The blob-sha cache goes away; a single list call returns full records. Keep a last-good copy in storage so an offline open still shows something, labelled as cached.
- `shareItem(item, author)`: look up by `Content ID`; `PATCH` if found, `POST` if not. A rename updates the same record (no hidden duplicate; simpler than the GitHub rule, flagged below).
- `unshareItem(item, author)`: look up by `Content ID`, `PATCH` `Shared=false`. Returns `{hidden:false}` when there is no record, as now.
- `getSharedIds()`: unchanged behaviour, backed by `loadAll()`.
- HTML size guard before any write.
- No `DELETE` call. Deleting records stays a manual Airtable action unless the team approves otherwise.

### `team-stuff.js`

- Items keyed by `recordId` instead of `path`.
- Settings view: Airtable copy; "Connected" text uses the whoami identity; "Open the table in Airtable" link.
- Status messages: "Could not reach Airtable."

### `popup.html`

Replace the connection-settings markup with the pattern from the CEI Course Toolkit web app's token screen:

- Heading "Team Stuff connection" and a sentence saying shared items live in the CEI Airtable base.
- "Your Airtable token" password field with the hint "It starts with pat".
- Base ID shown read-only (the designated base is fixed in code; an editable field invites typos and the project instructions designate one base).
- Buttons: **Save and test**, **Remove my token from this browser**, **Open the table in Airtable**.
- A `<details>` block "Step-by-step instructions for getting your token (about two minutes)" pointing at `https://airtable.com/create/tokens`, with the exact scopes (`data.records:read`, `data.records:write`) and "Add a base: CEI Course Toolkit… only".
- Share note on the My Stuff item: replace the public-repo warning with "Shared with everyone who has access to the CEI Airtable base."

Existing classes (`ms-folder-status`, `ms-folder-message`, `ms-danger`, `layout-insert-button`, `options-copy-button`) cover the styling; no new CSS is expected.

### `my-stuff.js`

Copy only: "Connect Airtable to share", "Team Stuff needs an Airtable token…", and the two share notes. Sharing requires a My Stuff author name; if it is empty the toggle prompts for one instead of writing "unknown".

### `manifest.json`

- `host_permissions`: replace `https://api.github.com/*` with `https://api.airtable.com/*`.
- `name`: "PSU Canvas Style Guide (Airtable)" (or the owner's choice).
- `key`: remove or regenerate so both editions can coexist.
- `version`: `1.4.0-airtable.1` or similar, to separate the release line.

### Docs

`TEAM_STUFF_QUICKSTART.md` Steps 2 and 3 become the Airtable token steps; the public-repo warnings become base-access notes; the troubleshooting table gets the new error strings. `CCBE_TEAM_GUIDE.md` and `README.md` get matching edits. Original docs are not touched (they live in the original repository).

## 4. Behaviour changes that need the owner's approval

1. **Browsing needs a token.** Airtable has no anonymous read, so every user needs a PAT even to look at Team Stuff. The current "browse without connecting" promise goes away.
2. **Rename updates in place.** No hidden duplicate record is left behind.
3. **Identity.** "Connected as" shows what Airtable's whoami returns (the user id, and the email only if the token has `user:email:read`, which we will not require). The name on shared items is the My Stuff author name.
4. **Size cap** of 100,000 characters of HTML per shared item.
5. **No deletes** from the extension.
6. **Extension name and key change** for side-by-side installs.
7. **Git remote** repointed before the first commit.

## 5. Security notes

- The PAT sits in `chrome.storage.local` of the user's Chrome profile, same as the GitHub token today. It is not encrypted at rest; the quick start will say so.
- The token is only read in the popup; it is never passed to `content.js` or into Canvas pages.
- Scopes: `data.records:read` and `data.records:write`, access limited to the one base. No `schema.bases:read`.
- The base is private, unlike the public GitHub repo, but anyone who can read the base can read every shared item, and anyone with a write-scoped PAT can edit any record. Ownership is not enforced client-side or by Airtable.
- Previews keep the sandboxed iframe; Airtable content is treated as untrusted.
- Rate limit: 5 requests per second per base. Reads are one paginated call; shares are two calls.

## 6. Testing approach

Connection: valid token; token with read only; token for a different base; revoked token; offline; reopen popup and confirm the token persists; remove token.

Team Stuff: empty table; page and element records; share a page and an element from My Stuff; share the same item twice (one record); rename then share (same record, new title); unshare (record stays, `Shared` unchecked, item disappears); remove from My Stuff (unshares first); an item shared by a second test token appears with the right name; an item over the size cap is refused; a table with more than 100 records paginates; HTML round-trips byte for byte (compare Insert output with the original).

Regression: every other panel, insertion into a Canvas sandbox page, My Stuff with no Airtable token, search, view toggles, back buttons, icon images still loading from GitHub.

Tests run against designated test records only; no destructive tests on existing records.

## 7. Open items before implementation

- Confirm or correct the field names and types in `tblgk58gTfkOUQ5Qr`.
- Decide the Airtable edition's extension name and whether to drop the manifest `key`.
- Decide the git remote for this edition.
- Approve the behaviour changes in section 4.

## 8. Implementation record (3 December 2026)

### Files changed

| File | Change |
|---|---|
| `PSU_Canvas_Style_Guide/team-stuff-store.js` | Rewritten for the Airtable REST API. Same public object (`window.CCBETeamStuff`); `getUser` kept for compatibility, `getIdentity` added, `sharedFileName` and the GitHub constants removed. Field names live in the `FIELDS` map at the top. |
| `PSU_Canvas_Style_Guide/team-stuff.js` | Items keyed by `recordId`; token gate with a connect prompt on the panel; cached-copy status when Airtable is unreachable; settings view driven by the whoami identity (connected / read only / not connected). |
| `PSU_Canvas_Style_Guide/popup.html` | Connection settings rebuilt on the CCT token-screen pattern (token field, Base ID, Save and test, Remove my token from this browser, Open the table in Airtable, collapsible step-by-step instructions). Connect prompt added to the panel. Share note on My Stuff items updated. |
| `PSU_Canvas_Style_Guide/my-stuff.js` | Copy, plus the author name now comes solely from My Stuff (the Your name field under File sharing). Sharing with no name set opens that view instead of failing. |
| `PSU_Canvas_Style_Guide/my-stuff.css` | Styles for the collapsible instructions (callout, numbered step cards) and the Base ID code chip. |
| `PSU_Canvas_Style_Guide/manifest.json` | Name "PSU Canvas Style Guide (Airtable)", version 1.4.0, fixed `key` removed so both editions can be installed together, `api.github.com` host permission replaced by `api.airtable.com`. |
| `PSU_Canvas_Style_Guide/TEAM_STUFF_QUICKSTART.md` | Rewritten for Airtable tokens. |
| `PSU_Canvas_Style_Guide/CCBE_TEAM_GUIDE.md`, `README.md` | Team Stuff sections, warnings, and troubleshooting updated. |

Not changed: `popup.js` (icon base URL still GitHub, by design), `my-stuff-store.js`, `my-stuff-folder.js`, `content.js`, `assets/shared/` (left as history from the GitHub edition; unused).

### Tests performed

Run in a plain browser tab against a harness that stubs `chrome.storage`/`chrome.tabs` and fakes `api.airtable.com` (120 records across two pages). Not yet run in Chrome as a loaded extension, and not yet run against the real base.

- Connect: token not starting with `pat` rejected before any request; 401 → "Airtable rejected the token"; 403 → cannot reach base; read-only scope → connected with a read-only warning and sharing refused; good token → connected. A failed test never leaves a token behind.
- Load: two pages of 100 and 20 merged; status "120 shared items from 2 people"; Shared-by filter lists both names; detail view shows type, sharer, date, and the HTML preview.
- Share: no author name → refused; first share → `POST`; second share → `PATCH` on the same record; rename then share → same record, new title and type; HTML round-trips with entities and accents intact; item over 100,000 characters refused before any request.
- Unshare: `PATCH` with `Shared: false`, record stays, item leaves `getSharedIds`; unsharing an item with no record reports `hidden: false`.
- Errors: 422 unknown field surfaces the field name; fetch failure returns the last cached list and the status says so with the time.
- Remove token clears token, identity, and cache; the panel returns to the connect prompt.

First real-base test (3 December 2026): a correctly scoped PAT was refused with "missing the data.records:read scope". Cause: Airtable's whoami endpoint lists scopes only for OAuth tokens, never for personal access tokens, so the scope list was empty. Fix: `connect` now treats an absent scope list as unknown, proves read access by the table read it already does, and leaves `canWrite` null until a share proves it; the scope checks still apply when whoami does return scopes. Re-tested with stubs for PAT (no scopes), OAuth read+write, OAuth read only, OAuth with neither, and a PAT without base access.

Connection then succeeded in Chrome against the real base. The first share was refused because no name was set; the message pointed at "Folder settings" but the Your name field lives under File sharing. Fixed the wording, and the Share button now opens File sharing itself when the name is empty (verified in the harness: no write request is made, and after saving a name the share creates the record).

Share toggle review (4 December 2026). The GitHub edition's toggle bug (stale directory sha, 409 on write, several clicks to unshare) was checked against this edition and does not apply: every write targets a record id found by a live Content ID lookup made just before it, there is no sha, and the cache is cleared once Airtable confirms. One weakness in the same area was tightened: the button's state was set by re-reading the whole shared table (`getSharedIds` → `loadAll`, one request per 100 records) after every click and whenever an item was opened, and a failed read showed "not shared" with no explanation. Now `team-stuff-store.js` has `isShared(item)`, a one-record lookup through `findExisting`, and `shareItem`/`unshareItem` return the settled `shared` state. In `my-stuff.js`, `handleShareToggle` paints the button from the write result as soon as Airtable confirms, `renderShareToggle` uses `isShared`, and a failed lookup leaves the button usable with a "Could not check Team Stuff" note. `getSharedIds` stays exported but the popup no longer calls it. Verified with a Node stub test (fake `chrome.storage` and `api.airtable.com`, loading the real `team-stuff-store.js` and `my-stuff.js`): open detail = one filtered GET; share = GET + POST and the button turns on; unshare = GET + PATCH and it turns off on the first click; re-share PATCHes the same record; a failed write reports the error and repaints from Airtable; a failed lookup shows the note; sharing with no name makes no request and opens File sharing. Not yet re-run in Chrome against the real base.

### Still to verify before team use

1. Done 3 December 2026: the table (still named "Table 1") was a default Airtable table. Its primary field was renamed from Name to Title and the other eight fields were added through the Airtable UI, matching the mapping in section 2 (`Type` has the options `page` and `element`; both date fields include time). The default Notes, Assignee, Status, Attachments, and Attachment Summary columns and three empty rows were left in place.
2. Load unpacked in Chrome and run the connection and share tests against designated test records.
3. Insert into a Canvas sandbox page from Team Stuff.
4. Base name confirmed as "CEI Chrome Browser Extension" (3 December 2026). The popup instructions read it from `BASE_NAME` in `team-stuff-store.js`; the quick start and team guide spell it out by hand. Step 6 of the popup instructions is text only (the token form picture was removed on 3 December 2026); the suggested token name is `ccbe-airtable`.
5. Git remote: `origin` still points at `psu-cei/ccbe`; repoint before the first commit.
