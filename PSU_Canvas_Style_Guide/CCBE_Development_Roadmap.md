# CEI Chrome Browser Extension (CCBE)

**Project Status and Development Roadmap | Updated November 12, 2026**

Status labels follow the project instructions (§10). "Done" lists only items that are completed and verified. Items whose code exists but haven't been acceptance-tested are under "Implemented, Verification Pending."

> **Revision note (Nov 12, 2026):** corrected against the code at `~/Code/ccbe/PSU_Canvas_Style_Guide`. The show/hide button variant moved from Planned to Done; the icon-sizing summary was corrected to be per-collection; My Stuff was added, having been absent entirely. This copy lives in the repo so it is readable alongside the code.

## Done

### Project Planning and Development

- Established the CCBE project on April 29, 2026, to simplify repetitive Canvas development tasks.
- Collected Canvas examples for module pages, content blocks, assignments, discussions, interactive activities, and full-page layouts.
- Renamed the project from CCCBE to CCBE.
- Established the extension's core features and interface design.
- Documented the Elements and Layouts workflows, including Full Pages and Sections.
- Documented Asset Library organization, configuration options, and collection categories.
- Defined updates to the Shortcuts, Support, and Search interfaces.

### Scope Changes

- Removed the ChatGPT account connection.
- Removed the AI Studio connection and associated features.
- Removed AI Studio from the extension's active feature roadmap.

**Verified Nov 12, 2026.** The code check that was open under In Progress is now closed: `ai.js` is deleted, the AI tab and panels are gone, and there are zero references to `aistudio` or `api.openai` in any file. The panel slider went from seven panels to five. Two residuals were handled or remain:

- Handled — `popup.js` now runs a one-time `purgeRemovedAiStorage()` clearing `aiKeyOpenAI`, `aiModelOpenAI` and `aiStudioTabId` from each user's `chrome.storage.local`, guarded by a `ccbeAiStoragePurged` sentinel. Safe to delete once the whole team has opened the extension at least once after this release.
- Open — the `https://*.psu.edu/*` host permission is still in the manifest and still covers the dropped `aistudio.psu.edu`. No code fetches anything, so whether it is needed at all is unresolved.

Note: the Search tab's `ai*` element IDs (`aiLayoutNeed`, `aiRecommendLayoutButton`, `aiLayoutRecommendation`) are local keyword matching, not AI, and were kept deliberately. They will look like leftovers in future greps.

### Elements

- Added a button-style variant of the show/hide element. `#showHideStyleSelect` offers Link (default) and Button, with a separate Left / Center / Right alignment control. *(Previously listed under Planned; verified present in the code Nov 12, 2026.)*
- Added matching Link / Button and alignment controls to Asset Library buttons.
- Added border and border-radius to callout boxes; removed the callout icon field.

### Code Health

- Removed the Instructure icon collection in full: the `instructure-icon-previews.js` script tag, the `collection: 'instructure'` block in `icon-library.js`, and all nine `isInstructure` branches in `popup.js`. The popup's JavaScript payload dropped from 695 KB to 391 KB. The previews file and `scripts/generate-instructure-svgs.js` remain in the repo, unreferenced, if the collection is ever restored.
- Reviewed font declarations in inserted content. `layouts.js` contains no `font-family`, so inserted HTML inherits Canvas typography. The three `font-family` declarations remaining in `popup.js` are legitimate — two inject the Instructure icon font used by Canvas callout icons, one styles the in-popup preview iframe. Neither affects inserted content.

## Implemented, Verification Pending

These exist in the code but haven't been acceptance-tested in Canvas.

- Fixed the icon injection error (July 28).
- Updated the 62/38 column layout and image-right layout (July 28).
- v2 rollout targeted for July 17; actual release completion not confirmed.
- Removed the last `<h1>` from inserted templates — `layouts.js`, Course Introduction. H2 is now the highest heading level across all layouts and elements. Needs a visual check in Canvas to confirm the hero heading still reads correctly at `font-size: 2em`.
- My Stuff team sharing (see below). Built and unit-tested Nov 12, 2026; not yet exercised by two people on different machines.
- Header redesign (Nov 12, 2026): flat `#14254a` bar at 80px, Shortcuts and Support as nav links rather than pills, 6px sky-to-gold gradient rule beneath. Shield icon removed.
- Grid / List view toggle on Layouts, Elements and My Stuff.
- Removal of the per-panel status and instruction bar.

## In Progress

### Next Release Development

- Review feedback submitted through the November 10 form.
- Incorporate approved improvements and revisions from the latest CEI team meeting.
- Review the current extension code and confirm which historical requests have been implemented.
- Verify the items under "Implemented, Verification Pending" and identify outstanding issues.
- Confirm the current release version and distribution process. **The manifest is still at 1.2.0 and was not bumped after AI removal, My Stuff team sharing, or the header redesign. No version-bump convention is recorded anywhere in the project.**

### Bug Fixes and Accessibility

