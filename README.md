# CCBE — CEI Style Guide extension

A Chrome extension for building Canvas pages faster. Instead of rebuilding the same page patterns by hand, you pick a layout or element, set a color, preview it, and insert it into the Canvas editor. Everything it inserts uses PSU styling and follows our accessibility rules.

Built and used by the Center for Educational Innovation at Penn State Behrend.

## Install

Download the latest `cei-style-guide-vX.Y.Z.zip` from [Releases](https://github.com/psu-cei/ccbe/releases), unzip it somewhere permanent, then in Chrome go to `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the unzipped folder.

Do not download the repository ZIP. It is about four times larger and you would have to find the right subfolder inside it.

**Upgrading?** Replace your old folder with the new one and click **Reload** on the extension's card. Do not remove the extension first, because removing it deletes the My Stuff items saved on this computer. In 1.4.1, My Stuff then offers to move those items to Airtable.

**[Full setup and usage guide →](PSU_Canvas_Style_Guide/CCBE_TEAM_GUIDE.md)** — covers installation in detail, getting an Airtable token for My Stuff and Team Stuff, moving My Stuff items to Airtable, what every panel does, and troubleshooting.

## What is in it

Six panels:

| Panel | What it does |
|---|---|
| **My Stuff** | Your own saved pages and elements, kept in the CEI Airtable base |
| **Team Stuff** | Everything teammates have shared through the CEI Airtable base, ready to insert |
| **Layouts** | 12 structures: 3 full pages, 9 section patterns |
| **Elements** | 10 components, including an accessible table builder |
| **Assets** | 955 icons across 3 collections, plus a button builder |
| **Search** | Describe what you want and get matching layouts back |

## Connect My Stuff and Team Stuff to Airtable

**New in 1.4.1:** My Stuff and Team Stuff are saved in a CEI Airtable base. To show and save them, this extension needs your name and your own Airtable token. You set both once, and they work for both. Layouts, Elements, Assets and Search work without them.

Before you start, ask Jaimen to add your Airtable account to the **CEI Chrome Browser Extension** base.

**Get your token**

1. Go to <https://airtable.com/create/tokens> and sign in with your Penn State account.
2. Click **Create new token**.
3. **Name:** type `ccbe-airtable`.
4. **Access:** click **Add a base** and choose only **CEI Chrome Browser Extension**. Do not choose "Add all resources".
5. **Scopes:** add `data.records:read` and `data.records:write`, and nothing else.
6. Click **Create token** and copy it right away. It starts with `pat`, and Airtable shows it only once.

**Add your name and token to the extension**

7. Click the extension's icon in the Chrome toolbar, then click **Connect** at the top right, next to **Support**. The **Airtable connection** screen opens.
8. Type **Your name**. Teammates see it on anything you share.
9. Paste the token into **Your Airtable token**.
10. Click **Save and test**. Both fields are required.

You are set when you see **Connected as** your name, and the **Connect** button becomes a green circle with the first letter of your name. Click it any time to come back to the **Airtable connection** screen, change your name, replace your token, or click **Open my records in Airtable**.

The same steps are in the extension: on the **Airtable connection** screen, click **Step-by-step instructions for getting your token**. They open in their own window, so you can keep them beside Airtable.

**Upgrading from 1.4.0?** After you connect, My Stuff shows any items saved only on this computer, with a **Move them to Airtable** button. The copy on this computer is kept as a backup.

To add an item, click **+ Add Page or Element** in My Stuff; the editor opens in Chrome's side panel beside your Canvas page. To share an item, open it in **My Stuff** and click **Share with the team**. Click it again to stop sharing.

The [Team Stuff quick start](PSU_Canvas_Style_Guide/TEAM_STUFF_QUICKSTART.md) has the same steps with more detail and fixes for common errors.

**Keep your token private.** It is stored only in your own Chrome profile (`chrome.storage.local`) and is sent only to `api.airtable.com`. If it leaks, delete it on the tokens page and make a new one.

**Do not save pages containing student names, grades, unpublished course material,** or anything else that should not sit in a shared team database. Everyone with access to the base can open and edit every record, including My Stuff items that are not shared. The extension shows each person only their own My Stuff, but that is a filter, not a lock.

## Repository layout

```
PSU_Canvas_Style_Guide/   the extension itself — this is what you install
assets/icons/             the full icon library, every colour variant
assets/shared/            Team Stuff items from 1.3 and earlier, when Team Stuff used GitHub (no longer read)
```

Inserted icons point at `raw.githubusercontent.com` rather than at files inside the extension, because a Canvas page has to render for students who do not have the extension installed. That is why this repository is public and needs to stay that way.

The extension packages its own copy of the icon files it previews in the popup, so those appear in both places on purpose.

## For maintainers

Regenerate the icon libraries after adding or changing PNGs, rather than editing the generated `*-icon-library.js` files by hand:

```
cd PSU_Canvas_Style_Guide
node scripts/generate-icon-libraries.js
```

It reports any icon missing a colour variant and any two filenames that collide into the same key. Push changed PNGs to this repository as well as packaging them, since inserted HTML loads them from here.

All Airtable calls live in `PSU_Canvas_Style_Guide/team-stuff-store.js`, which My Stuff (`my-stuff-store.js`) also uses. The base and table IDs and the field names the extension expects are at the top of that file. Expected fields: `Title` (primary), `Content ID`, `Type` (single select: `page`, `element`), `Description`, `HTML`, `Shared By`, `Shared` (checkbox), `Item Created`, `Item Updated`, `Owner ID` (single line text, the Airtable user ID of the item's owner), `Removed` (checkbox), `Created by` (Airtable's created-by field; the extension does not read it). See `CCBE_AIRTABLE_PLAN.md` for how the move from GitHub to Airtable was made.

Since 1.4.1 one record is one item. My Stuff lists records whose `Owner ID` matches the connected token and whose `Removed` is unticked; Team Stuff lists records with `Shared` ticked and `Removed` unticked. Removing an item ticks `Removed`; the extension never deletes records. Items saved locally before 1.4.1 stay in `chrome.storage.local` (`ccbeMyStuffItems`) as a backup; `ccbeMyStuffMoved` records which have moved to Airtable.

The **Open my records in Airtable** button opens the base's interface page **CCBE My Stuff > My records** (`myRecordsUrl` in `team-stuff-store.js`). Airtable filters that page to `Created by` is the current user and `Removed` unticked, so each person sees the records their own token created. If the page is rebuilt, update the page ID in `myRecordsUrl`.

Add and Edit run in `editor.html`, opened in Chrome's side panel (`sidePanel` permission, Chrome 116 or later; older Chrome gets a tab). Its **Insert** button uses `canvas-insert.js`, the same insert code the popup uses, on the active tab in that window (allowed by the Canvas host permissions). Import, export and move-to-Airtable run in the popup's My Stuff tools view (`my-stuff-tools.js`). Team Stuff has its own tools view (`team-stuff-tools.js`): import saves each file as the user's own record and shares it (`importFromFiles(files, { share: true })`, then `shareMine`), and export writes every shared item. `my-stuff-tools.html` (`?scope=team` for Team Stuff) is the same controls in their own popup window, a fallback for when a file or folder picker closes the popup. `token-help.html` holds the token steps and opens in its own popup window. The header **Connect** button (`#airtableConnectButton`, wired in `team-stuff.js`) opens the shared connection screen from any panel and becomes a green circle showing the name's first letter once a token and a name are saved (full name in its accessible name and tooltip).

Keep the `key` in `manifest.json`. It fixes the extension's ID, so an update installed over the old folder keeps everyone's My Stuff.

## Support

Contact **Jaimen Gallo**, or use the [feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA).
