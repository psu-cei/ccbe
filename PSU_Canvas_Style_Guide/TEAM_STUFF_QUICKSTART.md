# Team Stuff quick start

**For CEI instructional designers.** Gets you from installed to sharing page templates with the team. About five minutes, once.

**Before you start** you need an Airtable account and access to the CEI Chrome Browser Extension base. If you are not sure whether you have access, sign in at <https://airtable.com> and look for the base on your home screen. Send Jaimen your Airtable email address if you need adding.

---

## What you are setting up, and why it takes a token

Team Stuff is a shared library inside the CEI Style Guide extension. When a teammate turns on sharing for one of their saved pages or elements, it appears in your Team Stuff panel ready to insert. The library lives in an Airtable base the whole team can reach.

**Both browsing and sharing need a token.** Airtable has no anonymous access, so the extension needs a personal access token to read the table as well as to write to it. You create it once, paste it into the extension, and forget about it.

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

> **Upgrading from 1.3?** Replace your old extension folder with the new one and click **Reload** on its card in `chrome://extensions`. Do not click **Remove**, because that deletes your My Stuff items. Your GitHub token is no longer used.

> **Windows and OneDrive:** keep the folder outside OneDrive, or right-click it and choose **Always keep on this device**. OneDrive's Files On-Demand can make the folder look empty to Chrome, which produces that same "Manifest file is missing" error.

---

## Step 2: Create your Airtable token

A token is a long password that lets the extension act as you on this one base. Airtable shows it to you once.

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

1. Open the extension and click the **Team Stuff** tab
2. Click **Connection settings** (also offered on the panel itself while you are not connected)
3. Paste your token into **Your Airtable token**
4. Click **Save and test**

You should see **Connected**. The extension checks that the token works, that it can reach the CEI base, and that it has both scopes, so a problem shows up now rather than the first time you try to share.

The same screen has **Step-by-step instructions** if you need Step 2 again later, and **Remove my token from this browser** if you ever want it gone.

---

## Step 4: Set your name, then share something

1. Go to **My Stuff**, click the yellow **File sharing** button, type your name under **Your name**, and click **Save**. This is the name teammates see on anything you share. If you skip this, the Share button takes you there first.
2. Back in **My Stuff**, click any saved item
3. At the bottom, click **Share with the team**

The button turns green and reads **Shared with the team**. Your item is now a record in the CEI base with your name on it, and everyone else sees it in their Team Stuff panel.

Click the button again to stop sharing. It disappears from everyone's Team Stuff; the record stays in Airtable with its Shared box unticked.

A few things worth knowing:

- **Deleting an item from My Stuff also unshares it.** You do not have to remember both.
- **Editing a shared item does not push the change.** Sharing takes a snapshot. Toggle it off and on again to publish an update, which also means a teammate's copy never changes under them mid-use.
- **Renaming then re-sharing updates the same record.** You will not leave duplicates behind.
- **Nothing is shared unless you turn it on.** My Stuff stays private by default.
- **There is a size limit** of 100,000 characters of HTML per item. The extension tells you if a page is over it.

---

## Two things to know before you share anything

**Everyone with access to the base sees everything in it.** The base is private to the CEI team, not public like the old GitHub folder, but every teammate can read, insert, and edit every shared record.

**Do not share pages containing student names, grades, unpublished course material, or anything else that should not sit in a shared team database.**

**Your token is a password.** It is stored only in your own Chrome profile and is not encrypted on disk. Do not paste it into chat, email, or a document. If you think it has leaked, delete it at <https://airtable.com/create/tokens> and make a new one.

---

## If something goes wrong

| What you see | What it means |
|---|---|
| "Manifest file is missing or unreadable" | Wrong folder picked in Step 1. Choose the one containing `manifest.json`. On Windows, see the OneDrive note. |
| "That does not look like an Airtable token" | Airtable tokens start with `pat`. Check you copied the whole thing. |
| "Airtable rejected the token" | Expired, revoked, or mistyped. Make a new one. |
| "The token works, but it cannot reach the CEI Chrome Browser Extension base" | The base was not added under **Access** in Step 2, or you have not been added to the base. Redo Step 2 or ask Jaimen. |
| "Connected, read only" | The token is missing `data.records:write`. You can browse but not share. Make a new token with both scopes. |
| "The Airtable table is missing a field…" | The table's columns have been changed. Tell Jaimen; nothing you can fix on your end. |
| "Airtable rate limit reached" | Rare. Wait 30 seconds and try again. |
| "Add your name first" | Step 4, part 1: the name lives under **File sharing** in My Stuff. |
| "Showing a saved copy from…" | Airtable could not be reached, so the panel shows what it fetched last time. Check your connection and click **Check again**. |
| Team Stuff is empty | Click **Check again**. If it stays empty, nobody has shared anything yet. |
| Insert does nothing | You need a Canvas page open **in edit mode** in the active tab. |
| The extension vanished from Chrome | The folder moved or was deleted. Reinstall from Step 1 and put it somewhere permanent. |

---

## Who to ask

**Jaimen Gallo** for base access, tokens, or anything that will not connect.

Ideas and problems with the extension itself go in the [feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA).

The [full guide](CCBE_TEAM_GUIDE.md) covers every panel in detail once you are set up.
