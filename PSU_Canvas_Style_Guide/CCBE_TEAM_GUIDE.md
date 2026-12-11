# CEI Style Guide extension

**A Chrome extension for building Canvas pages faster.** Instead of rebuilding the same page patterns by hand, you pick a layout or element, set a color, preview it, and insert it straight into the Canvas editor. Everything it inserts uses PSU styling and follows our accessibility rules.

This guide covers installing it, setting it up, and what each section does.

**New in 1.4.1:** My Stuff and Team Stuff are saved in a CEI Airtable base. To show and save them, this extension needs your name and your own Airtable token. You set both once, and they work for both. See [Connect My Stuff and Team Stuff to Airtable](#connect-my-stuff-and-team-stuff-to-airtable). Your items are backed up and show on every computer where you connect. The My Stuff folder is gone. **Add** and **Edit** open in Chrome's side panel, next to your Canvas page, with room for long HTML. The token instructions open in their own window. If you are upgrading, see [Upgrading to 1.4.1](#upgrading-to-141).

Questions, problems, or ideas: **Jaimen Gallo** · [Feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA)

---

## Contents

1. [Before you start](#before-you-start)
2. [Install the extension](#install-the-extension)
3. [What the six tabs do](#what-the-six-tabs-do)
4. [Connect My Stuff and Team Stuff to Airtable](#connect-my-stuff-and-team-stuff-to-airtable)
    - [Upgrading to 1.4.1](#upgrading-to-141)
5. [Sharing with the team](#sharing-with-the-team)
6. [Import and export .html files](#import-and-export-html-files)
7. [Good to know](#good-to-know)
8. [When something goes wrong](#when-something-goes-wrong)

---

## Before you start

- **Google Chrome.** The extension uses Chrome extension APIs and will not work in Safari or Firefox. Edge may work but is untested.
- **Canvas access**, obviously. You insert into a page you have permission to edit.
- **An Airtable account with access to the CEI Chrome Browser Extension base**, if you want to use My Stuff or Team Stuff. Layouts, Elements, Assets and Search work without one.

---

## Install the extension

The extension is not in the Chrome Web Store. You load it from a folder on your own machine, which means it will not auto-update. When Jaimen posts a new release, download it, replace your folder, and click **Reload** on the extension's card in `chrome://extensions`.

**1. Download it.**

Go to <https://github.com/psu-cei/ccbe/releases> and download the `.zip` attached to the newest release. Unzip it somewhere permanent, like your Documents folder.

Do not put it somewhere temporary. Chrome loads the extension from this folder every time it starts, so if you delete or move the folder the extension breaks.

> **Use the release zip, not the green Code button.** The repository ZIP is roughly four times the size and buries the extension inside a subfolder along with the full icon library, which you do not need a copy of.

**2. Load it into Chrome.**

1. Open a new tab and go to `chrome://extensions`
2. Turn on **Developer mode**, top right
3. Click **Load unpacked**, top left
4. Select the unzipped **`PSU_Canvas_Style_Guide`** folder

   Pick the folder that contains `manifest.json`. If Chrome says "Manifest file is missing or unreadable," you selected the wrong level.

**3. Pin it.**

Click the puzzle-piece icon in the Chrome toolbar, find CEI Style Guide, and click the pin. You will use it constantly.

**4. Try it.**

Open any Canvas page, click **Edit**, then click the extension icon. Go to **Layouts**, pick one, and click Insert. If it appears in the editor, you are set up.

> **Working on Windows with OneDrive?** Keep the extension folder out of a synced OneDrive location, or right-click it and choose **Always keep on this device**. OneDrive's Files On-Demand can make the folder look empty to Chrome, which produces the same "Manifest file is missing" error.

---

## What the six tabs do

The extension always opens on **My Stuff**. Click another tab to switch.

### My Stuff

Your own saved pages and elements. Paste in HTML you have built or reused, give it a title, and it is one click away after that. Items are saved in the CEI Airtable base under your Airtable account, so they are backed up and show on every computer where you connect your token. The extension shows you only your own items, and nothing appears in Team Stuff unless you share it.

My Stuff needs your Airtable token. See [Connect My Stuff and Team Stuff to Airtable](#connect-my-stuff-and-team-stuff-to-airtable).

**To add an item:** My Stuff → **+ Add Page or Element**. The editor opens in Chrome's side panel, beside your Canvas page. Choose Page or Element, add a title and description, paste your HTML, check the preview, and click **Save**. After it saves, click **Insert** to put it straight into the page you are editing, without going back to the popup. If you change it, click **Save changes** first. You can widen the side panel by dragging its edge.

**To use an item:** click it in My Stuff to see a preview, then **Insert** it into the Canvas editor, **Edit** it (opens the side panel again), **Copy HTML**, or **Remove** it.

Use **Grid** for thumbnails or **List** for a denser view, and filter by Pages or Elements when the list gets long.

**Import and export** (the button at the top of My Stuff) opens a screen inside the extension where you import `.html` files and export your items as files.

Removing an item also takes it out of Team Stuff if you had shared it. Removed items are not deleted from Airtable; Jaimen can restore one if you remove it by mistake.

### Team Stuff

The same idea, shared across the team. Anything a teammate shares shows up here with their name on it, ready to insert. **Team Stuff needs your Airtable token before it shows anything**, because Airtable has no anonymous access. You only set that up once.

**To use it:** click any card to see a preview, then **Insert** to drop it straight into Canvas, **Copy HTML**, or **Save to My Stuff** to keep your own copy. Saving a copy is worth it for anything you rely on, because a teammate can unshare or change their version at any time. Your own shared items are already in your My Stuff, so they have no Save button. If you shared an item before version 1.4.1 and it is missing from My Stuff, open it in Team Stuff and click **Add to My Stuff**. That moves the same item back into your My Stuff without making a copy, and it stays shared.

Filter by **Shared by** to see one person's work, search across titles and descriptions, and switch between Grid and List like everywhere else. The bar at the top tells you how many items are shared and by how many people.

### Layouts

Twelve ready-made structures, in two groups.

- **Full Pages** (3): Course Introduction, Module Introduction, Meet the Instructor. These build a whole page.
- **Sections** (9): two-column splits at 50/50, 62/38 and 38/62; three, four and five column grids; and three image layouts.

**To use it:** pick a card, then set your options on the next screen. Every layout has a **Card borders** toggle and a color picker. Course Introduction and Meet the Instructor also give you fields to fill in (course name, instructor details, office hours) so you are not hunting through the HTML for placeholder text. Watch the live preview, then **Insert**.

### Elements

Ten individual components to drop into a page you are already working on: Callout Box, Concept Checker, Accordion, FAQ Show/Hide, Q and A Show/Hide, Knowledge Check, Podcast Transcript, Video Transcript, Show/Hide, and Table.

**Worth knowing:** Accordion, FAQ, Q and A, and Knowledge Check let you set how many items you want (1 to 10) and fill each one in separately. The Table builder handles caption, 2 to 8 columns, 1 to 15 rows, and which cells are headers, so you get an accessible table rather than a grid of plain cells.

### Assets

Icons and buttons.

- **Icons:** 955 across three collections, filterable by category and searchable by name.

  | Collection | Icons | Categories | Styles |
  |---|---|---|---|
  | General | 387 | 9 | Dark, Light |
  | Fill Icons | 532 | 9 | Color, Dark, Light |
  | Icon Banners | 36 | 1 | Color, Dark, Light |

  A handful of Fill Icons were never drawn in every style. Pick a style one of them doesn't have and you get the Color version instead, with a note saying so, rather than a broken image on your page.
- **Buttons:** set size, alignment, text and color. There is no URL field on purpose; add the link in Canvas after inserting, the same way you would any other link.
- **Recently used:** the icons you inserted last appear at the top. Click one to select it again, with the same collection and style, then click **Insert Asset**.

### Search

Describe what you are trying to build in plain language and it suggests matching layouts and elements. Useful when you know what you want but not what we called it.

---

## Connect My Stuff and Team Stuff to Airtable

My Stuff and Team Stuff are saved in a CEI Airtable base. To show and save them, this extension needs your name and your own Airtable token. You set both once, and they work for both. Airtable has no anonymous access, so both panels stay empty until you connect. Layouts, Elements, Assets and Search work without it.

You set this up once on each computer. You need an Airtable account that has been added to the **CEI Chrome Browser Extension** base; ask Jaimen if you have not been added.

**1. Open the Airtable connection screen.** Click the extension's icon in the Chrome toolbar, then click **Connect** at the top right, next to **Support**. The **Airtable connection** screen opens. Click **Step-by-step instructions for getting your token** if you want the steps beside you; they open in their own window.

**2. Create an Airtable token.**

1. Go to <https://airtable.com/create/tokens> and sign in with your Penn State account.
2. Click **Create new token**.
3. **Name:** type `ccbe-airtable`.
4. **Access:** click **Add a base** and choose only the **CEI Chrome Browser Extension** base. Do not choose "Add all resources". If the base is not in the list, you have not been added to it yet; ask Jaimen.
5. **Scopes:** add `data.records:read` and `data.records:write`, and nothing else.
6. Check the form: the name, one base under Access, and the two scopes. A token cannot be changed after it is created.
7. Click **Create token**, then copy it right away. It starts with `pat`, and Airtable shows it only once. If you lose it, make a new one.

**3. Add your name and token.** Back on the **Airtable connection** screen:

1. Type your name under **Your name**. Teammates see it on anything you share. It is stored only on this computer.
2. Paste the token into **Your Airtable token**.
3. Click **Save and test**. Both fields are required.

You are set when you see **Connected as** your name, and the **Connect** button at the top becomes a green circle with the first letter of your name. Click it any time to come back to this screen. If you see an error instead, [When something goes wrong](#when-something-goes-wrong) lists what each message means.

**To change your name later,** edit it on the same screen and click **Save**; your token stays as it is. **To replace your token,** paste the new one and click **Save**.

Your token is a password. It stays in your own Chrome profile and is only sent to Airtable. Do not paste it into chat or email. To remove it, use **Remove my token from this browser** on the **Airtable connection** screen.

To see your own items in Airtable, click **Open my records in Airtable** on the **Airtable connection** screen. It opens a page that lists only the records you created.

**[Team Stuff quick start →](TEAM_STUFF_QUICKSTART.md)** has the same steps with more detail and fixes for common problems.

### Upgrading to 1.4.1

- **Install it the usual way:** download the new zip, replace your old extension folder with it, and click **Reload** on the extension's card in `chrome://extensions`. Do not click **Remove** first, because removing the extension deletes the items saved on this computer.
- **Move your items to Airtable.** After you connect your token, My Stuff shows how many items are saved only on this computer, with a **Move them to Airtable** button. Items you had already shared to Team Stuff stay shared. If an item cannot move (for example, it is over Airtable's size limit), it stays on this computer and the extension tells you which one.
- **Nothing is deleted.** The copy on this computer is kept as a backup, and **Import and export** can export it as `.html` files. Files in your old my-stuff folder are left alone; use **Import .html files** to bring them in from another computer.
- **Use more than one computer?** Connect your token and move items on each one. An item that is already in Airtable is not added twice.
- **Upgrading from 1.3?** Your GitHub token is no longer used; you can delete it on GitHub. Items shared in 1.3 were stored in GitHub, so they do not appear in Team Stuff. Share them again from My Stuff.

---

## Sharing with the team

**My Stuff** → click an item → **Share with the team**. The button turns green, your item is listed in Team Stuff with your name on it (the name you set under **Connect**), and everyone else can insert it. Click it again to stop sharing; the item leaves Team Stuff and stays in your My Stuff.

- **Edits reach the team right away.** A shared item is the same record as your My Stuff item, so when you save a change, teammates see the new version. If you want a teammate's version to stay put, use **Save to My Stuff** in Team Stuff to keep your own copy.
- **Removing an item from My Stuff also unshares it.**
- **Items over 100,000 characters of HTML cannot be saved.** That is Airtable's limit for a text cell; the extension tells you if a page is over it.

---

## Import and export .html files

Open **My Stuff** → **Import and export**. It opens inside the extension; click **← Back to My Stuff** when you are done. If the extension closes while you are choosing files or a folder, open it again, go back to **Import and export**, and click **open Import and export in its own window**. That window stays open while you choose files.

**Import .html files** adds `.html` files to your My Stuff: files from an old my-stuff folder, or files a teammate sent you. If you already have an item, the extension keeps whichever copy was edited more recently. Items from a teammate show their name, so you can tell them from your own work.

**Export My Stuff to a folder** writes each of your items as a separate `.html` file into a folder you choose. Use it for a backup, or to send items to one person instead of the whole team.

**Team Stuff has its own Import and export**, in the same spot at the top of the panel:

- **Import and share .html files** saves each file in your My Stuff and shares it with the team under your name, in one step. If a file matches an item you already have, the more recently edited copy wins. A file that matches a teammate's item never changes theirs; it is added as a new item of yours.
- **Export Team Stuff to a folder** writes every shared item as an `.html` file, with each teammate's name kept in the file.

---

## Good to know

**The team base is shared, not public.** Only people CEI has added to the Airtable base can see it, but every one of them can open every record in Airtable, including My Stuff items that are not shared. The extension shows you only your own My Stuff, but that is a filter, not a lock. **Do not save anything in My Stuff or Team Stuff that contains student names, grades, unpublished material, or anything else that should not sit in a shared team database.**

**Your token is a password.** It is stored only in your own Chrome profile and is not encrypted on disk. Do not paste it into chat, email, or a document. If you think it has leaked, delete it at <https://airtable.com/create/tokens> and make a new one.

**Icons still load from GitHub.** The icons the extension inserts into Canvas pages are served from the public `psu-cei/ccbe` repository, so they load for students who do not have the extension. That has nothing to do with Team Stuff and needs no token.

**Everything inserted uses inline styles.** Canvas strips `<style>` blocks out of pages, so every layout and element carries its styling inline. That is why the HTML looks dense if you open it.

**H2 is the highest heading level.** Nothing the extension inserts uses an H1, because the Canvas page title is already the H1. Keeping one H1 per page is a basic accessibility requirement.

**Fonts are inherited.** Inserted content has no font-family of its own, so it picks up whatever Canvas is using. That is deliberate; it means our content never looks pasted in.

---

## When something goes wrong

**"Manifest file is missing or unreadable."**
You selected the wrong folder. Pick the one containing `manifest.json`. On Windows with OneDrive, see the note at the end of the install section.

**Insert does nothing.**
You need a Canvas page open **in edit mode** in the active tab. The extension inserts into the Canvas editor; if the editor is not open there is nowhere to put the content.

**The extension popup closes when I click Add or Edit.**
Expected. The editor opens in Chrome's side panel, next to your page. If your Chrome is too old to have a side panel, the editor opens in a new tab instead.

**My Stuff says items are "saved only on this computer".**
They are from before 1.4.1. Click **Move them to Airtable**. If some do not move, **Import and export** lists which ones and why; they are still safe on this computer.

**"Airtable rejected the token."**
Expired, revoked, or mistyped. Generate a new one on Airtable's tokens page and reconnect.

**"The token works, but it cannot reach the CEI Chrome Browser Extension base."**
The base was not added under **Access** when the token was created, or you have not been added to the base yet. Make a new token, or ask Jaimen for access.

**"Connected, read only."**
The token has `data.records:read` but not `data.records:write`. Browsing works; saving and sharing do not. Make a new token with both scopes.

**"The Airtable table is missing a field…"**
Someone renamed or removed a column in the base. Tell Jaimen; there is nothing to fix on your end.

**"Airtable rate limit reached."**
Rare. Try again later.

**"Showing a saved copy from…"**
Airtable could not be reached, so the panel shows what it fetched last time. You can insert and copy, but not save or change items. Check your connection and open the panel again.

**Team Stuff is empty.**
Click **Check again**. If it stays empty, use **Open my records in Airtable** on the **Airtable connection** screen (click **Connect**, top right) and confirm your shared items are there with the Shared box ticked. That page shows only the records you created.

**A preview box is blank.**
Some saved items are Canvas file embeds rather than page content. Those need you to be signed in to Canvas, and they may still not preview. They will insert and display correctly in Canvas regardless.

---

## Support and feedback

**Questions, bugs, or anything confusing:** contact **Jaimen Gallo**.

**Ideas for the next version:** [CEI Style Guide Extension Feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA). Tell us what is working, what is not, and what you want added. Specific examples help, and the small annoyances are worth reporting too.

---

*The extension does not auto-update. Jaimen will let you know when a new version is ready; the newest is always at the top of the [releases page](https://github.com/psu-cei/ccbe/releases).*
