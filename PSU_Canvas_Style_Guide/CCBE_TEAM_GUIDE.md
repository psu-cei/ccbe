# CEI Style Guide extension

**A Chrome extension for building Canvas pages faster.** Instead of rebuilding the same page patterns by hand, you pick a layout or element, set a color, preview it, and insert it straight into the Canvas editor. Everything it inserts uses PSU styling and follows our accessibility rules.

This guide covers installing it, setting it up, and what each section does. Setup takes about ten minutes.

**New in 1.4.0:** Team Stuff now lives in a private CEI Airtable base instead of a public GitHub folder, and you connect to it with an Airtable token instead of a GitHub token. Everything else works the same. If you are upgrading from 1.3, see [Upgrading from 1.3](#upgrading-from-13).

Questions, problems, or ideas: **Jaimen Gallo** · [Feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA)

---

## Contents

1. [Before you start](#before-you-start)
2. [Install the extension](#install-the-extension)
3. [What the six tabs do](#what-the-six-tabs-do)
4. [Set up My Stuff (optional)](#set-up-my-stuff-optional)
5. [Set up Team Stuff (optional)](#set-up-team-stuff-optional)
    - [Upgrading from 1.3](#upgrading-from-13)
6. [File sharing: the no-Airtable way to swap items](#file-sharing-the-no-airtable-way-to-swap-items)
7. [Good to know](#good-to-know)
8. [When something goes wrong](#when-something-goes-wrong)

---

## Before you start

- **Google Chrome.** The extension uses Chrome extension APIs and will not work in Safari or Firefox. Edge may work but is untested.
- **Canvas access**, obviously. You insert into a page you have permission to edit.
- **An Airtable account with access to the CEI Chrome Browser Extension base**, only if you want to use Team Stuff. Skip it otherwise; everything else works without one.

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

### My Stuff

Your own saved pages and elements. Paste in HTML you have built or reused, give it a title, and it is one click away forever after. Nobody else sees these unless you deliberately share them.

**To use it:** My Stuff → **+ Add Page or Element** → choose Page or Element, add a title and description, paste your HTML, Save. Click any saved item to insert, edit, copy its HTML, or remove it.

Use **Grid** for thumbnails or **List** for a denser view, and filter by Pages or Elements when the list gets long.

Two ways to get items to other people: share them to [Team Stuff](#set-up-team-stuff-optional), or hand over `.html` files with [File sharing](#file-sharing-the-no-airtable-way-to-swap-items).

Removing an item that you had shared also takes it out of Team Stuff, so you will not leave something behind for the rest of us after you have deleted your own copy.

### Team Stuff

The same idea, shared across the team. Anything a teammate shares shows up here with their name on it, ready to insert. **Team Stuff needs your Airtable token before it shows anything**, because Airtable has no anonymous access. Setting that up is a one-time, two-minute job.

**To use it:** click any card to see a preview, then **Insert** to drop it straight into Canvas, **Copy HTML**, or **Save to My Stuff** to keep your own copy. Saving a copy is worth it for anything you rely on, because a teammate can unshare their version at any time.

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

### Search

Describe what you are trying to build in plain language and it suggests matching layouts and elements. Useful when you know what you want but not what we called it.

---

## Set up My Stuff (optional)

My Stuff works immediately with no setup. Your items are saved in your own Chrome profile.

Connecting a folder is optional and does one extra thing: it also writes each item to your computer as a standalone `.html` file. That gives you a backup you can see, and it means your items survive if your Chrome profile is ever reset.

**To connect a folder:**

1. **My Stuff** → **Folder settings**
2. Click **Choose folder…** and pick any folder you like. A subfolder called `my-stuff` is created inside it.
3. When Chrome asks for permission, choose **Allow on every visit**.

   If you choose "Allow this time," Chrome will ask again every single session. Pick **Allow on every visit** and you will not be asked again.

> **If clicking "Choose folder…" does nothing, or the extension window vanishes:** that is expected. Chrome closes an extension popup whenever a system file dialog takes focus. Click the **Open folder settings in a tab** link on that same screen and do it there instead; the full page does not have this problem.

To disconnect later, use **Disconnect folder**. Files already written are left alone; nothing is deleted.

---

## Set up Team Stuff (optional)

**You need this both to browse and to share.** Airtable has no anonymous access, so Team Stuff stays empty until you add a token.

Setting it up takes about five minutes, once. You need an Airtable account that has been added to the **CEI Chrome Browser Extension** base; ask Jaimen if you have not been added.

**1. Create an Airtable token.**

1. Go to <https://airtable.com/create/tokens>, sign in, and click **Create new token**.
2. **Name:** `ccbe-airtable`
3. **Scopes:** add `data.records:read` and `data.records:write`, and nothing else.
4. **Access:** click **Add a base** and choose only the **CEI Chrome Browser Extension** base. Do not pick "All current and future bases."
5. Click **Create token**, then copy it right away. It starts with `pat`, and Airtable only shows it once.

**2. Connect it to the extension.**

1. Open the extension and click the **Team Stuff** tab.
2. Click **Connection settings**.
3. Paste the token into **Your Airtable token** and click **Save and test**.

You should see **Connected**. If you see an error instead, [When something goes wrong](#when-something-goes-wrong) lists what each message means.

**3. Set your name.** Go to **My Stuff → File sharing**, type your name under **Your name**, and click **Save**. This is the name teammates see on anything you share.

Your token is a password. It stays in your own Chrome profile and is only sent to Airtable. Do not paste it into chat or email. To remove it, use **Remove my token from this browser** on the Connection settings screen.

**[Team Stuff quick start →](TEAM_STUFF_QUICKSTART.md)** has the same steps with more detail and fixes for common problems.

Once you are connected, sharing works like this:

**My Stuff** → click an item → **Share with the team**. The button turns green, your item becomes a record in the CEI base with your name on it (the name you set under **File sharing**), and everyone else sees it in Team Stuff. Click it again to stop sharing; the item leaves Team Stuff and the record stays in Airtable with its Shared box unticked.

- Deleting an item from My Stuff also unshares it.
- **Editing a shared item does not push the change.** Sharing takes a snapshot, so toggle it off and on again to publish an update. A teammate's copy never changes under them mid-use.
- **One item is one record.** Renaming and re-sharing updates the same record rather than adding another.
- **Items over 100,000 characters of HTML cannot be shared.** That is Airtable's limit for a text cell; the extension tells you if a page is over it.

### Upgrading from 1.3

- **Install it the usual way:** download the new zip, replace your old extension folder with it, and click **Reload** on the extension's card in `chrome://extensions`. Do not click **Remove** first, because removing the extension deletes your My Stuff items.
- **My Stuff is kept.** Your saved pages, elements, folder connection and name carry over. Chrome may ask you to allow access to your My Stuff folder again.
- **Your GitHub token is no longer used.** You can delete it on GitHub. Set up an Airtable token using the steps above.
- **Items shared in 1.3 do not appear in the new Team Stuff.** They were stored in GitHub, not Airtable. To share one again, open it in My Stuff and click **Share with the team**.

---

## File sharing: the no-Airtable way to swap items

There are two ways to get your work to a teammate, and they are not alternatives so much as different tools.

| | **Team Stuff** | **File sharing** |
|---|---|---|
| How it travels | Through the team's Airtable base | As `.html` files you hand over |
| Setup needed | An Airtable token, once | None |
| Who sees it | Everyone on the team, automatically | Only the person you send the files to |
| Good for | Anything worth keeping around | One-offs, drafts, anyone without Airtable access |

**Use Team Stuff by default.** Use File sharing when the other person has no Airtable access yet, when you want to send something to one person rather than the whole team, or when the item should not sit in the shared team base.

File sharing lives behind the yellow **File sharing** button next to the "Add to My Stuff" heading.

### Set your name first

Open **My Stuff** → **+ Add Page or Element** → **File sharing**, type your name in **Your name**, and click **Save**.

Your name is written into every file you export, so whoever opens it can see who made it. It is stored only on your computer and is never taken from your email address. Do this once and forget about it.

### Send items to a teammate

1. **My Stuff** → **+ Add Page or Element** → **File sharing**
2. Click **Export to a folder…** and pick a folder, or make a new empty one
3. Every item you have saved is written there as a separate `.html` file

Now send that folder however you normally would: Teams, OneDrive, email, a zip. If you only want to send some of your items, delete the ones you do not want from the exported folder before sending. The export does not change anything in My Stuff.

### Receive items from a teammate

Two routes, depending on what they sent you.

**They sent you loose files:** **File sharing** → **Import files…** → select one or several `.html` files at once.

**They sent you a whole folder:** **File sharing** → **Import from another folder…** → pick the folder. This reads the folder once and does not connect it; your own My Stuff folder is left alone.

Either way the imported items appear in My Stuff labelled with the sender's name, so you can tell them from your own work.

### What happens to duplicates

If you import something you already have, the extension compares the two and keeps whichever was edited more recently. Your copy is never silently overwritten by an older one.

A file you made yourself and get back from someone else loses the "from" label, so re-importing your own work does not make it look like a teammate's.

> **If the extension window disappears when you click Export or Import:** Chrome closes extension popups whenever a file dialog opens. Click **open the full page** on that same screen and do it from there.

---

## Good to know

**The team base is shared, not public.** Only people CEI has added to the Airtable base can see Team Stuff, but every one of them can read, insert, and edit every shared record. **Do not share anything to Team Stuff that contains student names, grades, unpublished material, or anything else that should not sit in a shared team database.**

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

**The extension vanishes when I click "Choose folder…".**
Expected. Chrome closes extension popups when a file dialog opens. Use **Open folder settings in a tab**.

**"Airtable rejected the token."**
Expired, revoked, or mistyped. Generate a new one on Airtable's tokens page and reconnect.

**"The token works, but it cannot reach the CEI Chrome Browser Extension base."**
The base was not added under **Access** when the token was created, or you have not been added to the base yet. Make a new token, or ask Jaimen for access.

**"Connected, read only."**
The token has `data.records:read` but not `data.records:write`. Browsing works; sharing does not. Make a new token with both scopes.

**"The Airtable table is missing a field…"**
Someone renamed or removed a column in the base. Tell Jaimen; there is nothing to fix on your end.

**"Airtable rate limit reached."**
Rare. Wait 30 seconds and try again.

**"Showing a saved copy from…"**
Airtable could not be reached, so the panel shows what it fetched last time. Check your connection and click **Check again**.

**Team Stuff is empty.**
Click **Check again**. If it stays empty, use **Open the table in Airtable** from Connection settings and confirm records are actually there with the Shared box ticked.

**A preview box is blank.**
Some saved items are Canvas file embeds rather than page content. Those need you to be signed in to Canvas, and they may still not preview. They will insert and display correctly in Canvas regardless.

---

## Support and feedback

**Questions, bugs, or anything confusing:** contact **Jaimen Gallo**.

**Ideas for the next version:** [CEI Style Guide Extension Feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA). Tell us what is working, what is not, and what you want added. Specific examples help, and the small annoyances are worth reporting too.

---

*The extension does not auto-update. Jaimen will let you know when a new version is ready; the newest is always at the top of the [releases page](https://github.com/psu-cei/ccbe/releases).*
