# Good Things Around: analytics guide

This guide covers how the website measures visits with Google Analytics 4 (GA4), what each event means, how to test it, and which reports answer which question.

- **Measurement ID:** `G-LHW99RC810` (set in `assets/js/config.js`)
- **Code:** `assets/js/analytics.js` loads GA4 and handles page views, privacy choices and site-wide clicks. Journal events live in `assets/js/product.js`, `assets/js/viewer.js` and `assets/js/showroom.js`.
- **Privacy page:** `privacy.html`, linked in every footer as "Privacy & analytics".

---

## 1. One-time setup in Google Analytics (about 15 minutes)

Open [analytics.google.com](https://analytics.google.com) and choose your property. **Admin** is the gear icon at the bottom left.

### a. Data stream settings
**Admin → Data streams →** your web stream:

1. **Enhanced measurement:** keep it on, then click the gear and set:

   | Setting | Set to | Why |
   |---|---|---|
   | Page views → **Page changes based on browser history events** | **Off** | The Explore filters update the address bar. With this on, every filter click would count as an extra page view. The site already sends exactly one page view per page. |
   | Scrolls | On | Shows how far people read a page (90% scroll). |
   | Outbound clicks | On | Counts clicks to other websites. |
   | Site search | Off | The site has no search box. |
   | Form interactions | Off | The contact form only opens the visitor's email app. The site sends its own `contact_email_compose` event instead. |
   | Video engagement | Off | There are no videos. |
   | File downloads | On | GA4's own `file_download` event. For journal comparisons, use `journal_download_initiated` (see below). |

2. **Configure tag settings → Define internal traffic:** add your own IP address (search "what is my IP"), so your visits can be filtered out. Then go to **Admin → Data filters** and set the "Internal Traffic" filter to **Active**.

### b. Data retention
**Admin → Data collection and modification → Data retention:** set event data retention to **14 months**. The default of 2 months is too short to compare journals over time in Explorations.

### c. Custom dimensions (needed to see journal names in reports)
**Admin → Custom definitions → Create custom dimension.** Create each of these with **Scope: Event**. Type the event parameter name exactly as shown. The dimension name can be anything readable.

| Dimension name | Event parameter |
|---|---|
| Journal name | `journal_name` |
| Journal ID | `journal_id` |
| Journal category | `journal_category` |
| Preview page number | `preview_page_number` |
| Preview page name | `preview_page_name` |
| Preview source | `preview_source` |
| Preview opened from (section) | `source_section` |
| Preview opened on (page type) | `source_page_type` |
| Preview opened on (page path) | `source_page_path` |
| Navigation method | `navigation_method` |
| Page type | `page_type` |
| Card location | `card_location` |
| Click target | `click_target` |
| Link location | `link_location` |
| Link text | `link_text` |
| Link destination | `link_destination` |
| Instagram account | `account_type` |
| Traffic source (site) | `traffic_source` |
| Traffic medium (site) | `traffic_medium` |
| Collection filter | `filter_category` |
| Contact topic | `contact_topic` |

Optional **custom metrics** (Scope: Event, Unit: Standard): `pages_viewed`, `furthest_page`, `seconds_open` (set Unit to Seconds for this one).

Custom dimensions only fill in from the day you create them, so set them up first.

### d. Key events (conversions)
**Admin → Events:** once each event has appeared at least once, switch on **Mark as key event** for:
- `journal_download_initiated` (your main goal)
- `journal_preview_open`

### e. Demographics (age and gender): read before turning on
Age and gender reports need **Google signals**, which uses data from visitors signed in to Google who have allowed ad personalisation. GA4 only shows this when enough people match, as aggregated groups. It's **off** in this site's code for privacy. To turn it on:
1. Update `privacy.html` to say that Google signals is used for aggregated age and gender reports.
2. In `assets/js/config.js`, change `enableGoogleSignals: false` to `true`.
3. In GA4, go to **Admin → Data collection and modification → Data collection** and switch on **Google signals data collection**. Leave **Allow ads personalization** off.

With a small audience, GA4 often hides age and gender anyway, to protect individual visitors (this is called "thresholding").

### f. Search Console (optional, recommended)
**Admin → Product links → Search Console links.** This shows which Google searches bring people to the site.

---

## 2. How page views work

- Every page sends **exactly one** `page_view`: Home, Explore, each journal page, About, Contact, Privacy and Not found.
- **Journal pages** wait until the journal has loaded, so the page title is the journal's name (for example "Night Owl · Free Minimal Digital Journal · Good Things Around") and the address includes `?id=night-owl`. That way each of the six journals shows up as its own row in page reports.
- **Clean addresses:** only `id`, `category` and `utm_*` are kept in the page address sent to GA4. Anything else (such as click IDs or anything someone pastes into a link) is removed.

## 3. Journal events

All journal events carry `journal_id`, `journal_name` and `journal_category`, taken from `data/products.json`. The current journals are Dream Girl, Lavender Mist, Cool Blue, Crisp White, Night Owl and Rainbow. If you add a journal there, it's tracked automatically.

| Event | When it fires | Extra parameters |
|---|---|---|
| `journal_product_view` | A journal's page has loaded | `preview_page_count`, `download_available` |
| `journal_preview_open` | The preview viewer opens | `preview_source`, `source_section`, `source_page_path`, `source_page_type`, `source_page_title`, `current_page_url`, `start_page`, `preview_page_count` |
| `preview_page_view` | Each preview page shown, **including the first**. Not sent again if the same page is chosen twice in a row. | The same source fields, plus `preview_page_number`, `preview_page_count`, `preview_page_name`, `navigation_method` |
| `journal_preview_close` | The viewer closes (× button, Esc, or tapping outside) | The same source fields, plus `pages_viewed` (different pages seen), `furthest_page`, `seconds_open` |
| `journal_download_click` | "Download free PDF" is pressed (opens the download panel) | `file_name` |
| `journal_download_initiated` | "Start download" is pressed and the browser is told to download the PDF | `file_name`, `file_extension`, `file_size` |
| `showroom_select` | A journal is picked in the homepage showroom | `position` (1–6) |

**About downloads:** `journal_download_initiated` means the browser was asked to download the file. A website can't know whether the file was actually saved or opened.

**Where a preview was opened from:**

| `source_section` | Meaning |
|---|---|
| `showroom` | The "Preview pages" button in the homepage showroom |
| `home_featured` | A journal card on the homepage ("A little something for your 2027") |
| `explore_grid` | A journal card on the Explore page (the collection) |
| `journal_page` | On the journal's own page: the cover, a "peek" thumbnail, or the Preview button |
| `journal_related` | A "You might also like" card on a journal page |

`preview_source` adds detail: `card`, `showroom`, `cover`, `thumbnail` or `button`.
`navigation_method` for page turns: `open`, `arrow_next`, `arrow_previous`, `thumbnail`, `keyboard_next`, `keyboard_previous`, `swipe_next`, `swipe_previous`.

## 4. Other interactions

| Event | When | Parameters |
|---|---|---|
| `instagram_click` | Any Instagram link | `account_type` (`brand` = @goodthingsaround.co, `personal` = @pm_on_move), `link_location` |
| `email_click` | Any email link (the address itself is never sent) | `link_location` |
| `contact_email_compose` | The contact form is sent to the visitor's email app | `contact_topic` (the option chosen from the list only) |
| `nav_click` | Header menu, mobile menu, footer links, logo, breadcrumbs | `link_text`, `link_location` (`header`, `mobile_menu`, `footer`, `breadcrumb`), `link_destination` |
| `menu_toggle` | The mobile menu button | `menu_state` |
| `journal_card_click` | A link to a journal page from a card or the showroom | `card_location`, `click_target` (`title`, `cover_image`, `view_details`, `ipad_screen`, `view_journal`) |
| `cta_click` | Other buttons and links inside pages (for example "Explore the journals", "Get to know me", "See all journals") | `link_text`, `link_location`, `link_destination` |
| `view_collection` | The Explore page loads, or a category filter is chosen | `filter_category`, `item_count`, `trigger` |
| `faq_open` | A question on the Contact page is opened | `faq_question` |

Links to other websites are counted by GA4's own `click` event (Enhanced measurement), so the site doesn't send a second event for them.

**Added to every event:** `page_type` (home, explore, journal, about, contact, privacy, not_found), plus `traffic_source` and `traffic_medium`. These are the site's own record of where the visit came from: UTM tags first, then the Instagram app, then the referring website. GA4's built-in "Session source / medium" is the official version for reports. The site's copy makes custom events easy to filter.

## 5. Privacy and consent

- **Advertising is always off:** `ad_storage`, `ad_user_data` and `ad_personalization` are denied, and ad personalisation signals are off.
- **Analytics cookies depend on location:** they're off by default for visitors in the EEA, UK and Switzerland until they choose "That's fine", and on elsewhere unless the visitor chooses "No thanks". A small note at the bottom of the page asks once, and the choice is saved in the visitor's browser. People can change it on `privacy.html`.
- **When a visitor says no:** GA4 Consent Mode sends cookieless, anonymous pings, so GA4 can estimate totals without identifying anyone.
- **Never sent:** names, emails, messages or form text. Any value that looks like an email address is removed before sending. There's no fingerprinting and no payment data.
- **Ask a professional:** this is a sensible setup for a small personal site. Rules differ by country, so if the brand grows or starts selling, have someone check it.

## 6. Testing

1. **Quick check in the browser:** add `?debug_analytics=1` to any page, for example `…/good-things-around/product.html?id=night-owl&debug_analytics=1`. Open the browser console (Mac Chrome: ⌥⌘J). Every event prints as `[analytics] event_name {…}`.
2. **GA4 DebugView:** keep `?debug_analytics=1` in the address, which turns on GA4 debug mode. In GA4, go to **Admin → DebugView** and click around the site. Events appear within seconds, and you can click each one to see its parameters. Check that:
   - each page shows one `page_view`
   - opening a preview shows `journal_preview_open`, then `preview_page_view` with `preview_page_number` 1
   - each page turn adds one `preview_page_view`
   - closing shows `journal_preview_close`
   - on a journal page, "Download free PDF" sends `journal_download_click` and "Start download" sends `journal_download_initiated`
   - Instagram and email links send `instagram_click` and `email_click`
3. **Realtime:** **Reports → Realtime** shows visits in the last 30 minutes, with event counts and the countries visitors are in.
4. **Ad blockers** (and some privacy browsers, such as Brave) block GA4 completely. Test in a normal browser window. Real numbers will be a little lower than true visits for the same reason.

Standard reports update within 24 to 48 hours. Realtime and DebugView are immediate.

## 7. Where to find answers in GA4

| Question | Where to look |
|---|---|
| How many people visit? New vs returning? | **Reports → Engagement → Overview** (users, sessions, views). For returning visitors, open **Reports → Retention**. |
| Where do they come from (Instagram, Google, direct, other)? | **Reports → Acquisition → Traffic acquisition**, set to "Session source / medium". Instagram shows as `instagram / social`, `l.instagram.com / referral` or `ig / social`. Google Search shows as `google / organic`, and visits with no source show as `(direct) / (none)`. Use the "Session default channel group" view for a simple Organic Social / Organic Search / Direct / Referral split. |
| Which page do people arrive on? | **Reports → Engagement → Landing page**. |
| Mobile, desktop or tablet? | **Reports → Tech → Overview → Device category**. iPads count as `tablet`. |
| Country, region, city | **Reports → User attributes → Demographic details**, then switch the table to Country, Region or City. |
| Age and gender | The same report, only after setting up step 1e, and only when there's enough data. |
| Views, users and engagement per page | **Reports → Engagement → Pages and screens**. Switch the table to "Page path and screen class", or use the page title to see each journal by name. |
| Which page do people go to next, and where do they leave? | **Explore → Path exploration**. Start from a page title to see what's viewed next. For exits, use **Explore → Free form** with dimension "Page path", metrics "Views" and "Exits" (Exits is a built-in metric you can add). |
| Do people explore previews or leave quickly? | The "Comparing the six journals" exploration below, plus average engagement time in **Pages and screens**. |

## 8. Comparing the six journals

**Explore → Blank (free form)** gives a table you can save:
1. **Dimensions:** add `Journal name` and `Event name`.
2. **Metrics:** add `Event count` and `Total users`.
3. **Rows:** Journal name. **Columns:** Event name.
4. **Filter:** Event name exactly matches one of `journal_product_view`, `journal_preview_open`, `preview_page_view`, `journal_download_click`, `journal_download_initiated`.

That gives one row per journal, showing page views, preview opens, preview pages viewed, download clicks and downloads started. Useful ratios to work out:
- **Preview rate** = preview opens ÷ journal page views
- **Pages per preview** = `preview_page_view` ÷ `journal_preview_open` (how deeply people browse)
- **Download rate** = downloads started ÷ journal page views

**More views to save:**
- **Most-reached preview pages:** rows `Journal name` + `Preview page number` (or `Preview page name`), metric Event count, filtered to `preview_page_view`.
- **Where previews start:** rows `Preview opened from (section)`, columns `Journal name`, filtered to `journal_preview_open`.
- **Instagram vs Google per journal:** rows `Session source / medium`, columns `Journal name`, filtered to `journal_download_initiated` or `journal_product_view`.
- **A funnel:** **Explore → Funnel exploration** with the steps `journal_product_view` → `journal_preview_open` → `journal_download_click` → `journal_download_initiated`, broken down by `Journal name`.

## 9. Instagram links with UTM tags

Links from Instagram already show up as Instagram. To see which post or story worked, add tags:

- Bio: `https://nandinimat23.github.io/good-things-around/?utm_source=instagram&utm_medium=social&utm_campaign=bio`
- A story about one journal: `https://nandinimat23.github.io/good-things-around/product.html?id=night-owl&utm_source=instagram&utm_medium=social&utm_campaign=story_night_owl`

Use lowercase and underscores. The tags stay with the visit, so later downloads count toward that post.

## 10. Reading the numbers honestly

- A few dozen visits a week is too few to rank the journals reliably. Wait for a few hundred journal page views before drawing conclusions.
- Compare **rates** (preview rate, download rate), not raw counts, because the showroom shows Dream Girl first and that alone gives it extra views.
- Visitors who say no to cookies and people with ad blockers are undercounted. That affects every journal equally, so comparisons still hold.
