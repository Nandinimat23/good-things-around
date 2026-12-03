# Good Things Around

*Little things, lovely everyday.*

The website for **Good Things Around**, an independent creative studio by Nandini Matkar. It's built with plain HTML, CSS and JavaScript (no frameworks, no backend, no paid services) and is hosted for free on **GitHub Pages**.

- Live site (after setup): `https://nandinimat23.github.io/good-things-around/`
- First time putting it online? Follow **[HOSTING-GUIDE.md](HOSTING-GUIDE.md)**.

---

## What's in the folder

```
index.html            Homepage
explore.html          All journals, with category filters
product.html          One page template for every journal (product.html?id=...)
about.html            Our story
contact.html          Contact + little FAQ
404.html              "Page not found"
data/products.json    ★ All journal information lives here
assets/
  css/style.css       Colours, fonts and layout
  js/config.js        ★ Site settings: GA4 ID, Instagram handle, contact email
  js/analytics.js     Google Analytics 4 events
  js/site.js          Menu, product cards, shared code
  js/explore.js       Explore page filters
  js/product.js       Product page, preview viewer, downloads
  fonts/              Fraunces, DM Sans and Caveat (stored locally, so the site is fast and private)
  images/brand/       Favicon, social sharing image
  images/products/    One folder per journal: cover + preview pages
  images/doodles.svg  Hand-drawn stars, flowers and icons
  pdfs/               Downloadable journal PDFs
scripts/build.mjs     Checks products.json and prepares the site (run automatically)
scripts/make-placeholders.py   Optional: redraws placeholder covers
.github/workflows/deploy.yml   Publishes the site whenever you change something
```

You only ever need to touch the files marked ★, plus images and PDFs.

---

## Adding a new journal

1. **Pick an id**: short, lowercase, dashes only. Example: `summer-sketchbook`.
2. **Upload the images** to a new folder `assets/images/products/summer-sketchbook/`:
   - `cover.webp` (or `.jpg` / `.png`): portrait, ideally **1000 × 1250 px** (4:5).
   - `preview-01.webp`, `preview-02.webp`, … : pages from inside the journal, ideally **1400 px wide**. Landscape spreads look best.
3. **Upload the PDF** to `assets/pdfs/`, e.g. `assets/pdfs/good-things-around-summer-sketchbook.pdf`.
   Keep each file **under 25 MB** if you upload through the GitHub website (that's GitHub's browser upload limit; the hard limit is 100 MB).
4. **Add an entry to `data/products.json`**. Copy an existing block inside `"products": [ ... ]`, paste it after the last one (put a comma between blocks), and edit it:

```json
{
  "id": "summer-sketchbook",
  "name": "Summer Sketchbook",
  "category": "creative",
  "collection": "digital-journals",
  "shortDescription": "One sentence shown on cards and in Google results.",
  "description": [
    "First paragraph for the product page.",
    "Second paragraph (add as many as you like)."
  ],
  "features": ["60 pages", "Hyperlinked tabs", "Works in GoodNotes"],
  "cover": "assets/images/products/summer-sketchbook/cover.webp",
  "coverAlt": "Describe the cover for people using screen readers",
  "previews": [
    { "src": "assets/images/products/summer-sketchbook/preview-01.webp", "alt": "What this page shows" }
  ],
  "pdf": "assets/pdfs/good-things-around-summer-sketchbook.pdf",
  "fileSize": "12 MB",
  "pages": 60,
  "format": "PDF, landscape",
  "free": true,
  "price": null,
  "featured": false,
  "placeholder": false,
  "tags": ["summer", "sketching"]
}
```

5. Commit the changes. The site rebuilds itself in a minute or two and the journal appears on the Explore page and at `product.html?id=summer-sketchbook`.

### What each field means

| Field | What it does |
|---|---|
| `id` | Used in the page address. Never change it once shared, or old links break. |
| `name` | Journal title. |
| `category` | Must match an `id` in the `"categories"` list at the top (`planners`, `creative`, `wellness`, `travel`). Add a new category there to get a new filter button. |
| `shortDescription` | Short text for cards and search results. |
| `description` | Longer paragraphs on the product page. |
| `features` | Bullet list under "What's inside". |
| `cover`, `coverAlt` | Cover image and its description. |
| `previews` | Images for the "Preview pages" viewer, in order. |
| `pdf` | The downloadable file. Use `null` if it isn't ready. |
| `fileSize`, `pages`, `format` | Shown in the details box and download panel. |
| `free` | `true` shows "Free". |
| `price` | For later, when you sell paid items (e.g. `"₹199"`). Payments aren't built yet. |
| `featured` | `true` puts it on the homepage (the first 4 featured items are shown). |
| `placeholder` | `true` shows a "still being made" notice and disables the download button. Set to `false` once real images and the PDF are uploaded. |
| `hidden` | Optional. `true` hides a journal without deleting it. |

