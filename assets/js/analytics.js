/*
 * Good Things Around: Google Analytics 4 helper
 * ---------------------------------------------------------------
 * - Loads GA4 only when a real Measurement ID is set in config.js.
 * - Exposes GTA.track(eventName, params) for the rest of the site.
 * - Remembers Instagram / UTM campaign info for the visit (sessionStorage),
 *   so download events can be tied back to the post or story that sent people.
 * - Never sends personal data: no names, emails or form contents.
 */
(function () {
  "use strict";

  var config = window.GTA_CONFIG || {};
  var id = String(config.ga4MeasurementId || "").trim();
  var enabled = /^G-[A-Z0-9]{4,}$/.test(id) && id !== "G-XXXXXXXXXX";
  var debug = !!config.analyticsDebug || /[?&]debug_analytics=1\b/.test(location.search);

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var STORE_KEY = "gta_attribution";

  // Only short, plain values are kept. Anything else (emails, long strings) is dropped.
  function clean(value) {
    if (typeof value !== "string") return undefined;
    value = value.trim().toLowerCase().slice(0, 100);
    if (!value || value.indexOf("@") !== -1 || !/^[a-z0-9 _\-.+]+$/.test(value)) return undefined;
    return value;
  }

  function readStore() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || null; } catch (e) { return null; }
  }
  function writeStore(data) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
  }

  // Work out where this visit came from. UTM tags win; otherwise detect
  // Instagram's in-app browser or an instagram.com referrer.
  function captureAttribution() {
    var params = new URLSearchParams(location.search);
    var fromUrl = {};
    var found = false;
    UTM_KEYS.forEach(function (key) {
      var v = clean(params.get(key));
      if (v) { fromUrl[key] = v; found = true; }
    });
    if (found) { writeStore(fromUrl); return fromUrl; }

    var stored = readStore();
    if (stored) return stored;

    var ua = navigator.userAgent || "";
    var ref = document.referrer || "";
    if (/Instagram/i.test(ua) || /(^|\.)instagram\.com/i.test(ref.split("/")[2] || "")) {
      var ig = { utm_source: "instagram", utm_medium: "social", utm_campaign: "(not set)" };
      writeStore(ig);
      return ig;
    }
    return {};
  }

  var attribution = captureAttribution();

  function attributionParams() {
    var out = {};
    if (attribution.utm_source) out.campaign_source = attribution.utm_source;
    if (attribution.utm_medium) out.campaign_medium = attribution.utm_medium;
    if (attribution.utm_campaign) out.campaign_name = attribution.utm_campaign;
    if (attribution.utm_content) out.campaign_content = attribution.utm_content;
    return out;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  if (enabled) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      debug_mode: debug || undefined
    });
  }

  function track(name, params) {
    var payload = Object.assign({}, attributionParams(), params || {});
    Object.keys(payload).forEach(function (k) {
      if (payload[k] === undefined || payload[k] === null || payload[k] === "") delete payload[k];
    });
    if (enabled) gtag("event", name, payload);
    if (debug) console.info("[analytics]" + (enabled ? "" : " (GA4 off)"), name, payload);
    document.dispatchEvent(new CustomEvent("gta:track", { detail: { name: name, params: payload } }));
  }

  // Standard product parameters used by every product event.
  function productParams(p) {
    if (!p) return {};
    return {
      product_id: p.id,
      product_name: p.name,
      product_category: p.category,
      items: [{ item_id: p.id, item_name: p.name, item_category: p.category, item_brand: "Good Things Around", price: p.free ? 0 : p.price || undefined }]
    };
  }

  // Any element with data-track-instagram is tracked as instagram_click.
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track-instagram]");
    if (el) track("instagram_click", { link_location: el.getAttribute("data-track-instagram") || "unknown" });
  });

  window.GTA = window.GTA || {};
  window.GTA.track = track;
  window.GTA.productParams = productParams;
  window.GTA.analyticsEnabled = enabled;
})();
