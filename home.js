(function () {
  var D = window.FMH;
  if (!D) return;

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
    bug: '<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M4 10h4M16 10h4M4 16h4M16 16h4M10 4l1 2M14 4l-1 2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    camera: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>'
  };
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function money(n) { return "$" + Number(n).toLocaleString("en-AU"); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  $$(".icon-box[data-icon]").forEach(function (el) {
    var p = ICONS[el.getAttribute("data-icon")];
    if (p) el.innerHTML = '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>";
  });

  var allServices = {};
  D.categories.forEach(function (c) { c.items.forEach(function (s) { allServices[s.id] = s; }); });

  /* ---------- booking card ---------- */
  var st = { cat: D.categories[0].id, svc: 0, size: D.categories[0].items[0].default || 0, day: "tomorrow", time: "Morning (8am to 12pm)" };
  function cat() { return D.categories.filter(function (c) { return c.id === st.cat; })[0]; }
  function svc() { return cat().items[st.svc]; }

  function perthHour() {
    try { return Number(new Intl.DateTimeFormat("en-AU", { hour: "numeric", hour12: false, timeZone: "Australia/Perth" }).format(new Date())); }
    catch (e) { return new Date().getHours(); }
  }
  var todayBtn = $('#dayPills [data-day="today"]');
  if (perthHour() >= D.todayCutoff) { todayBtn.hidden = true; } else { st.day = "today"; }
  function markDay() {
    $$("#dayPills .choice").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-day") === st.day); });
    $("#pickDate").classList.toggle("is-open", st.day === "pick");
  }

  function renderBook() {
    $("#catTabs").innerHTML = D.categories.map(function (c) {
      return '<button type="button" class="tab' + (c.id === st.cat ? " is-on" : "") + '" data-cat="' + c.id + '">' + esc(c.name) + "</button>";
    }).join("");
    $("#servicePills").innerHTML = cat().items.map(function (s, i) {
      return '<button type="button" class="choice' + (i === st.svc ? " is-on" : "") + '" data-i="' + i + '">' + esc(s.name) + "</button>";
    }).join("");
    var s = svc();
    if (st.size >= s.options.length) st.size = 0;
    $("#sizeLabel").textContent = s.option_label;
    $("#sizePills").innerHTML = s.options.map(function (o, i) {
      return '<button type="button" class="choice' + (i === st.size ? " is-on" : "") + '" data-i="' + i + '">' + esc(o.label) + "</button>";
    }).join("");
    $("#total").textContent = money(s.options[st.size].price);
  }
  function pick(catId, svcId) {
    st.cat = catId;
    st.svc = Math.max(0, cat().items.map(function (s) { return s.id; }).indexOf(svcId));
    st.size = svc().default || 0;
    renderBook();
  }

  $("#catTabs").addEventListener("click", function (e) {
    var b = e.target.closest(".tab"); if (!b) return;
    st.cat = b.getAttribute("data-cat"); st.svc = 0; st.size = svc().default || 0; renderBook();
  });
  $("#servicePills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    st.svc = Number(b.getAttribute("data-i")); st.size = svc().default || 0; renderBook();
  });
  $("#sizePills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    st.size = Number(b.getAttribute("data-i")); renderBook();
  });
  $("#dayPills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    st.day = b.getAttribute("data-day"); markDay();
  });
  $("#timePills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    $$("#timePills .choice").forEach(function (x) { x.classList.toggle("is-on", x === b); });
    st.time = b.getAttribute("data-time");
  });

  var dateInput = $("#dateInput");
  dateInput.min = new Date().toISOString().split("T")[0];
  function dateText() {
    var d = new Date();
    if (st.day === "tomorrow") d.setDate(d.getDate() + 1);
    if (st.day === "pick") {
      if (!dateInput.value) return "";
      var p = dateInput.value.split("-"); d = new Date(+p[0], +p[1] - 1, +p[2]);
    }
    return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  }

  $("#bookingForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#name").value.trim(), phone = $("#phone").value.trim(), area = $("#area").value, when = dateText(), ok = true;
    [["#f-name", !!name], ["#f-phone", phone.replace(/\D/g, "").length >= 9], ["#f-area", !!area], ["#pickDate", st.day !== "pick" || !!when]]
      .forEach(function (r) { $(r[0]).classList.toggle("has-error", !r[1]); if (!r[1]) ok = false; });
    if (!ok) return;
    var s = svc(), o = s.options[st.size];
    var ref = "FMH-" + Math.floor(1000 + Math.random() * 9000);
    var rows = [["Reference", ref], ["Service", s.name], [s.option_label, o.label], ["When", when + ", " + st.time], ["Suburb", area], ["Name", name], ["Total", money(o.price)]];
    $("#confirmList").innerHTML = rows.map(function (r) { return '<dt class="confirm-dt">' + esc(r[0]) + '</dt><dd class="confirm-dd">' + esc(r[1]) + "</dd>"; }).join("");
    var msg = "Hi FixMyHome, I just booked:\n" + rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
    $("#confirmWa").href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(msg);
    $("#bookingForm").hidden = true; $("#confirmCard").hidden = false;
    /* PLACEHOLDER: send the booking to the booking backend here once it is built. */
  });
  $("#editBooking").addEventListener("click", function () { $("#confirmCard").hidden = true; $("#bookingForm").hidden = false; });

  /* ---------- services grid tabs ---------- */
  $("#gridTabs").addEventListener("click", function (e) {
    var b = e.target.closest(".tab"); if (!b) return;
    var id = b.getAttribute("data-tab");
    $$("#gridTabs .tab").forEach(function (x) { x.classList.toggle("is-on", x === b); });
    $$("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== id; });
  });
  $$("[data-book]").forEach(function (b) {
    b.addEventListener("click", function () {
      var p = b.getAttribute("data-book").split("|");
      pick(p[0], p[1]);
      $("#book").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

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

  markDay(); renderBook(); renderBundle();
})();
