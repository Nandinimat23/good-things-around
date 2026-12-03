/*
 * Good Things Around: product page
 * One template (product.html?id=...) renders every product from data/products.json.
 *
 * Analytics events (kept separate on purpose):
 *   view_item         when the product page loads
 *   demo_open         when the preview viewer opens
 *   download_click    when "Download free PDF" is pressed (opens the download panel)
 *   download_request  when the actual PDF file link is pressed
 */
(function () {
  "use strict";
  var GTA = window.GTA;
  var root = document.getElementById("product-root");
  if (!root) return;
  var esc = GTA.esc, icon = GTA.icon;

  var id = new URLSearchParams(location.search).get("id");

  GTA.loadProducts().then(function (data) {
    var p = data.products.find(function (x) { return x.id === id; });
    if (!p) return notFound();
    render(p, data);
  }).catch(function () {
    root.setAttribute("aria-busy", "false");
    root.innerHTML = '<div class="container narrow page-pad"><p class="notice">Sorry, this journal couldn\'t load. Please refresh, or <a href="explore.html">browse all journals</a>.</p></div>';
  });

  function notFound() {
    document.title = "Journal not found · Good Things Around";
    root.setAttribute("aria-busy", "false");
    root.innerHTML =
      '<div class="container narrow page-pad center">' +
      '<p class="hand">oh dear…</p><h1>We couldn\'t find that journal</h1>' +
      '<p>It may have moved or been renamed.</p>' +
      '<p><a class="btn btn-primary" href="explore.html">See all journals</a></p></div>';
  }

  function setMeta(p, catName) {
    document.title = p.name + " · Free " + catName + " Digital Journal · Good Things Around";
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", p.shortDescription);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", p.name + " · Good Things Around");
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", p.shortDescription);

    var ld = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.shortDescription,
      image: new URL(p.cover, location.href).href,
      sku: p.id,
      category: catName,
      brand: { "@type": "Brand", name: "Good Things Around" }
    };
    if (!p.placeholder && p.free) {
      ld.offers = { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock", url: location.href };
    }
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  function render(p, data) {
    var catName = data.categoryName(p.category);
    setMeta(p, catName);
    var hasPdf = !!p.pdf && !p.placeholder;
    var previews = p.previews || [];

    var details = [];
    if (p.format) details.push(["Format", p.format]);
    if (p.pages) details.push(["Pages", p.pages]);
    if (p.fileSize) details.push(["File size", p.fileSize]);
    details.push(["Price", p.free ? "Free" : (p.price || "Coming soon")]);

    var related = data.products.filter(function (x) { return x.id !== p.id && x.category === p.category; })
      .concat(data.products.filter(function (x) { return x.id !== p.id && x.category !== p.category; }))
      .slice(0, 3);

    root.setAttribute("aria-busy", "false");
    root.innerHTML =
      '<div class="container page-pad">' +
        '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>' +
          '<li><a href="index.html">Home</a></li>' +
          '<li><a href="explore.html">Explore</a></li>' +
          '<li><a href="explore.html?category=' + encodeURIComponent(p.category) + '">' + esc(catName) + "</a></li>" +
          '<li aria-current="page">' + esc(p.name) + "</li></ol></nav>" +

        (p.placeholder ? '<p class="placeholder-banner" role="note">' + icon("sparkle", "icon") +
          " This journal is still being made. The cover and preview pages below are placeholders, and the PDF isn't available yet.</p>" : "") +

        '<div class="product">' +
          '<div class="product-media">' +
            '<button type="button" class="product-cover" data-open-demo="0" aria-label="Open preview pages of ' + esc(p.name) + '">' +
              '<span class="tape" aria-hidden="true"></span>' +
              '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt || p.name) + '" width="800" height="1000">' +
            "</button>" +
            '<svg class="doodle d-star" aria-hidden="true"><use href="assets/images/doodles.svg#sparkle"></use></svg>' +
            '<svg class="doodle d-flower" aria-hidden="true"><use href="assets/images/doodles.svg#flower"></use></svg>' +
          "</div>" +

          '<div class="product-info">' +
            '<p class="eyebrow">' + esc(catName) + " · Digital journal</p>" +
            "<h1>" + esc(p.name) + "</h1>" +
            '<p class="lede">' + esc(p.shortDescription) + "</p>" +
            '<p class="price-line"><span class="badge badge-free">' + (p.free ? "Free" : esc(p.price || "")) + "</span>" +
              (p.placeholder ? '<span class="badge badge-soon">Coming soon</span>' : '<span class="hand small">yours to keep</span>') + "</p>" +
            '<div class="actions">' +
              '<button type="button" class="btn btn-secondary" data-open-demo="0">' + icon("eye") + (p.placeholder ? " See placeholder pages" : " Preview pages") + "</button>" +
              (hasPdf
                ? '<button type="button" class="btn btn-primary" id="download-btn">' + icon("download") + " Download free PDF</button>"
                : '<button type="button" class="btn btn-primary" disabled aria-disabled="true">' + icon("download") + " Free PDF coming soon</button>") +
            "</div>" +
            '<div class="prose">' + (p.description || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>" +
            (p.features && p.features.length ? '<h2 class="h-small">What\'s inside</h2><ul class="ticks">' +
              p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
            '<dl class="details">' + details.map(function (d) { return "<div><dt>" + esc(d[0]) + "</dt><dd>" + esc(d[1]) + "</dd></div>"; }).join("") + "</dl>" +
          "</div>" +
        "</div>" +

        (previews.length ? '<section class="peek" aria-labelledby="peek-h">' +
          '<h2 id="peek-h">A little peek inside</h2>' +
          '<ul class="peek-strip" role="list">' + previews.map(function (pr, i) {
            return '<li><button type="button" data-open-demo="' + i + '" aria-label="Open preview ' + (i + 1) + " of " + previews.length + ": " + esc(pr.alt) + '">' +
              '<img src="' + esc(pr.src) + '" alt="" loading="lazy" width="700" height="504"></button></li>';
          }).join("") + "</ul></section>" : "") +

        (related.length ? '<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">You might also like</h2>' +
          '<div class="grid">' + related.map(function (r) { return GTA.card(r, data); }).join("") + "</div></section>" : "") +
      "</div>";

    GTA.track("view_item", Object.assign(GTA.productParams(p), { is_placeholder: !!p.placeholder }));

    initViewer(p, previews);
    if (hasPdf) initDownload(p);
  }

  // ---- Preview viewer (demo) ---------------------------------------------
  function initViewer(p, previews) {
    var dlg = document.getElementById("viewer");
    if (!dlg || !previews.length) return;
    var img = dlg.querySelector(".viewer-img");
    var cap = dlg.querySelector(".viewer-caption");
    var counter = dlg.querySelector(".viewer-count");
    var title = dlg.querySelector("#viewer-title");
    var thumbs = dlg.querySelector(".viewer-thumbs");
    var idx = 0;
    title.textContent = p.name + (p.placeholder ? " (placeholder pages)" : "");

    thumbs.innerHTML = previews.map(function (pr, i) {
      return '<li><button type="button" data-goto="' + i + '" aria-label="Page ' + (i + 1) + '"><img src="' + esc(pr.src) + '" alt="" loading="lazy"></button></li>';
    }).join("");

    function show(i) {
      idx = (i + previews.length) % previews.length;
      img.src = previews[idx].src;
      img.alt = previews[idx].alt || "";
      cap.textContent = previews[idx].alt || "";
      counter.textContent = (idx + 1) + " / " + previews.length;
      thumbs.querySelectorAll("button").forEach(function (b, j) {
        b.setAttribute("aria-current", j === idx ? "true" : "false");
        if (j === idx) b.scrollIntoView({ block: "nearest", inline: "center" });
      });
      // Warm up the next image.
      var next = new Image(); next.src = previews[(idx + 1) % previews.length].src;
    }

    function open(i, source) {
      show(i);
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.body.classList.add("no-scroll");
      GTA.track("demo_open", Object.assign(GTA.productParams(p), {
        preview_count: previews.length, start_page: i + 1, open_source: source, is_placeholder: !!p.placeholder
      }));
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-open-demo]");
      if (!b) return;
      var source = b.classList.contains("product-cover") ? "cover" : (b.closest(".peek-strip") ? "thumbnail" : "button");
      open(parseInt(b.getAttribute("data-open-demo"), 10) || 0, source);
    });
    dlg.querySelector(".viewer-prev").addEventListener("click", function () { show(idx - 1); });
    dlg.querySelector(".viewer-next").addEventListener("click", function () { show(idx + 1); });
    thumbs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-goto]"); if (b) show(parseInt(b.getAttribute("data-goto"), 10));
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { show(idx + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { show(idx - 1); e.preventDefault(); }
    });
    // Click on the dark backdrop closes.
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { document.body.classList.remove("no-scroll"); });

    // Swipe on touch screens.
    var x0 = null;
    img.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    img.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  // ---- Free download ---------------------------------------------------
  function initDownload(p) {
    var dlg = document.getElementById("download-dialog");
    var btn = document.getElementById("download-btn");
    if (!dlg || !btn) return;
    var fileName = p.pdf.split("/").pop();
    dlg.querySelector("#download-title").textContent = "Your free " + p.name;
    dlg.querySelector(".download-meta").textContent = [p.format, p.pages ? p.pages + " pages" : "", p.fileSize].filter(Boolean).join(" · ");
    var link = dlg.querySelector("#download-link");
    link.href = p.pdf;
    link.setAttribute("download", fileName);

    btn.addEventListener("click", function () {
      GTA.track("download_click", Object.assign(GTA.productParams(p), { file_available: true }));
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    });
    link.addEventListener("click", function () {
      GTA.track("download_request", Object.assign(GTA.productParams(p), {
        file_name: fileName, file_extension: "pdf", file_size: p.fileSize || undefined
      }));
      var thanks = dlg.querySelector(".download-thanks");
      thanks.hidden = false;
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
})();