**Safety net:** every time you publish, `scripts/build.mjs` checks `products.json`. If there's a typo (a missing comma, a wrong image path, an unknown category) the update is stopped and the Actions tab tells you exactly what's wrong, so a mistake never breaks the live site.

---

## Replacing a placeholder with the real journal

The Minimalist, Scrapbook, Wellness, Travel and Creative journals currently use clearly labelled placeholders. When one is ready:

1. Upload its real `cover.webp`, preview images and PDF (see above).
2. In `products.json`, update that journal's `cover`, `previews`, `pdf`, `fileSize`, `pages`, `description`, and set `"placeholder": false`.
3. Delete the old `*-placeholder.svg` files if you like.

## Replacing images

Upload a new file with **exactly the same name and folder** as the old one, and it will be swapped everywhere. If you use a different name, update the path in `products.json`.

Tips: WebP or JPG keep pages fast. Aim for covers under 150 KB and previews under 200 KB ([squoosh.app](https://squoosh.app) is a free tool for shrinking images).

## Editing text

- **Journal text**: `data/products.json`.
- **Homepage, About and Contact text**: open the `.html` file on GitHub, click the pencil icon, find the sentence and edit it. The header and footer are repeated in each page, so a change to the menu or footer needs making in all six `.html` files.
- **Colours and fonts**: the top of `assets/css/style.css` (`:root { ... }`).

## Instagram handle and contact email

Edit `assets/js/config.js`:

```js
instagramHandle: "goodthingsaround",   // without the @
contactEmail: "",                       // e.g. "hello@yourdomain.com"; empty hides email + form
```

---

## Set up Google Analytics 4

1. Go to [analytics.google.com](https://analytics.google.com) → **Admin** → **Create property** → add a **Web** data stream with your site address.
2. Copy the **Measurement ID** (looks like `G-AB12CD34EF`).
3. In `assets/js/config.js` replace `"G-XXXXXXXXXX"` with your ID and commit. Analytics stays switched off until you do this.
4. In GA4, go to **Admin → Custom definitions → Create custom dimension** (scope: *Event*) for each of these, so they show up in reports:
   `product_id`, `product_name`, `product_category`, `link_location`, `filter_category`, `campaign_source`, `campaign_medium`, `campaign_name`.
5. Optional: in **Admin → Events**, mark `download_request` as a **Key event** (conversion).

### Events the site sends

| Event | When | Main parameters |
|---|---|---|
| `page_view` | Every page (automatic) | |
| `view_collection` | Explore page opens, or a filter is clicked | `filter_category`, `item_count` |
| `view_item` | A journal page opens | `product_id`, `product_name`, `product_category`, `items` |
| `demo_open` | The preview viewer opens | product params, `start_page`, `open_source` |
| `download_click` | "Download free PDF" is pressed (opens the download panel) | product params |
| `download_request` | "Start download" (the real file) is pressed | product params, `file_name` |
| `instagram_click` | Any Instagram link is pressed | `link_location` (header, footer, home_grid…) |

Demo and download events are deliberately separate, so you can see how many people preview, how many intend to download, and how many actually download.

**Privacy:** no names, emails or message text are ever sent. The contact form only opens the visitor's own email app. Google Signals and ad personalisation are switched off.

To test without GA4 set up, add `?debug_analytics=1` to any page address and open the browser console: each event is printed there.

### Instagram links with UTM tags

Use these links on Instagram so GA4 can tell which post brought people in. The site remembers the campaign for the whole visit, so downloads are credited to it too.

- Bio: `https://nandinimat23.github.io/good-things-around/?utm_source=instagram&utm_medium=social&utm_campaign=bio`
- A story about a journal: `https://nandinimat23.github.io/good-things-around/product.html?id=2027-digital-journal&utm_source=instagram&utm_medium=social&utm_campaign=story_2027_journal`
- A post: `...&utm_campaign=post_<short-name>`

Use lowercase and underscores in campaign names. Even without tags, visits from the Instagram app are recognised.

---

## Publishing updates

Every change committed to the `main` branch publishes automatically:

1. Make your change on GitHub (edit a file, or **Add file → Upload files**).
2. Click **Commit changes**.
3. Open the **Actions** tab: a "Deploy website" run starts. Green tick = live in about a minute. Red cross = click it to read what went wrong (usually a typo in `products.json`).

### Preview on your computer (optional)

The site needs a tiny local server (opening the files directly won't load the journals):

```
cd good-things-around
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## Good to know

- All links are relative, so the site works at `username.github.io/good-things-around/` and also on a custom domain later.
- The build step fills in the full site address for Google and social sharing, and creates `sitemap.xml`. Submit `https://nandinimat23.github.io/good-things-around/sitemap.xml` in [Google Search Console](https://search.google.com/search-console).
- Fonts are stored in the repo (no Google Fonts requests), and there are no other outside dependencies apart from GA4 once you switch it on.
