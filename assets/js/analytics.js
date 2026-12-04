/*
 * Good Things Around: Google Analytics 4
 * ---------------------------------------------------------------
 * What this file does (see ANALYTICS.md for the full guide):
 * - Loads the official GA4 tag (gtag.js) with the Measurement ID from config.js.
 * - Consent Mode: advertising storage is always off. Analytics cookies are off by
 *   default for visitors in the EEA, UK and Switzerland until they say yes, and on
 *   elsewhere unless the visitor says no. The choice is remembered on their device.
 * - Sends exactly one page_view per page load, with a cleaned page address
 *   (only id, category and utm_* are kept in the URL; everything else is dropped).
 *   Journal pages wait until the journal has loaded so the page title is the journal's name.
 * - GTA.track(name, params) sends custom events, adding the page type and where the
 *   visit came from (traffic_source / traffic_medium).
 * - Tracks site-wide clicks: Instagram, email, menu and footer links, journal cards,
 *   buttons and links, FAQ questions.
 * - Never sends personal data: no names, emails, messages or form contents.
 */
(function () {
  "use strict";

  var config = window.GTA_CONFIG || {};
  var id = String(config.ga4MeasurementId || "").trim();
  var enabled = /^G-[A-Z0-9]{4,}$/.test(id) && id !== "G-XXXXXXXXXX";
  var debug = !!config.analyticsDebug || /[?&]debug_analytics=1\b/.test(location.search);
  var GTA = (window.GTA = window.GTA || {});

  var CONSENT_KEY = "gta_analytics_consent";
  var SOURCE_KEY = "gta_traffic_source";
  var KEEP_PARAMS = ["id", "category", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"];
  // EEA countries, the UK and Switzerland: analytics stays off here until the visitor agrees.
  var CONSENT_REGIONS = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];

  // ---- Small helpers -------------------------------------------------------
  function store(kind) { try { return window[kind]; } catch (e) { return null; } }
  function getItem(kind, key) { try { return store(kind).getItem(key); } catch (e) { return null; } }
  function setItem(kind, key, value) { try { store(kind).setItem(key, value); } catch (e) { /* private mode */ } }

  // Short plain values only. Anything that looks like an email or free text is dropped.
  function cleanValue(value) {
    if (typeof value !== "string") return undefined;
    value = value.trim().toLowerCase().slice(0, 100);
    if (!value || value.indexOf("@") !== -1 || !/^[a-z0-9 _\-.+()]+$/.test(value)) return undefined;
    return value;
  }

  // A page address with only safe query parameters kept (journal id, category, UTM tags).
  function cleanUrl(href) {
    try {
      var u = new URL(href, location.href);
      var out = new URLSearchParams();
      KEEP_PARAMS.forEach(function (k) { var v = u.searchParams.get(k); if (v && v.indexOf("@") === -1) out.set(k, v.slice(0, 100)); });
      var q = out.toString();
      return u.origin + u.pathname + (q ? "?" + q : "");
    } catch (e) { return undefined; }
  }

  function pageType(path) {
    var file = (path || location.pathname).split("/").pop() || "index.html";
    var map = { "index.html": "home", "explore.html": "explore", "product.html": "journal", "about.html": "about", "contact.html": "contact", "privacy.html": "privacy", "404.html": "not_found" };
    return map[file] || (document.body && document.body.getAttribute("data-page") === "404" ? "not_found" : "other");
  }

  // ---- Where this visit came from -----------------------------------------
  // GA4 works this out itself for its own reports (Session source / medium).
  // This copy is added to custom events so they can be filtered without extra setup.
  function classifySource() {
    var params = new URLSearchParams(location.search);
    var src = cleanValue(params.get("utm_source")), med = cleanValue(params.get("utm_medium"));
    if (src) {
      var tagged = { traffic_source: src, traffic_medium: med || "(not set)", campaign_name: cleanValue(params.get("utm_campaign")), campaign_content: cleanValue(params.get("utm_content")) };
      setItem("sessionStorage", SOURCE_KEY, JSON.stringify(tagged));
      return tagged;
    }
    var saved = getItem("sessionStorage", SOURCE_KEY);
    if (saved) { try { return JSON.parse(saved); } catch (e) { /* ignore */ } }

    var host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) { host = ""; }
    var result;
    if (/Instagram/i.test(navigator.userAgent || "") || /(^|\.)instagram\.com$/.test(host)) result = { traffic_source: "instagram", traffic_medium: "social" };
    else if (!host) result = { traffic_source: "(direct)", traffic_medium: "(none)" };
    else if (host === location.hostname.replace(/^www\./, "")) result = { traffic_source: "(internal)", traffic_medium: "(none)" };
    else if (/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave)\./.test(host) || /^search\./.test(host)) result = { traffic_source: host.split(".").slice(-2, -1)[0] || host, traffic_medium: "organic" };
    else if (/(facebook|fb|pinterest|t\.co|twitter|x\.com|linkedin|lnkd|youtube|reddit|whatsapp|threads|snapchat|tiktok|tumblr)/.test(host)) result = { traffic_source: host, traffic_medium: "social" };
    else result = { traffic_source: host, traffic_medium: "referral" };
    setItem("sessionStorage", SOURCE_KEY, JSON.stringify(result));
    return result;
  }
  var source = classifySource();

  // ---- GA4 tag + consent -----------------------------------------------------
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  var consent = getItem("localStorage", CONSENT_KEY); // "granted", "denied" or null (not asked yet)

  if (enabled) {
    window.gtag = gtag;
    var denied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
    gtag("consent", "default", Object.assign({ analytics_storage: "denied", region: CONSENT_REGIONS, wait_for_update: 500 }, denied));
    gtag("consent", "default", Object.assign({ analytics_storage: "granted" }, denied));
    if (consent === "granted" || consent === "denied") gtag("consent", "update", { analytics_storage: consent });

    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", id, {
      send_page_view: false,                       // sent once, below, with a clean URL
      page_location: cleanUrl(location.href),
      page_referrer: document.referrer ? cleanUrl(document.referrer) : undefined,
      allow_google_signals: config.enableGoogleSignals === true,
      allow_ad_personalization_signals: false,
      debug_mode: debug || undefined
    });
  }

  // ---- Sending events -----------------------------------------------------------
  function track(name, params) {
    var payload = Object.assign({ page_type: pageType() }, source, params || {});
    Object.keys(payload).forEach(function (k) {
      var v = payload[k];
      if (v === undefined || v === null || v === "") { delete payload[k]; return; }
      if (typeof v === "string") {
        if (/@/.test(v) && !/^@[a-z0-9._]+$/i.test(v)) { delete payload[k]; return; } // never send an email address
        payload[k] = v.slice(0, /^(page_location|page_referrer|current_page_url)$/.test(k) ? 500 : 100);
      }
    });
    if (enabled) gtag("event", name, payload);
    if (debug) console.info("[analytics]" + (enabled ? "" : " (GA4 off)"), name, payload);
    document.dispatchEvent(new CustomEvent("gta:track", { detail: { name: name, params: payload } }));
  }

  // One page_view per page load. Journal pages call GTA.pageReady() once the journal is shown.
  var pageViewSent = false;
  function sendPageView(extra) {
    if (pageViewSent) return;
    pageViewSent = true;
    track("page_view", Object.assign({
      page_location: cleanUrl(location.href),
      page_title: document.title,
      page_referrer: document.referrer ? cleanUrl(document.referrer) : undefined
    }, extra || {}));
  }
  var waitForJournal = pageType() === "journal";
  if (!waitForJournal) sendPageView();
  else setTimeout(function () { sendPageView(); }, 4000); // fallback if the journal never loads

  // Standard journal parameters, built from data/products.json.
  function productParams(p) {
    if (!p) return {};
    return { journal_id: p.id, journal_name: p.name, journal_category: p.category };
  }

  // Where on the site something happened (used for previews, cards and links).
  function sectionOf(el) {
    if (!el || !el.closest) return "other";
    if (el.closest("#showroom")) return "showroom";
    if (el.closest("#featured-grid")) return "home_featured";
    if (el.closest("#product-grid")) return "explore_grid";
    if (el.closest(".related")) return "journal_related";
    if (el.closest(".site-header")) {
      var t = document.querySelector(".nav-toggle");
      return el.closest(".site-menu") && t && getComputedStyle(t).display !== "none" ? "mobile_menu" : "header";
    }
    if (el.closest(".site-footer")) return "footer";
    if (el.closest(".breadcrumb")) return "breadcrumb";
    if (el.closest("#product-root")) return "journal_page";
    if (el.closest(".feedback")) return "feedback";
    var sec = el.closest("section[aria-labelledby], aside[aria-labelledby]");
    if (sec) return sec.getAttribute("aria-labelledby").replace(/-title$|-h$/, "");
    var hero = el.closest(".hero, .page-hero");
    return hero ? "hero" : "other";
  }

  // Context of the page the visitor is on, for preview events.
  function pageContext() {
    return {
      source_page_path: location.pathname,
      source_page_type: pageType(),
      source_page_title: document.title,
      current_page_url: cleanUrl(location.href)
    };
  }

  function linkText(a) {
    var t = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim();
    return t.slice(0, 60) || undefined;
  }
  function destination(a) {
    try { var u = new URL(a.href, location.href); return u.origin === location.origin ? u.pathname.split("/").pop() + (u.searchParams.get("id") ? "?id=" + u.searchParams.get("id") : u.searchParams.get("category") ? "?category=" + u.searchParams.get("category") : "") : u.hostname; } catch (e) { return undefined; }
  }

  // ---- Site-wide click tracking ------------------------------------------------
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a, button");
    if (!el) return;

    // Instagram (brand or Nandini's personal account)
    var ig = el.closest("[data-track-instagram]");
    if (ig || /instagram\.com/.test(el.getAttribute("href") || "")) {
      var personal = !!el.closest("[data-instagram-personal-link]") || /pm_on_move/.test(el.getAttribute("href") || "");
      track("instagram_click", { account_type: personal ? "personal" : "brand", link_location: (ig && ig.getAttribute("data-track-instagram")) || sectionOf(el) });
      return;
    }
    // Email links (the address itself is never sent)
    if (/^mailto:/i.test(el.getAttribute("href") || "")) {
      track("email_click", { link_location: el.getAttribute("data-track-contact") || sectionOf(el) });
      return;
    }
    // Journal cards and showroom links to a journal page
    var j = el.closest("[data-journal-id]");
    if (el.tagName === "A" && j && /product\.html\?id=/.test(el.getAttribute("href") || "")) {
      track("journal_card_click", {
        journal_id: j.getAttribute("data-journal-id"), journal_name: j.getAttribute("data-journal-name"),
        card_location: sectionOf(el),
        click_target: el.getAttribute("data-click-target") || (el.classList.contains("mock-stage") ? "cover_image" : el.closest(".card-title") ? "title" : linkText(el))
      });
      return;
    }
    if (el.tagName !== "A" || !el.href) {
      // Buttons that aren't tracked elsewhere: menu toggle only (filters, previews, downloads,
      // showroom and viewer buttons have their own events).
      if (el.classList.contains("nav-toggle")) track("menu_toggle", { menu_state: el.getAttribute("aria-expanded") === "true" ? "close" : "open" });
      return;
    }
    if (el.id === "download-link" || /\.pdf($|\?)/i.test(el.getAttribute("href") || "")) return; // journal_download_initiated covers this
    var internal = false;
    try { internal = new URL(el.href, location.href).origin === location.origin; } catch (err) { internal = false; }
    if (!internal) return; // other outbound links: GA4 Enhanced Measurement sends "click" automatically
    var where = sectionOf(el);
    if (where === "header" || where === "mobile_menu" || where === "footer" || where === "breadcrumb" || el.classList.contains("logo")) {
      track("nav_click", { link_text: el.classList.contains("logo") ? "logo" : linkText(el), link_location: where, link_destination: destination(el) });
    } else {
      track("cta_click", { link_text: linkText(el), link_location: where, link_destination: destination(el) });
    }
  });

  // FAQ questions on the Contact page
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (d.tagName === "DETAILS" && d.open) {
      var q = d.querySelector("summary");
      track("faq_open", { faq_question: q ? q.textContent.trim().slice(0, 80) : undefined });
    }
  }, true);

  // ---- Consent banner + privacy choices -------------------------------------
  function setConsent(value) {
    setItem("localStorage", CONSENT_KEY, value);
    consent = value;
    if (enabled) gtag("consent", "update", { analytics_storage: value });
    var bar = document.getElementById("consent-bar");
    if (bar) bar.remove();
    document.querySelectorAll("[data-consent-status]").forEach(function (el) { el.textContent = statusText(); });
  }
  function statusText() {
    return consent === "granted" ? "Analytics is on." : consent === "denied" ? "Analytics is off." : "You haven't chosen yet.";
  }
  function showBanner() {
    if (!enabled || document.getElementById("consent-bar")) return;
    var bar = document.createElement("div");
    bar.id = "consent-bar";
    bar.className = "consent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Analytics choice");
    bar.innerHTML = '<p>I use Google Analytics to count visits and see which journals people like. No ads, and no names or emails. <a href="privacy.html">Privacy</a></p>' +
      '<div class="consent-actions"><button type="button" class="btn btn-primary btn-sm" data-consent="granted">That\'s fine</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-consent="denied">No thanks</button></div>';
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (b) setConsent(b.getAttribute("data-consent"));
    });
    document.body.appendChild(bar);
  }
  function initConsentUi() {
    if (enabled && consent !== "granted" && consent !== "denied") showBanner();
    document.querySelectorAll("[data-consent-status]").forEach(function (el) { el.textContent = enabled ? statusText() : "Analytics isn't switched on."; });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-consent-set]");
      if (b) setConsent(b.getAttribute("data-consent-set"));
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initConsentUi); else initConsentUi();

  GTA.track = track;
  GTA.productParams = productParams;
  GTA.pageContext = pageContext;
  GTA.sectionOf = sectionOf;
  GTA.pageReady = function (extra) { sendPageView(extra); };
  GTA.analyticsEnabled = enabled;
})();
