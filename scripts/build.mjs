// Good Things Around: build step used by the GitHub Actions workflow.
// No dependencies, just Node.js. What it does:
//   1. Checks data/products.json is valid and that every image/PDF it points to exists.
//   2. Copies the website into _site/ (skipping repo-only files).
//   3. Fills in the real site URL for SEO tags and creates sitemap.xml + robots.txt.
//
// Usage: node scripts/build.mjs https://username.github.io/repo-name
// Run it locally without a URL just to check products.json.

import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "_site");
const siteUrl = (process.argv[2] || "").replace(/\/+$/, "");
const basePath = siteUrl ? new URL(siteUrl).pathname.replace(/\/+$/, "") : "";

// ---- 1. Validate products.json ------------------------------------------
const errors = [];
let data;
try {
  data = JSON.parse(readFileSync(join(ROOT, "data/products.json"), "utf8"));
} catch (e) {
  console.error("data/products.json is not valid JSON:\n  " + e.message);
  console.error("Tip: check for a missing comma or an extra comma before } or ].");
  process.exit(1);
}
const catIds = new Set((data.categories || []).map((c) => c.id));
const seen = new Set();
const checkFile = (p, label) => {
  if (!p) return;
  if (/^https?:\/\//.test(p)) return;
  if (p.startsWith("/")) errors.push(`${label}: "${p}" must not start with "/" (use a relative path like assets/...)`);
  else if (!existsSync(join(ROOT, p))) errors.push(`${label}: file not found "${p}"`);
};
for (const p of data.products || []) {
  const where = `product "${p.id || p.name || "?"}"`;
  for (const key of ["id", "name", "category", "cover"]) if (!p[key]) errors.push(`${where}: missing "${key}"`);
  if (p.id && !/^[a-z0-9-]+$/.test(p.id)) errors.push(`${where}: id should use lowercase letters, numbers and dashes only`);
  if (seen.has(p.id)) errors.push(`${where}: duplicate id`);
  seen.add(p.id);
  if (p.category && !catIds.has(p.category)) errors.push(`${where}: category "${p.category}" is not listed in "categories"`);
  if (typeof p.free !== "boolean") errors.push(`${where}: "free" must be true or false`);
  if (typeof p.featured !== "boolean") errors.push(`${where}: "featured" must be true or false`);
  checkFile(p.cover, `${where} cover`);
  (p.previews || []).forEach((pr, i) => checkFile(pr.src, `${where} preview ${i + 1}`));
  if (p.pdf) checkFile(p.pdf, `${where} pdf`);
  if (!p.placeholder && !p.pdf) errors.push(`${where}: not a placeholder but has no "pdf"`);
}
if (errors.length) {
  console.error("Problems found in data/products.json:\n  - " + errors.join("\n  - "));
  process.exit(1);
}
console.log(`products.json OK: ${data.products.length} products, ${catIds.size} categories.`);
if (!siteUrl) process.exit(0);

// ---- 2. Copy site --------------------------------------------------------
const SKIP = new Set([".git", ".github", "_site", "scripts", "node_modules", "README.md", "HOSTING-GUIDE.md", ".gitignore", ".DS_Store"]);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const name of readdirSync(ROOT)) {
  if (SKIP.has(name)) continue;
  cpSync(join(ROOT, name), join(OUT, name), { recursive: true });
}

// ---- 3. Fill in URLs, sitemap, robots -------------------------------------
const fill = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { fill(p); continue; }
    if (extname(p) !== ".html") continue;
    const html = readFileSync(p, "utf8").replaceAll("__SITE_URL__", siteUrl + "/").replaceAll("__BASE_PATH__", basePath);
    writeFileSync(p, html);
  }
};
fill(OUT);

const today = new Date().toISOString().slice(0, 10);
const urls = ["", "explore.html", "about.html", "contact.html", "privacy.html"]
  .concat(data.products.map((p) => "product.html?id=" + encodeURIComponent(p.id)));
writeFileSync(join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${siteUrl}/${u.replaceAll("&", "&amp;")}</loc><lastmod>${today}</lastmod></url>`).join("\n") +
  `\n</urlset>\n`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`Built _site/ for ${siteUrl}/`);
