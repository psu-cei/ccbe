# Team Stuff quick start

**For CEI instructional designers.** Gets you from installed to sharing page templates with the team. About 10 minutes, once.

**Before you start** you need a GitHub account and access to the `psu-cei/ccbe` repository. Both are covered in the separate account setup guide. If you are not sure whether you have access, open <https://github.com/psu-cei/ccbe> while signed in to GitHub: an **Add file** button near the top right means you are in, a 404 means you are not. Send Jaimen your GitHub username if you need adding.

---

## What you are setting up, and why it takes a token

Team Stuff is a shared library inside the CEI Style Guide extension. When a teammate turns on sharing for one of their saved pages or elements, it appears in your Team Stuff panel ready to insert. The library lives in a GitHub folder the whole team can reach.

**Reading it needs nothing.** Install the extension, open Team Stuff, and you can already browse and insert everything the team has shared.

**Sharing your own work needs a token.** The extension writes your item into the shared folder as *you*, so your name ends up on it. That is what Steps 2 and 3 set up.

If you only want to use what others have shared, stop after Step 1.

---

## Step 1: Install the extension

1. Go to <https://github.com/psu-cei/ccbe/releases> and download the `.zip` attached to the newest release.
2. Unzip it somewhere permanent, like your Documents folder. **Not Downloads, and not the Desktop if you tidy it.** Chrome reads the extension from this folder every time it starts, so if the folder moves or gets deleted, the extension silently disappears.
3. In Chrome, open a new tab and go to `chrome://extensions`
4. Turn on **Developer mode** (top right)
5. Click **Load unpacked** (top left) and select the unzipped **`PSU_Canvas_Style_Guide`** folder

   Pick the folder that contains `manifest.json`. If Chrome says "Manifest file is missing or unreadable," you picked the wrong level.
6. Click the puzzle-piece icon in the Chrome toolbar and pin **CEI Style Guide** so it stays visible.

**Check it worked:** open any Canvas page, click Edit, then click the extension icon. Go to **Layouts**, pick one, and click Insert. If it lands in the editor, you are good.

> **Windows and OneDrive:** keep the folder outside OneDrive, or right-click it and choose **Always keep on this device**. OneDrive's Files On-Demand can make the folder look empty to Chrome, which produces that same "Manifest file is missing" error.

---

## Step 2: Create your access token

A token is a long password that lets the extension act as you on this one repository. You create it once, paste it into the extension, and forget about it until it expires.

1. Go to <https://github.com/settings/personal-access-tokens/new>

2. **Token name:** `CEI Style Guide extension`

3. **Resource owner:** change this from your own username to **`psu-cei`**

   This is the step people get wrong. A token owned by your personal account cannot touch the team repository no matter what else you set.

4. **Expiration:** choose **Custom**, then pick a date **366 days** from today. That is the longest GitHub allows for this kind of token.

   Make a note of the date. When it expires, sharing stops working and you repeat this step. GitHub emails you a reminder shortly before.

5. **Repository access:** choose **Only select repositories**, then pick **`ccbe`** from the list.

   Do not choose "All repositories."

6. **Permissions:** expand **Repository permissions**, find **Contents**, and set it to **Read and write**.

   Leave every other permission alone. Contents is the only one the extension uses. Metadata will switch itself to read-only; that is expected.

7. Click **Generate token** at the bottom.

8. **Copy the token now.** It starts with `github_pat_` and GitHub will never show it to you again. If you lose it, delete it and make a new one.

> **If GitHub says your token is pending approval**, message Jaimen. He can approve it. This should not happen with our setup, but if it does, the symptom is confusing: Team Stuff looks completely normal and only sharing fails.

---

## Step 3: Connect it to the extension

1. Open the extension and click the **Team Stuff** tab
2. Click **Connection settings** on the right of the status bar
3. Paste your token into **Your GitHub token**
4. Click **Connect**

You should see **Connected as *yourusername***. The extension checks both that the token works and that it can actually write to the repository, so a problem shows up now rather than the first time you try to share.

---

## Step 4: Share something

1. Go to **My Stuff** and click any saved item
2. At the bottom, click **Share with the team**

The button turns green and reads **Shared with the team**. Your item is now in the shared folder with your name on it, and everyone else sees it in their Team Stuff panel.

Click the button again to stop sharing. It disappears from everyone's Team Stuff; the file itself stays in the repository.

A few things worth knowing:

- **Deleting an item from My Stuff also unshares it.** You do not have to remember both.
- **Editing a shared item does not push the change.** Sharing takes a snapshot. Toggle it off and on again to publish an update, which also means a teammate's copy never changes under them mid-use.
- **Nothing is shared unless you turn it on.** My Stuff stays private by default.

---

## Two things to know before you share anything

**The team repository is public.** It has to be, because the icons the extension inserts into Canvas pages are served from it and must load for students who do not have the extension. Anything you share to Team Stuff can be read by anyone on the internet.

**Do not share pages containing student names, grades, unpublished course material, or anything else you would not put on a public web page.**

**Your token can write to the whole repository.** GitHub scopes these tokens to a repository, not to a folder, so a token that can write to the shared folder can also write to the extension's code. Treat it like a password: do not paste it into chat, email, or a document. It is stored only in your own Chrome profile.

---

## If something goes wrong

| What you see | What it means |
|---|---|
| "Manifest file is missing or unreadable" | Wrong folder picked in Step 1. Choose the one containing `manifest.json`. On Windows, see the OneDrive note. |
| 404 on the repository link | You do not have access to the repository yet. Send Jaimen your GitHub username. |
| "GitHub rejected the token" | Expired, revoked, or mistyped. Make a new one. |
| "The token works, but you do not have write access" | Resource owner was left as your own username, or `ccbe` was not selected. Redo Step 2. |
| "GitHub rate limit reached" | Only happens when you are not connected. Connect a token, or wait the number of minutes shown. |
| Team Stuff is empty | Click **Check again**. If it stays empty, nobody has shared anything yet. |
| Insert does nothing | You need a Canvas page open **in edit mode** in the active tab. |
| The extension vanished from Chrome | The folder moved or was deleted. Reinstall from Step 1 and put it somewhere permanent. |

---

## Who to ask

**Jaimen Gallo** for access, tokens, or anything that will not connect.

Ideas and problems with the extension itself go in the [feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA).

The [full guide](CCBE_TEAM_GUIDE.md) covers every panel in detail once you are set up.
