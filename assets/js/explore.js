/*
 * Good Things Around: Explore page (product grid + category filters)
 * Categories and products both come from data/products.json.
 */
(function () {
  "use strict";
  var GTA = window.GTA;
  var grid = document.getElementById("product-grid");
  var filters = document.getElementById("filters");
  var status = document.getElementById("result-status");
  if (!grid || !filters) return;

  var params = new URLSearchParams(location.search);
  var current = params.get("category") || "all";

  GTA.loadProducts().then(function (data) {
    var valid = data.categories.some(function (c) { return c.id === current; });
    if (!valid) current = "all";

    function count(id) {
      return data.products.filter(function (p) { return id === "all" || p.category === id; }).length;
    }

    var chips = [{ id: "all", name: "All journals" }].concat(
      data.categories.filter(function (c) { return count(c.id) > 0; })
    );

    filters.innerHTML = chips.map(function (c) {
      return '<button type="button" class="chip" data-category="' + GTA.esc(c.id) + '" aria-pressed="' + (c.id === current) + '">' +
        GTA.esc(c.name) + ' <span class="chip-count">' + count(c.id) + "</span></button>";
    }).join("");

    function render(fromUser) {
      var list = data.products.filter(function (p) { return current === "all" || p.category === current; });
      grid.innerHTML = list.map(function (p) { return GTA.card(p, data); }).join("") ||
        '<p class="notice">Nothing here yet. New good things are on the way.</p>';
      grid.setAttribute("aria-busy", "false");

      var catName = current === "all" ? "All journals" : data.categoryName(current);
      var cat = data.categories.find(function (c) { return c.id === current; });
      document.getElementById("filter-desc").textContent = cat ? cat.description : "Every journal in the studio, free to preview and download.";
      status.textContent = "Showing " + list.length + " " + (list.length === 1 ? "journal" : "journals") + (current === "all" ? "" : " in " + catName) + ".";

      filters.querySelectorAll(".chip").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-category") === current));
      });

      GTA.track("view_collection", {
        collection_name: "digital-journals",
        filter_category: current,
        item_count: list.length,
        trigger: fromUser ? "filter" : "page_load"
      });
    }

    filters.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      var next = btn.getAttribute("data-category");
      if (next === current) return;
      current = next;
      var url = new URL(location.href);
      if (current === "all") url.searchParams.delete("category"); else url.searchParams.set("category", current);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      render(true);
    });

    render(false);
  }).catch(function () {
    grid.setAttribute("aria-busy", "false");
    grid.innerHTML = '<p class="notice">Sorry, the journals couldn\'t load. Please refresh the page.</p>';
  });
})();
