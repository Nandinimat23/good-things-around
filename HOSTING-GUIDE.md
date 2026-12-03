# Putting Good Things Around online (step by step)

This takes about 15 minutes and costs nothing. You'll need the `good-things-around.zip` file and your GitHub account (**Nandinimat23**).

Your site will live at: **https://nandinimat23.github.io/good-things-around/**

---

## Step 1: Unzip the website

Unzip `good-things-around.zip`. You'll get a folder called `good-things-around` containing `index.html`, `explore.html`, `assets`, `data` and so on.

> The folder also contains a **hidden** folder called `.github` (it holds the auto-publish setup).
> On a Mac, press **Cmd + Shift + .** in Finder to show hidden files. On Windows, File Explorer → **View → Show → Hidden items**.

## Step 2: Create the repository

1. Sign in at [github.com](https://github.com) as **Nandinimat23**.
2. Click **+** (top right) → **New repository**.
3. Repository name: `good-things-around`
4. Choose **Public** (free GitHub Pages needs a public repository).
5. Leave "Add a README" **unticked**.
6. Click **Create repository**.

## Step 3: Upload the files

1. On the new, empty repository page, click the link **"uploading an existing file"**.
2. Open the unzipped `good-things-around` folder, select **everything inside it** (including the hidden `.github` folder), and drag it all onto the GitHub page.
   Drag the *contents*, not the outer folder itself, so `index.html` ends up at the top level.
3. Wait until every file has finished uploading (the PDF is about 24 MB and takes a moment).
4. At the bottom, write a message such as `First version of the website` and click **Commit changes**.

**Check:** the repository's main page should list `index.html`, `README.md`, `assets`, `data`, `.github` … at the top level.

> **If `.github` didn't upload** (some browsers skip hidden folders):
> click **Add file → Create new file**, type `.github/workflows/deploy.yml` as the file name (typing `/` makes folders),
> open `.github/workflows/deploy.yml` from your unzipped folder in a text editor, copy everything, paste it in, and click **Commit changes**.

## Step 4: Switch on GitHub Pages

1. In the repository, click **Settings** (top menu) → **Pages** (left menu).
2. Under **Build and deployment → Source**, choose **GitHub Actions**.

That's it, nothing else to fill in.

## Step 5: Publish

1. Click the **Actions** tab.
2. You'll see a run called **Deploy website**.
   - If it has a **green tick**, you're live.
   - If it shows a **red cross** (this happens if it ran before you switched on Pages in step 4), click the run, then **Re-run all jobs**.
   - If there's no run at all, click **Deploy website** on the left → **Run workflow** → **Run workflow**.
3. After about a minute, open **https://nandinimat23.github.io/good-things-around/** 🎉

---

## After it's live

- **Instagram handle:** the site uses `@goodthingsaround`. If yours is different, edit `assets/js/config.js` on GitHub (click the file → pencil icon), change `instagramHandle`, and commit.
- **Google Analytics:** paste your Measurement ID into the same `config.js` file. Details in the README under "Set up Google Analytics 4".
- **Contact email:** add it to `contactEmail` in `config.js` to show an email form on the Contact page.
- **Every future change** (new journal, new image, edited text) publishes itself a minute after you commit. See the README for how to add journals.

## Troubleshooting

| What you see | What to do |
|---|---|
| 404 at the site address | Wait 2 minutes and refresh. Check Settings → Pages says "Your site is live". Make sure `index.html` is at the top level of the repo, not inside a sub-folder. |
| Page shows but no journals appear | Check `data/products.json` was uploaded. The Actions tab will show a red cross with the exact problem if the file has a typo. |
| Actions run failed with "products.json" errors | Read the message: it names the journal and the missing comma, field or file. Fix it and commit again. |
| "File too large" while uploading | GitHub's website accepts files up to 25 MB. Shrink the PDF (e.g. with a free PDF compressor) or upload with GitHub Desktop (up to 100 MB). |
| Old version still showing | Hard-refresh: **Ctrl + Shift + R** (Windows) or **Cmd + Shift + R** (Mac). |
