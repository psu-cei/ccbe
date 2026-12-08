# CCBE — CEI Style Guide extension

A Chrome extension for building Canvas pages faster. Instead of rebuilding the same page patterns by hand, you pick a layout or element, set a color, preview it, and insert it into the Canvas editor. Everything it inserts uses PSU styling and follows our accessibility rules.

Built and used by the Center for Educational Innovation at Penn State Behrend.

## Install

Download the latest `cei-style-guide-vX.Y.Z.zip` from [Releases](https://github.com/psu-cei/ccbe/releases), unzip it somewhere permanent, then in Chrome go to `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the unzipped folder.

Do not download the repository ZIP. It is about four times larger and you would have to find the right subfolder inside it.

**Upgrading from 1.3?** Replace your old folder with the new one and click **Reload** on the extension's card. Do not remove the extension first, because removing it deletes your My Stuff items.

**[Full setup and usage guide →](PSU_Canvas_Style_Guide/CCBE_TEAM_GUIDE.md)** — covers installation in detail, connecting a My Stuff folder, getting an Airtable token for Team Stuff, what every panel does, and troubleshooting.

## What is in it

Six panels:

| Panel | What it does |
|---|---|
| **My Stuff** | Your own saved pages and elements |
| **Team Stuff** | Everything teammates have shared through the CEI Airtable base, ready to insert |
| **Layouts** | 12 structures: 3 full pages, 9 section patterns |
| **Elements** | 10 components, including an accessible table builder |
| **Assets** | 955 icons across 3 collections, plus a button builder |
| **Search** | Describe what you want and get matching layouts back |

## Connect Team Stuff to Airtable

Team Stuff is stored in a private CEI Airtable base. Airtable has no anonymous access, so you need your own token to browse or share. Everything else in the extension works without one.

Before you start, ask Jaimen to add your Airtable account to the **CEI Chrome Browser Extension** base.

1. Go to <https://airtable.com/create/tokens>, sign in, and click **Create new token**.
2. Name it `ccbe-airtable`.
3. Under **Scopes**, add `data.records:read` and `data.records:write`, and nothing else.
4. Under **Access**, click **Add a base** and choose only **CEI Chrome Browser Extension**.
5. Click **Create token** and copy it. It starts with `pat`, and Airtable shows it only once.
6. In the extension, open **Team Stuff → Connection settings**, paste the token into **Your Airtable token**, and click **Save and test**. You should see **Connected**.
7. Go to **My Stuff → File sharing**, enter **Your name**, and click **Save**. Teammates see this name on anything you share.

To share an item, open it in **My Stuff** and click **Share with the team**. Click it again to stop sharing.

The [Team Stuff quick start](PSU_Canvas_Style_Guide/TEAM_STUFF_QUICKSTART.md) has the same steps with more detail and fixes for common errors.

**Keep your token private.** It is stored only in your own Chrome profile (`chrome.storage.local`) and is sent only to `api.airtable.com`. If it leaks, delete it on the tokens page and make a new one.

**Do not share pages containing student names, grades, unpublished course material,** or anything else that should not sit in a shared team database. Everyone with access to the base can read and edit every record.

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

All Airtable calls live in `PSU_Canvas_Style_Guide/team-stuff-store.js`. The base and table IDs and the field names the extension expects are at the top of that file. Expected fields: `Title` (primary), `Content ID`, `Type` (single select: `page`, `element`), `Description`, `HTML`, `Shared By`, `Shared` (checkbox), `Item Created`, `Item Updated`. See `CCBE_AIRTABLE_PLAN.md` for how the move from GitHub to Airtable was made.

Keep the `key` in `manifest.json`. It fixes the extension's ID, so an update installed over the old folder keeps everyone's My Stuff.

## Support

Contact **Jaimen Gallo**, or use the [feedback form](https://forms.gle/L6wRWmyK6LMuoZdLA).
