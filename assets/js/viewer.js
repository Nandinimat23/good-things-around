/*
 * Good Things Around: preview viewer (shared)
 * GTA.openViewer(product, startIndex, source) opens a page-by-page preview of a journal.
 * Used on product pages, product cards and the showroom. Fires the demo_open event.
 */
(function () {
  "use strict";
  var GTA = (window.GTA = window.GTA || {});
  var dlg, img, cap, counter, title, thumbs, idx = 0, list = [];

  function build() {
    dlg = document.getElementById("viewer");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "viewer"; dlg.id = "viewer"; dlg.setAttribute("aria-labelledby", "viewer-title");
      dlg.innerHTML =
        '<div class="viewer-inner">' +
          '<div class="viewer-top"><h2 id="viewer-title">Preview</h2>' +
          '<form method="dialog"><button class="close-btn" aria-label="Close preview">&times;</button></form></div>' +
          '<div class="viewer-stage"><img class="viewer-img" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="">' +
          '<button type="button" class="viewer-nav viewer-prev" aria-label="Previous page">&larr;</button>' +
          '<button type="button" class="viewer-nav viewer-next" aria-label="Next page">&rarr;</button></div>' +
          '<div class="viewer-meta"><p class="viewer-caption" aria-live="polite" style="margin:0"></p><span class="viewer-count"></span></div>' +
          '<ul class="viewer-thumbs" aria-label="Preview pages"></ul>' +
          '<p class="viewer-note">Tip: use the arrow keys or swipe to turn pages.</p>' +
        "</div>";
      document.body.appendChild(dlg);
    }
    img = dlg.querySelector(".viewer-img");
    cap = dlg.querySelector(".viewer-caption");
    counter = dlg.querySelector(".viewer-count");
    title = dlg.querySelector("#viewer-title");
    thumbs = dlg.querySelector(".viewer-thumbs");

    dlg.querySelector(".viewer-prev").addEventListener("click", function () { show(idx - 1); });
    dlg.querySelector(".viewer-next").addEventListener("click", function () { show(idx + 1); });
    thumbs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-goto]"); if (b) show(parseInt(b.getAttribute("data-goto"), 10));
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { show(idx + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { show(idx - 1); e.preventDefault(); }
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { document.body.classList.remove("no-scroll"); });
    var x0 = null;
    img.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    img.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  function show(i) {
    idx = (i + list.length) % list.length;
    img.src = list[idx].src;
    img.alt = list[idx].alt || "";
    cap.textContent = list[idx].alt || "";
    counter.textContent = (idx + 1) + " / " + list.length;
    thumbs.querySelectorAll("button").forEach(function (b, j) {
      b.setAttribute("aria-current", j === idx ? "true" : "false");
      if (j === idx && dlg.open) b.scrollIntoView({ block: "nearest", inline: "center" });
    });
    var next = new Image(); next.src = list[(idx + 1) % list.length].src;
  }

  GTA.openViewer = function (p, start, source) {
    if (!p || !p.previews || !p.previews.length) return;
    if (!dlg) build();
    list = p.previews;
    title.textContent = p.name + (p.placeholder ? " (placeholder pages)" : "");
    thumbs.innerHTML = list.map(function (pr, i) {
      return '<li><button type="button" data-goto="' + i + '" aria-label="Page ' + (i + 1) + '"><img src="' + GTA.esc(pr.src) + '" alt="" loading="lazy"></button></li>';
    }).join("");
    start = Math.max(0, Math.min(list.length - 1, start || 0));
    show(start);
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    document.body.classList.add("no-scroll");
    GTA.track("demo_open", Object.assign(GTA.productParams(p), {
      preview_count: list.length, start_page: start + 1, open_source: source || "button", is_placeholder: !!p.placeholder
    }));
  };

  // Any [data-preview-id] button opens that product's preview (product cards, showroom).
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-preview-id]");
    if (!b || !GTA.loadProducts) return;
    e.preventDefault();
    GTA.loadProducts().then(function (data) {
      var p = data.products.find(function (x) { return x.id === b.getAttribute("data-preview-id"); });
      GTA.openViewer(p, 0, b.getAttribute("data-preview-source") || "card");
    });
  });
})();
