# Team Stuff quick start

**For CEI instructional designers.** Gets you from installed to saving your own items in My Stuff and sharing them with the team. You only do this once on each computer.

**Before you start** you need an Airtable account and access to the CEI Chrome Browser Extension base. If you are not sure whether you have access, sign in at <https://airtable.com> and look for the base on your home screen. Send Jaimen your Airtable email address if you need adding.

---

## What you are setting up, and why it takes a token

My Stuff is your own library of saved pages and elements. Team Stuff is the shared one: when a teammate turns on sharing for one of their items, it appears in your Team Stuff panel ready to insert. Since version 1.4.1 both live in the same CEI Airtable base, so your My Stuff is backed up and follows you to any computer where you connect your token.

**Both panels need a token.** Airtable has no anonymous access, so the extension needs a personal access token to read the base as well as to write to it. One token covers My Stuff and Team Stuff. You create it once, paste it into the extension, and forget about it.

---

## Step 1: Install the extension

1. Go to <https://github.com/psu-cei/ccbe/releases> and download the `.zip` attached to the newest release.
2. Unzip it somewhere permanent, like your Documents folder. **Not Downloads, and not the Desktop if you tidy it.** Chrome reads the extension from this folder every time it starts, so if the folder moves or gets deleted, the extension silently disappears.
3. In Chrome, open a new tab and go to `chrome://extensions`
4. Turn on **Developer mode** (top right)
5. Click **Load unpacked** (top left) and select the unzipped **`PSU_Canvas_Style_Guide`** folder

   Pick the folder that contains `manifest.json`. If Chrome says "Manifest file is missing or unreadable," you picked the wrong level.
6. Click the puzzle-piece icon in the Chrome toolbar and pin **PSU Canvas Style Guide** so it stays visible.

**Check it worked:** open any Canvas page, click Edit, then click the extension icon. Go to **Layouts**, pick one, and click Insert. If it lands in the editor, you are good.

> **Upgrading?** Replace your old extension folder with the new one and click **Reload** on its card in `chrome://extensions`. Do not click **Remove**, because that deletes the My Stuff items saved on this computer. After Step 3, My Stuff offers to move those items to Airtable. If you are coming from 1.3, your GitHub token is no longer used.

> **Windows and OneDrive:** keep the folder outside OneDrive, or right-click it and choose **Always keep on this device**. OneDrive's Files On-Demand can make the folder look empty to Chrome, which produces that same "Manifest file is missing" error.

---

## Step 2: Create your Airtable token

A token is a long password that lets the extension act as you on this one base. Airtable shows it to you once.

The extension has these steps too: click **Connect** at the top right of the extension, then **Step-by-step instructions for getting your token**. They open in their own window, so you can keep them beside Airtable.

1. Go to <https://airtable.com/create/tokens> and sign in. Click **Create new token**.

2. **Name:** `ccbe-airtable`

3. **Scopes:** click **Add a scope** and add these two, nothing else:
   - `data.records:read`
   - `data.records:write`

4. **Access:** click **Add a base** and choose **only** the CEI Chrome Browser Extension base.

   Do not choose "All current and future bases in all workspaces." The extension only ever talks to the one base, and a wider token is a wider risk if it leaks.

5. Click **Create token**.

6. **Copy the token now.** It starts with `pat` and Airtable will never show it to you again. If you lose it, delete it on the tokens page and make a new one.

> **If the CEI base is not in the list**, you have not been added to it yet. Message Jaimen with the email address on your Airtable account.

---

## Step 3: Connect it to the extension

1. Open the extension
2. Click **Connect** at the top right, next to **Support** (My Stuff and Team Stuff also show a **Connect** button while you are not set up). The **Airtable connection** screen opens.
3. Type your name under **Your name**. Teammates see it on anything you share.
4. Paste your token into **Your Airtable token**
5. Click **Save and test**

Your name and token are one step, and both are required. You should see **Connected as** your name, and the **Connect** button at the top becomes a green circle with the first letter of your name. The extension checks that the token works and that it can reach the CEI base, so a problem shows up now rather than the first time you save something.