- Fix three- and four-column elements to support headings and paragraph formatting.
- Resolve Module Introduction indentation and H2 underline conflicts.
- Resolve inconsistent typography between CCBE-generated and manually created Canvas content.
- Update Module Introduction placeholder text:
  - Learning Objectives: "After completion of this module, students will be able to..."
  - To Do: "Graded items that you will complete in this module include:"

These are active priorities for the next release. Individual implementation status still needs confirmation.

### Known Dead Code

- `icon-library.js` still carries 63 `basic` and 14 `custom` entries that no collection in the UI can reach. `getCeiSvgIconEntry()` falls back to `icons[0]` across *all* collections, so a lookup miss can return one of them.
- `web_accessible_resources` exposes the icon PNGs to Canvas origins, which contradicts the reason inserts use GitHub raw URLs. Possibly vestigial.

## My Stuff

A fifth panel (slider index 4, first tab) where each person saves their own reusable pages and elements. Items live in `chrome.storage.local` and, optionally, as self-describing `.html` files in a folder the user connects.

### Done

- Save, edit, search and insert personal pages and elements.
- Optional folder connection via the File System Access API, with the directory handle persisted in IndexedDB. A `my-stuff` subfolder is created inside the chosen folder.
- Each item is stored as a standalone `.html` file carrying `ccbe-*` meta tags and `<!-- ccbe:my-stuff:start/end -->` markers, so a file is readable on its own and round-trips cleanly.

### Implemented, Verification Pending

- **Team sharing** (Nov 12, 2026). Export your saved items to a folder as `.html` files, or import files a teammate sent you — individually or as a batch. Conflicts take the newer copy. Each export is stamped with a display name the user types and stores locally; the name is never derived from an email address. Thirteen automated checks pass: round-trip parse, newer-replaces, older-skipped, identical-no-op, mixed batch import, filename-collision safety, non-HTML ignored, own-name author stripping.
- Controls live in their own Team Sharing panel, reachable from a button beside the "Add to My Stuff" heading.

### Planned

- A centralized library all instructional designers can publish to and import from. The current `.html`-file format is deliberately a stepping stone toward this — the files are already self-describing and merge-safe, so a shared source could be swapped in behind the same import path.

## Planned

### Feature Improvements

- Improve the table builder beyond Canvas's built-in capabilities.
- Add configurable iframe width, height, and scrolling options.
- Review and refine Asset Library search, collection filters, ribbons, and previews.
- Improve icon sizing and color selection options. **Current behavior differs per collection — there is no single rule:**

  | Collection | Variant folders | Insert size |
  |---|---|---|
  | General | `Dark/` locally; `Light/` on GitHub only | 32×32 |
  | Icon Banners | `Color/` only | 60px tall, auto width, 15px bottom margin |
  | Fill Icons | six category folders, no variant folders | 60px tall, auto width |

  Folder names are title case with spaces ("Fill Icons"); the matching select value is lowercase hyphenated ("fill-icons"). Any new collection must also be added to the explicit collection-name checks in `renderAssetIconGrid()` and `buildSelectedAssetHtml()`, or it renders nothing.

- Refine button background, border, and text color controls.
- Review Full Pages and Sections selection and configuration workflows.
- Review additional requirements from the August 26 Style Guide Decisions spreadsheet.

### Future Development

- Explore component usage statistics, such as how often individual elements are inserted.
- Investigate reading and editing existing Canvas content directly within CCBE.
- Explore a visual page builder that allows staff to construct an entire Canvas page before inserting it.
- Continue expanding reusable elements, layouts, and design assets based on CEI team needs.

### Release Preparation

- Complete functional and accessibility testing.
- Verify compatibility with the Canvas Rich Content Editor.
- Update the setup guide and supporting documentation.
- Prepare release notes.
- Package and distribute the next approved version to CEI staff.

## Removed from Scope

The following features are no longer part of the CCBE development roadmap:

- ChatGPT account connection and authentication.
- AI Studio integration and API connectivity.
- AI Studio-specific extension features.
- AI Studio Mode and related context-switching functionality.
- Optional user authentication through ChatGPT or Claude accounts.

These should not be reintroduced unless the CEI team explicitly approves them.

## Constraints

Written down here because they govern nearly every change and were previously undocumented:

- Canvas's Rich Content Editor strips `<style>` and `<script>`, so all inserted HTML must use inline styles.
- Inserted HTML carries no `font-family`, so Canvas typography is inherited.
- H2 is the highest heading level in inserted templates.
- Chrome hard-caps action popups at 800×600px, and a popup closes when a native file dialog takes focus.
- `popup.css` loads before `my-stuff.css`, so equal-specificity rules in `my-stuff.css` win.
- Icon previews in the grid use local paths. Remote previews once made the popup take about 8 seconds to open. Inserts use GitHub raw URLs because Canvas pages cannot load extension-local files.

## Team Collaboration

- Gathered initial team feedback during the June–July development cycle.
- Shared the [CCBE Team Feedback Form](https://forms.gle/L6wRWmyK6LMuoZdLA) on November 10, 2026.
