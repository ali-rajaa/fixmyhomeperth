/* site.js  every page.
   Line icons, the homepage Book online / Free quote box, the Book Online,
   Get a Free Quote and Book This Service buttons, the quote form, and the
   bundle builder on pages that have one (#bundleOptions plus window.FMH). */
(function () {
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    sparkle: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18 15l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>',
    box: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
    aircon: '<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M6 10h12"/><path d="M8 16c0 1.5-1 2-1 3M12 16c0 1.5-1 2-1 3M16 16c0 1.5-1 2-1 3"/>',
    oven: '<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="9" width="10" height="8" rx="1"/>',
    carpet: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M3 14h18"/>',
    gutter: '<path d="M3 8h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M17 14v6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    window: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 12h16"/>',
    pool: '<path d="M2 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M2 20c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M8 13V5a2 2 0 0 1 4 0M16 13V5a2 2 0 0 0-4 0"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    wall: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M9 4v8M15 12v8"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
    frame: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4"/>',
    door: '<rect x="6" y="3" width="12" height="18" rx="1"/><path d="M15 12h.01"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    camera: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>'
  };
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function money(n) { return "$" + Number(n).toLocaleString("en-AU"); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Contact details for the quote form, from data attributes on <body>. */
  var D_WA = document.body.getAttribute("data-wa"), D_EMAIL = document.body.getAttribute("data-email");

  $$(".icon-box[data-icon], .icon-line[data-icon]").forEach(function (el) {
    var p = ICONS[el.getAttribute("data-icon")];
    if (p) el.innerHTML = '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>";
  });

  /* ---------- homepage box: Book online / Free quote tabs ---------- */
  var box = $("#book"), tabBook = $("#tab-book"), tabQuote = $("#tab-quote");
  function showTab(which) {
    if (!tabBook) return;
    var q = which === "quote";
    tabBook.classList.toggle("is-on", !q); tabBook.setAttribute("aria-selected", String(!q));
    tabQuote.classList.toggle("is-on", q); tabQuote.setAttribute("aria-selected", String(q));
    $("#panel-book").hidden = q; $("#quote").hidden = !q;
  }
  if (tabBook) {
    tabBook.addEventListener("click", function () { showTab("book"); });
    tabQuote.addEventListener("click", function () { showTab("quote"); });
    if (location.hash === "#quote") showTab("quote");
  }

  /* ---------- menu drawer (under 1024px) ----------
     Opens from the menu button. Closes on the X, the dimmed page, Escape,
     any link inside it, or when the window grows past 1023px. Focus stays
     inside while it is open and returns to the menu button after. */
  var drawer = $("#drawer"), menuBtn = $("#menuBtn"), scrim = $("#drawerScrim");
  function setDrawer(open, leaving) {
    if (!drawer || drawer.classList.contains("is-open") === open) return;
    drawer.classList.toggle("is-open", open);
    scrim.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("is-locked", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) drawer.querySelector(".drawer-close").focus();
    else if (!leaving) menuBtn.focus();
  }
  if (drawer && menuBtn) {
    menuBtn.addEventListener("click", function () { setDrawer(true); });
    $$("[data-drawer-close]").forEach(function (el) { el.addEventListener("click", function () { setDrawer(false); }); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setDrawer(false, true); });
    document.addEventListener("keydown", function (e) {
      if (!drawer.classList.contains("is-open")) return;
      if (e.key === "Escape") { setDrawer(false); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(drawer.querySelectorAll("a[href], button, summary"), function (el) { return el.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    var wide = window.matchMedia("(min-width: 1024px)");
    var onWide = function () { if (wide.matches) setDrawer(false, true); };
    if (wide.addEventListener) wide.addEventListener("change", onWide); else wide.addListener(onWide);
  }

  /* Book Online and Get a Free Quote: on the homepage, switch the box and
     scroll to it. Elsewhere the link goes to /#book or /#quote, or to this
     page's own quote form if it has one. */
  $$("[data-open]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var which = a.getAttribute("data-open");
      if (drawer && drawer.contains(a)) setDrawer(false, true);
      if (box) {
        e.preventDefault(); showTab(which);
        box.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", which === "quote" ? "#quote" : "#book");
        return;
      }
      var local = which === "quote" && $("#quoteForm");
      if (local) { e.preventDefault(); local.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });

  /* Book This Service: on the homepage, open the booking card on that service. */
  $$("[data-book]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!box || !window.FMHBooking) return;
      if (window.FMHBooking.select(a.getAttribute("data-book"))) {
        e.preventDefault(); showTab("book");
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- quote form ---------- */
  var qf = $("#quoteForm");
  if (qf) {
    var emailWrap = $("#q-f-email");
    qf.addEventListener("change", function (e) {
      if (e.target.name === "reply") emailWrap.hidden = e.target.value !== "Email";
      if (e.target.id === "q-photos") {
        var n = e.target.files ? e.target.files.length : 0, out = $("#q-photos-name");
        out.textContent = n ? n + " photo" + (n > 1 ? "s" : "") + " added" : "No photos added";
        out.classList.toggle("has-files", n > 0);
      }
    });
    qf.addEventListener("submit", function (e) {
      e.preventDefault();
      var reply = qf.querySelector('input[name="reply"]:checked').value;
      var v = { name: $("#q-name").value.trim(), phone: $("#q-phone").value.trim(), area: $("#q-area").value.trim(), job: $("#q-job").value.trim(), email: $("#q-email").value.trim() };
      var photos = $("#q-photos").files ? $("#q-photos").files.length : 0;
      var ok = true;
      [["#q-f-name", !!v.name],
       ["#q-f-phone", v.phone.replace(/\D/g, "").length >= 9],
       ["#q-f-area", !!v.area],
       ["#q-f-job", v.job.length >= 5],
       ["#q-f-email", reply !== "Email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)]
      ].forEach(function (r) { $(r[0]).classList.toggle("has-error", !r[1]); if (!r[1]) ok = false; });
      if (!ok) { var bad = qf.querySelector(".has-error .input"); if (bad) bad.focus(); return; }

      var lines = ["Hi FixMyHome, I'd like a free quote.", "Name: " + v.name, "Mobile: " + v.phone, "Suburb: " + v.area, "Job: " + v.job, "Reply by: " + reply + (reply === "Email" ? " (" + v.email + ")" : "")];
      if (photos) lines.push("I have " + photos + " photo" + (photos > 1 ? "s" : "") + " to send.");
      var msg = lines.join("\n");

      /* QUOTE BACKEND: when a form service or the booking Worker is ready,
         send v (and the photo files) to it here instead of building a link. */
      var send = $("#quoteSend");
      if (reply === "Email") {
        send.href = "mailto:" + D_EMAIL + "?subject=" + encodeURIComponent("Quote request: " + v.area) + "&body=" + encodeURIComponent(msg);
        send.textContent = "Send by email";
        $("#quoteDoneText").textContent = "Tap below to send your request by email" + (photos ? ", then attach your photos to it." : ".") + " We reply with a fixed price.";
      } else {
        send.href = "https://wa.me/" + D_WA + "?text=" + encodeURIComponent(msg);
        send.textContent = "Send on WhatsApp";
        $("#quoteDoneText").textContent = "Tap below to send your request on WhatsApp" + (photos ? ", then add your photos in the chat." : ".") + " We reply with a fixed price.";
      }
      qf.hidden = true; $("#quoteDone").hidden = false; send.focus();
    });
    $("#quoteEdit").addEventListener("click", function () { $("#quoteDone").hidden = true; qf.hidden = false; });
  }

  var D = window.FMH;
  if (!D || !$("#bundleOptions")) return;
  var allServices = {};
  D.categories.forEach(function (c) { c.items.forEach(function (s) { allServices[s.id] = s; }); });

  /* ---------- bundle builder ---------- */
  var B = D.bundle, chosen = {};
  B.items.forEach(function (it, i) { if (it.preselected) chosen[i] = true; });
  function bundleItem(it) {
    var s = allServices[it.service]; var o = s.options[it.option];
    return { label: s.name + ", " + o.label.toLowerCase(), price: o.price };
  }
  function renderBundle() {
    $("#bundleOptions").innerHTML = B.items.map(function (it, i) {
      var x = bundleItem(it), on = !!chosen[i];
      return '<button type="button" class="bundle-opt glass' + (on ? " is-on" : "") + '" data-i="' + i + '" aria-pressed="' + on + '"><span class="tick">' + (on ? "&#10003;" : "") + '</span><span class="bundle-label">' + esc(x.label) + '</span><span class="bundle-price">' + money(x.price) + "</span></button>";
    }).join("");
    var sel = B.items.filter(function (it, i) { return chosen[i]; }).map(bundleItem);
    var sub = sel.reduce(function (a, x) { return a + x.price; }, 0);
    var disc = sel.length >= B.min_items ? Math.round(sub * B.discount_percent / 100) : 0;
    $("#bundleLines").innerHTML = sel.length ? sel.map(function (x) { return '<div class="bundle-line"><span>' + esc(x.label) + "</span><span>" + money(x.price) + "</span></div>"; }).join("") : '<p class="book-note">Tick at least one item.</p>';
    $("#bundleSave").textContent = disc ? "You save " + money(disc) : "Add " + B.min_items + "+ items to save " + B.discount_percent + "%";
    $("#bundleTotal").textContent = money(sub - disc);
  }
  $("#bundleOptions").addEventListener("click", function (e) {
    var b = e.target.closest(".bundle-opt"); if (!b) return;
    var i = b.getAttribute("data-i"); chosen[i] = !chosen[i]; renderBundle();
  });

  renderBundle();
})();
