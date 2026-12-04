/*
 * Good Things Around: the journal showroom (homepage)
 * ---------------------------------------------------------------
 * A rendered desk scene with an iPad. The iPad screen is a normal web element,
 * fitted onto the rendered screen with a CSS perspective transform, so it can
 * show any journal's real pages. Journals come from data/products.json
 * (every product with "showroom": true, in file order).
 *
 * Analytics: showroom_select (a journal is chosen), demo_open (via the viewer).
 */
(function () {
  "use strict";
  var root = document.getElementById("showroom");
  if (!root || !window.GTA) return;
  var GTA = window.GTA, esc = GTA.esc;
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = function () { return reduceMQ.matches; };

  // Screen corners in the rendered images (top-left, top-right, bottom-right, bottom-left), in image pixels.
  // If you re-render the desk scene, update these numbers from the render script output.
  var SCENES = {
    wide: { w: 2560, h: 1440, c: [[929.12, 398.07], [1864.33, 429.13], [1915.07, 1014.12], [848.34, 973.70]] },
    tall: { w: 1200, h: 1500, c: [[172.25, 518.07], [967.02, 564.83], [967.73, 1092.81], [77.51, 1034.07]] }
  };
  var SW = 1432, SH = 1000; // the screen element's own size (iPad display ratio)

  var scene = root.querySelector(".sr-scene");
  var mover = root.querySelector(".sr-move");
  var photo = root.querySelector(".sr-photo");
  var screen = root.querySelector(".sr-screen");
  var pagesEl = root.querySelector(".sr-pages");
  var shelf = root.querySelector(".sr-shelf");
  var info = root.querySelector(".sr-info");
  var products = [], current = -1, pageIdx = 0, timer = null, visible = true;

  // ---- Perspective fit -----------------------------------------------------
  // Solve the 3x3 homography that maps the screen rectangle onto 4 points.
  function homography(w, h, pts) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], B = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = pts[i][0], v = pts[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
    }
    // Gaussian elimination
    for (var col = 0; col < 8; col++) {
      var piv = col;
      for (var r = col + 1; r < 8; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
      var t = A[col]; A[col] = A[piv]; A[piv] = t; t = B[col]; B[col] = B[piv]; B[piv] = t;
      for (r = 0; r < 8; r++) {
        if (r === col) continue;
        var f = A[r][col] / A[col][col];
        for (var k = col; k < 8; k++) A[r][k] -= f * A[col][k];
        B[r] -= f * B[col];
      }
    }
    var m = B.map(function (b, i) { return b / A[i][i]; });
    // matrix3d is column-major
    return "matrix3d(" + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].join(",") + ")";
  }

  function fitScreen() {
    if (!photo.naturalWidth) return;
    var kind = photo.naturalWidth / photo.naturalHeight > 1.2 ? "wide" : "tall";
    var s = SCENES[kind], k = photo.clientWidth / s.w;
    screen.style.width = SW + "px";
    screen.style.height = SH + "px";
    screen.style.transform = homography(SW, SH, s.c.map(function (p) { return [p[0] * k, p[1] * k]; }));
    scene.classList.add("is-fitted");
  }

  // ---- Screen pages ------------------------------------------------------
  function pageList(p) {
    var list = [{ src: p.screen || p.cover, alt: p.name + " cover page" }];
    (p.screenPages || [0, 1, 2]).forEach(function (i) { if (p.previews && p.previews[i]) list.push(p.previews[i]); });
    return list;
  }

  function showPage(src, alt, instant) {
    var next = document.createElement("img");
    next.className = "sr-page"; next.alt = alt || ""; next.decoding = "async";
    var old = pagesEl.querySelectorAll(".sr-page");
    var go = function () {
      pagesEl.appendChild(next);
      if (instant || reduce()) {
        next.classList.add("is-in");
        old.forEach(function (o) { o.remove(); });
        return;
      }
      requestAnimationFrame(function () {
        next.classList.add("is-entering");
        requestAnimationFrame(function () {
          next.classList.add("is-in");
          old.forEach(function (o) { o.classList.add("is-leaving"); });
        });
      });
      setTimeout(function () { old.forEach(function (o) { o.remove(); }); next.classList.remove("is-entering"); }, 900);
    };
    next.onload = go; next.onerror = go;
    next.src = src;
  }

  function tick() {
    var p = products[current]; if (!p) return;
    var list = pageList(p);
    pageIdx = (pageIdx + 1) % list.length;
    showPage(list[pageIdx].src, list[pageIdx].alt);
    var after = list[(pageIdx + 1) % list.length]; (new Image()).src = after.src;
  }
  function startCycle() {
    clearInterval(timer);
    if (reduce() || !visible) return;
    timer = setInterval(tick, 3400);
  }

  // ---- Selection -----------------------------------------------------------
  function flyToScreen(book) {
    if (reduce() || !book) return;
    var from = book.querySelector("img").getBoundingClientRect();
    var to = screen.getBoundingClientRect();
    if (!from.width || !to.width) return;
    var clone = book.querySelector("img").cloneNode();
    clone.className = "sr-fly"; clone.removeAttribute("loading");
    Object.assign(clone.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
    document.body.appendChild(clone);
    var dx = to.left + to.width / 2 - (from.left + from.width / 2);
    var dy = to.top + to.height / 2 - (from.top + from.height / 2);
    var sc = (to.height * 0.8) / from.height;
    var anim = clone.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: "translate(" + dx * 0.6 + "px," + (dy * 0.6 - 40) + "px) scale(" + (1 + (sc - 1) * 0.6) + ") rotate(-4deg)", opacity: 0.95, offset: 0.6 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ") rotate(-2deg)", opacity: 0 }
    ], { duration: 720, easing: "cubic-bezier(.2,.7,.2,1)" });
    anim.onfinish = function () { clone.remove(); };
  }

  function select(i, fromUser) {
    if (i === current || !products[i]) return;
    current = i; pageIdx = 0;
    var p = products[i];
    shelf.querySelectorAll(".sr-book").forEach(function (b, j) {
      b.setAttribute("aria-pressed", String(j === i));
    });
    root.style.setProperty("--sr-accent", p.accent || "#89977D");
    var url = GTA.productUrl(p);
    screen.href = url;
    [screen, info.querySelector(".sr-view")].forEach(function (el) {
      el.setAttribute("data-journal-id", p.id); el.setAttribute("data-journal-name", p.name);
    });
    screen.setAttribute("aria-label", "Open the " + p.name + " journal");

    info.classList.remove("is-in");
    void info.offsetWidth;
    info.querySelector(".sr-cat").textContent = (window.__gtaCats && window.__gtaCats(p.category)) || "";
    info.querySelector(".sr-name").textContent = p.name;
    info.querySelector(".sr-desc").textContent = p.shortDescription;
    info.querySelector(".sr-view").href = url;
    info.querySelector(".sr-view").setAttribute("aria-label", "View the " + p.name + " journal");
    info.querySelector(".sr-preview").setAttribute("data-preview-id", p.id);
    info.classList.add("is-in");

    if (fromUser) flyToScreen(shelf.querySelectorAll(".sr-book")[i]);
    var list = pageList(p);
    setTimeout(function () { showPage(list[0].src, list[0].alt, !fromUser); }, fromUser && !reduce() ? 380 : 0);
    (new Image()).src = list[1] ? list[1].src : list[0].src;
    startCycle();

    try { sessionStorage.setItem("gta_showroom", p.id); } catch (e) { /* ignore */ }
    if (fromUser) GTA.track("showroom_select", Object.assign(GTA.productParams(p), { position: i + 1 }));
  }

  // ---- Gentle camera movement (pointer / tilt parallax) -----------------------
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  function loop() {
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    root.style.setProperty("--px", cx.toFixed(4));
    root.style.setProperty("--py", cy.toFixed(4));
    raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(loop) : null;
  }
  function aim(x, y) {
    if (reduce()) return;
    tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y));
    if (!raf) raf = requestAnimationFrame(loop);
  }
  scene.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = scene.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
  });
  scene.addEventListener("pointerleave", function () { aim(0, 0); });
  window.addEventListener("deviceorientation", function (e) {
    if (e.gamma == null) return;
    aim(e.gamma / 25, (e.beta - 40) / 30);
  });

  // Pause page turning when the showroom is off screen or the tab is hidden.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) startCycle(); else clearInterval(timer);
    }, { threshold: 0.15 }).observe(scene);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) clearInterval(timer); else startCycle(); });
  reduceMQ.addEventListener && reduceMQ.addEventListener("change", function () { startCycle(); });

  // ---- Build -----------------------------------------------------------------
  GTA.loadProducts().then(function (data) {
    window.__gtaCats = data.categoryName;
    products = data.products.filter(function (p) { return p.showroom !== false; });
    if (!products.length) return;
    shelf.innerHTML = products.map(function (p, i) {
      return '<li><button type="button" class="sr-book" aria-pressed="false" data-index="' + i + '" style="--i:' + i + ";--accent:" + esc(p.accent || "#89977D") + '">' +
        '<img src="' + esc(p.cover) + '" alt="" width="760" height="1080"' + (i > 2 ? ' loading="lazy"' : "") + ">" +
        '<span class="sr-label" aria-hidden="true">' + esc(p.name) + "</span>" +
        '<span class="visually-hidden">Show ' + esc(p.name) + " on the iPad</span></button></li>";
    }).join("");
    shelf.addEventListener("click", function (e) {
      var b = e.target.closest(".sr-book"); if (!b) return;
      select(parseInt(b.getAttribute("data-index"), 10), true);
    });
    shelf.addEventListener("keydown", function (e) {
      var b = e.target.closest(".sr-book"); if (!b) return;
      var all = shelf.querySelectorAll(".sr-book"), i = parseInt(b.getAttribute("data-index"), 10), n = null;
      if (e.key === "ArrowRight") n = (i + 1) % all.length;
      if (e.key === "ArrowLeft") n = (i - 1 + all.length) % all.length;
      if (n !== null) { e.preventDefault(); all[n].focus(); select(n, true); }
    });

    var start = 0;
    try {
      var saved = sessionStorage.getItem("gta_showroom");
      var si = products.findIndex(function (p) { return p.id === saved; });
      if (si >= 0) start = si;
    } catch (e) { /* ignore */ }
    root.classList.add("is-ready");
    select(start, false);
  }).catch(function () { root.classList.add("is-static"); });

  if (photo.complete) fitScreen(); else photo.addEventListener("load", fitScreen);
  window.addEventListener("resize", fitScreen);
  if ("ResizeObserver" in window) new ResizeObserver(fitScreen).observe(photo);
})();
