/* home.js  the homepage booking card. Its first state is rendered by
   Jekyll in index.html; this keeps it in step as the visitor chooses.
   /?service=<id>#book (the Select & Book links on /services) opens the
   card on that service. */
(function () {
  var D = window.FMH;
  if (!D || !document.getElementById("bookingForm")) return;

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function money(n) { return "$" + Number(n).toLocaleString("en-AU"); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- booking card ---------- */
  var st = { cat: D.categories[0].id, svc: 0, size: D.categories[0].items[0].default || 0, day: "tomorrow", time: "Morning (8am to 12pm)" };
  function cat() { return D.categories.filter(function (c) { return c.id === st.cat; })[0]; }
  function svc() { return cat().items[st.svc]; }

  function perthHour() {
    try { return Number(new Intl.DateTimeFormat("en-AU", { hour: "numeric", hour12: false, timeZone: "Australia/Perth" }).format(new Date())); }
    catch (e) { return new Date().getHours(); }
  }
  var todayBtn = $('#dayPills [data-day="today"]');
  if (perthHour() < D.todayCutoff) { todayBtn.hidden = false; st.day = "today"; $(".day-time").classList.add("has-today"); }
  function markDay() {
    $$("#dayPills .choice").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-day") === st.day); });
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
    if (st.day === "pick") openPicker();
  });
  $("#timePills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    $$("#timePills .choice").forEach(function (x) { x.classList.toggle("is-on", x === b); });
    st.time = b.getAttribute("data-time");
  });

  /* Pick Date opens the browser's calendar from the button itself, so the
     card never grows. The chosen date then shows on the button. Browsers
     without showPicker get the date box laid over the button instead. */
  var dateInput = $("#dateInput"), pickBtn = $("#pickBtn");
  dateInput.min = new Date().toISOString().split("T")[0];
  if (!dateInput.showPicker) $("#pickDate").classList.add("pick-native");
  function openPicker() {
    if (dateInput.showPicker) { try { dateInput.showPicker(); } catch (err) { dateInput.focus(); } }
    else dateInput.focus();
  }
  dateInput.addEventListener("change", function () {
    st.day = "pick"; markDay();
    pickBtn.textContent = dateInput.value ? dateText() : "Pick Date";
    $("#pickDate").classList.remove("has-error");
  });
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
    var name = $("#name").value.trim(), phone = $("#phone").value.trim(), area = $("#area").value.trim(), when = dateText(), ok = true;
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

  /* Open the card on one service by its services.yml id. site.js calls
     this for the Book This Service buttons on the homepage. */
  function selectService(id) {
    var found = false;
    D.categories.forEach(function (c) { c.items.forEach(function (s, i) { if (s.id === id) { st.cat = c.id; st.svc = i; st.size = s.default || 0; found = true; } }); });
    if (found) renderBook();
    return found;
  }
  window.FMHBooking = { select: selectService };

  var want = new URLSearchParams(location.search).get("service");
  markDay();
  if (!(want && selectService(want))) renderBook();
})();
