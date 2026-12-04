/*
 * Good Things Around: shared site code
 * Navigation, product data loading and product cards.
 * All paths are relative, so the site works at username.github.io/repo-name/.
 */
(function () {
  "use strict";

  var config = window.GTA_CONFIG || {};
  var GTA = (window.GTA = window.GTA || {});
  var DOODLES = "assets/images/doodles.svg";

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function icon(name, cls) {
    return '<svg class="' + (cls || "icon") + '" aria-hidden="true" focusable="false"><use href="' + DOODLES + "#" + name + '"></use></svg>';
  }

  // ---- Product data -------------------------------------------------------
  var dataPromise;
  function loadProducts() {
    if (!dataPromise) {
      dataPromise = fetch("data/products.json", { cache: "no-cache" })
        .then(function (r) {
          if (!r.ok) throw new Error("Could not load products (" + r.status + ")");
          return r.json();
        })
        .then(function (data) {
          data.categories = data.categories || [];
          data.products = (data.products || []).filter(function (p) { return p && p.id && p.hidden !== true; });
          data.categoryName = function (id) {
            var c = data.categories.find(function (c) { return c.id === id; });
            return c ? c.name : id;
          };
          return data;
        });
    }
    return dataPromise;
  }

  function productUrl(p) { return "product.html?id=" + encodeURIComponent(p.id); }

  function priceLabel(p) { return p.free ? "Free" : (p.price ? esc(p.price) : "Coming soon"); }

  // A product card with a 3D-tilted cover mockup, a Preview button and a View details link.
  function card(p, data, opts) {
    opts = opts || {};
    var url = productUrl(p);
    return (
      '<article class="card mock" data-journal-id="' + esc(p.id) + '" data-journal-name="' + esc(p.name) + '" style="--accent:' + esc(p.accent || "#89977D") + '">' +
        '<a class="mock-stage" href="' + url + '" tabindex="-1" aria-hidden="true">' +
          '<span class="mock-book"><img src="' + esc(p.cover) + '" alt="" loading="' + (opts.eager ? "eager" : "lazy") + '" width="760" height="1080"></span>' +
          '<span class="mock-shadow"></span>' +
          (p.placeholder ? '<span class="badge badge-soon">Coming soon</span>' : "") +
        "</a>" +
        '<div class="card-body">' +
          '<p class="card-cat">' + esc(data.categoryName(p.category)) + ' <span class="price">' + priceLabel(p) + "</span></p>" +
          '<h3 class="card-title"><a href="' + url + '">' + esc(p.name) + "</a></h3>" +
          '<p class="card-desc">' + esc(p.shortDescription) + "</p>" +
          '<div class="card-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-preview-id="' + esc(p.id) + '" data-preview-source="card">' + icon("eye") + " Preview</button>" +
            '<a class="btn btn-primary btn-sm" href="' + url + '" data-click-target="view_details">View details</a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  // ---- Navigation -------------------------------------------------------
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("site-menu");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        document.body.classList.toggle("menu-open", !open);
      });
      menu.addEventListener("click", function (e) {
        if (e.target.closest("a")) { toggle.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          toggle.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); toggle.focus();
        }
      });
    }
    // Highlight the current page.
    var page = document.body.getAttribute("data-page");
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page");
    });
  }

  // ---- Instagram + contact links from config.js --------------------------
  function initConfigLinks() {
    var handle = String(config.instagramHandle || "").replace(/^@/, "");
    var url = handle ? "https://www.instagram.com/" + encodeURIComponent(handle) + "/" : "https://www.instagram.com/";
    document.querySelectorAll("[data-instagram-link]").forEach(function (a) {
      a.href = url; a.target = "_blank"; a.rel = "noopener";
    });
    document.querySelectorAll("[data-instagram-handle]").forEach(function (el) {
      el.textContent = handle ? "@" + handle : "Instagram";
    });
    var personal = String(config.personalInstagramHandle || "").replace(/^@/, "");
    document.querySelectorAll("[data-instagram-personal-link]").forEach(function (a) {
      if (!personal) { (a.closest("li, p") || a).hidden = true; return; }
      a.href = "https://www.instagram.com/" + encodeURIComponent(personal) + "/"; a.target = "_blank"; a.rel = "noopener";
    });
    document.querySelectorAll("[data-instagram-personal-handle]").forEach(function (el) { el.textContent = "@" + personal; });
    var email = String(config.contactEmail || "").trim();
    document.querySelectorAll("[data-email-link]").forEach(function (a) {
      if (!email) { (a.closest("li") || a).hidden = true; return; }
      var q = a.getAttribute("href") || ""; q = q.indexOf("?") >= 0 ? q.slice(q.indexOf("?")) : "";
      a.href = "mailto:" + email + q;
      var t = a.querySelector("[data-email-text]"); if (t) t.textContent = email;
    });
    var year = document.querySelectorAll("[data-year]");
    year.forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  GTA.esc = esc;
  GTA.icon = icon;
  GTA.loadProducts = loadProducts;
  GTA.card = card;
  GTA.productUrl = productUrl;
  GTA.priceLabel = priceLabel;

  initNav();
  initConfigLinks();

  // Homepage: featured products.
  var featured = document.getElementById("featured-grid");
  if (featured) {
    loadProducts().then(function (data) {
      var list = data.products.filter(function (p) { return p.featured; }).slice(0, 6);
      featured.innerHTML = list.map(function (p) { return card(p, data); }).join("");
      featured.setAttribute("aria-busy", "false");
    }).catch(function () {
      featured.innerHTML = '<p class="notice">Journals couldn\'t load right now. <a href="explore.html">See them all on the Explore page</a>.</p>';
    });
  }
})();