**Upgrading?** If My Stuff says some items are saved only on this computer, click **Move them to Airtable**. Items you already shared stay shared, and the copy on this computer is kept as a backup.

The same screen has **Remove my token from this browser** if you ever want it gone.

---

## Step 4: Share something

1. In **My Stuff**, click any saved item. (To add one, click **+ Add Page or Element**; the editor opens in Chrome's side panel next to your page. After you save, **Insert** in the side panel puts it into the page you are editing.)
2. At the bottom, click **Share with the team**

The button turns green and reads **Shared with the team**. Your item now shows in everyone's Team Stuff panel with your name on it.

Click the button again to stop sharing. It disappears from everyone's Team Stuff and stays in your My Stuff.

A few things worth knowing:

- **Deleting an item from My Stuff also unshares it.** You do not have to remember both.
- **Edits reach the team right away.** A shared item and your My Stuff item are the same record, so saving a change updates what teammates see. To keep a teammate's item in a version that will not change, use **Save to My Stuff** on it in Team Stuff. An item you shared before 1.4.1 that is missing from My Stuff shows **Add to My Stuff** instead, which moves that same item into your My Stuff without a copy.
- **Nothing is shared unless you turn it on.** The extension shows My Stuff only to you.
- **To share several files at once**, open **Team Stuff** → **Import and export** → **Import and share .html files**. Each file is saved in your My Stuff and shared under your name. **Export Team Stuff to a folder** saves a copy of everything the team has shared.
- **There is a size limit** of 100,000 characters of HTML per item. The extension tells you if a page is over it.

---

## Two things to know before you share anything

**Everyone with access to the base can open everything in it.** The base is private to the CEI team, not public like the old GitHub folder, but every teammate can open every record in Airtable, including My Stuff items you have not shared. The extension only shows you your own My Stuff; that is a filter, not a lock.

**Do not save pages containing student names, grades, unpublished course material, or anything else that should not sit in a shared team database.**

**Your token is a password.** It is stored only in your own Chrome profile and is not encrypted on disk. Do not paste it into chat, email, or a document. If you think it has leaked, delete it at <https://airtable.com/create/tokens> and make a new one.

---

## If something goes wrong

| What you see | What it means |
|---|---|
| "Manifest file is missing or unreadable" | Wrong folder picked in Step 1. Choose the one containing `manifest.json`. On Windows, see the OneDrive note. |
| "That does not look like an Airtable token" | Airtable tokens start with `pat`. Check you copied the whole thing. |
| "Airtable rejected the token" | Expired, revoked, or mistyped. Make a new one. |
| "The token works, but it cannot reach the CEI Chrome Browser Extension base" | The base was not added under **Access** in Step 2, or you have not been added to the base. Redo Step 2 or ask Jaimen. |
| "Connected, read only" | The token is missing `data.records:write`. You can browse but not save or share. Make a new token with both scopes. |
| "The Airtable table is missing a field…" | The table's columns have been changed. Tell Jaimen; nothing you can fix on your end. |
| "Airtable rate limit reached" | Rare. Try again later. |
| "Add your name first" or "Add your name to finish setup" | Click **Connect** at the top right, type your name, and click **Save**. |
| "Saved only on this computer" in My Stuff | Items from before 1.4.1. Click **Move them to Airtable**. |
| "Showing a saved copy from…" | Airtable could not be reached, so the panel shows what it fetched last time. Check your connection and click **Check again**. |
| Team Stuff is empty | Click **Check again**. If it stays empty, nobody has shared anything yet. |
| Insert does nothing | You need a Canvas page open **in edit mode** in the active tab. |
| The extension vanished from Chrome | The folder moved or was deleted. Reinstall from Step 1 and put it somewhere permanent. |

---

## Who to ask

**Jaimen Gallo** for base access, tokens, or anything that will not connect.

Ideas and problems with the extension itself go in the [feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA).

The [full guide](CCBE_TEAM_GUIDE.md) covers every panel in detail once you are set up.
