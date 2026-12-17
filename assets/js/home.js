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
  var st = { cat: D.categories[0].id, svc: 0, size: D.categories[0].items[0].default || 0, day: "tomorrow", time: document.querySelector("#timePills .choice.is-on").getAttribute("data-time") };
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
    var d = b.getAttribute("data-day");
    if (d === "pick") { if (dateInput.value) { st.day = "pick"; markDay(); } openPicker(); return; }
    st.day = d; markDay();
  });
  $("#timePills").addEventListener("click", function (e) {
    var b = e.target.closest(".choice"); if (!b) return;
    $$("#timePills .choice").forEach(function (x) { x.classList.toggle("is-on", x === b); });
    st.time = b.getAttribute("data-time");
  });

  /* Pick Date opens the browser's calendar, so the card never grows, and
     the chosen date then shows on the button. On a mouse, the button opens
     it with showPicker. On a phone, the real date box sits invisibly over
     the button (see .pick-input in home.css), because iPhones ignore
     showPicker: the tap lands on it and opens the phone's date wheel.
     Pick Date only lights up once a date is chosen. */
  var dateInput = $("#dateInput"), pickBtn = $("#pickBtn");
  var today = new Date();
  dateInput.min = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  if (!dateInput.showPicker) $("#pickDate").classList.add("pick-native");
  function openPicker() {
    if (dateInput.showPicker) { try { dateInput.showPicker(); } catch (err) { dateInput.focus(); } }
    else dateInput.focus();
  }
  function datePicked() {
    if (!dateInput.value) return;
    st.day = "pick"; markDay();
    pickBtn.textContent = dateText();
    $("#pickDate").classList.remove("has-error");
  }
  dateInput.addEventListener("change", datePicked);
  dateInput.addEventListener("input", datePicked);
  function dateText() {
    var d = new Date();
    if (st.day === "tomorrow") d.setDate(d.getDate() + 1);
    if (st.day === "pick") {
      if (!dateInput.value) return "";
      var p = dateInput.value.split("-"); d = new Date(+p[0], +p[1] - 1, +p[2]);
    }
    return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  }

  function isoDate() {
    var d = new Date();
    if (st.day === "tomorrow") d.setDate(d.getDate() + 1);
    if (st.day === "pick") return dateInput.value;
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  /* Send the booking to booking_api in _config.yml. Web3Forms (now) emails
     it to us and answers { success: true }. The Cloudflare Worker (later)
     answers { ref: "FMH-1234" } and must check the price against its own
     copy of services.yml. No booking_api, or a failed send, gives
     { confirmed: false } and the ticket offers WhatsApp and email instead. */
  function sendBooking(b, rows) {
    if (!D.bookingApi) return Promise.resolve({ confirmed: false });
    var body = b;
    if (/web3forms/.test(D.bookingApi)) {
      body = { access_key: D.bookingKey, subject: "New booking " + b.ref + ": " + b.service + ", " + b.when, from_name: "FixMyHome Perth website", botcheck: b.botcheck ? "on" : "" };
      rows.forEach(function (r) { body[r[0]] = r[1]; });
    }
    return fetch(D.bookingApi, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!(j.success || j.ref)) throw new Error(j.message || "failed"); return { confirmed: true, ref: j.ref }; })
      .catch(function () { return { confirmed: false, failed: true }; });
  }

  /* The booking chime is a small audio file (assets/audio/booking-chime.mp3,
     a rising three-note bell). An audio element plays on iPhones even with
     the ringer on silent, like a video does. iPhones only let it play later
     if it was first started by a tap, so unlockSound starts it muted on the
     Confirm tap and stops it straight away. */
  var snd = null;
  function unlockSound() {
    try {
      if (!snd) { snd = new Audio("/assets/audio/booking-chime.mp3"); snd.preload = "auto"; }
      snd.muted = true;
      var p = snd.play();
      if (p && p.then) p.then(function () { snd.pause(); snd.currentTime = 0; snd.muted = false; }).catch(function () { snd.muted = false; });
      else { snd.pause(); snd.muted = false; }
    } catch (err) { snd = null; }
  }
  function chime() {
    try {
      if (snd) { snd.pause(); snd.muted = false; snd.currentTime = 0; snd.volume = 0.9; var p = snd.play(); if (p && p.catch) p.catch(function () {}); }
    } catch (err) { /* no sound is fine */ }
    if (navigator.vibrate) navigator.vibrate(12);
  }

  /* Swap form and ticket without the page jumping. The ticket keeps the
     form's height (up to one screen), so nothing below moves, then the
     page scrolls the ticket under the header only if it is out of view. */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function navH() { var h = document.querySelector(".header"); return h ? h.getBoundingClientRect().height : 64; }
  function barH() { var m = document.querySelector(".mbar"); return m && getComputedStyle(m).display !== "none" ? m.getBoundingClientRect().height : 0; }
  function bringIntoView(el) {
    var r = el.getBoundingClientRect(), top = navH() + 12;
    if (r.top >= navH() && r.bottom <= window.innerHeight - barH()) return;
    window.scrollTo({ top: window.scrollY + r.top - top, behavior: reduce ? "instant" : "smooth" });
  }
  function swap(showTicket) {
    var form = $("#bookingForm"), card = $("#confirmCard");
    if (showTicket) {
      var room = window.innerHeight - navH() - barH() - 24, formBottom = form.getBoundingClientRect().bottom;
      card.style.minHeight = ""; form.hidden = true; card.hidden = false;
      var r = card.getBoundingClientRect();
      /* The form's footer runs into the card's bottom padding; the ticket does not. */
      var pad = parseFloat(getComputedStyle(card.closest(".book")).paddingBottom) || 0;
      card.style.minHeight = Math.min(r.height + formBottom - pad - r.bottom, room) + "px";
      bringIntoView(card); $("#confirmTitle").focus({ preventScroll: true });
    } else {
      card.hidden = true; card.style.minHeight = ""; form.hidden = false;
      bringIntoView(form);
    }
  }

  $("#bookingForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#name").value.trim(), phone = $("#phone").value.trim(), area = $("#area").value.trim(), when = dateText(), ok = true;
    /* A mobile number is required: 04xx xxx xxx, or +61 4xx xxx xxx. */
    var digits = phone.replace(/\D/g, "").replace(/^61/, "0");
    [["#f-name", !!name], ["#f-phone", /^04\d{8}$/.test(digits)], ["#f-area", !!area], ["#pickDate", st.day !== "pick" || !!when]]
      .forEach(function (r) { $(r[0]).classList.toggle("has-error", !r[1]); if (!r[1]) ok = false; });
    if (!ok) { var bad = $(".book-form .has-error input, .book-form .has-error button"); if (bad) bad.focus(); return; }
    var s = svc(), o = s.options[st.size], btn = $(".btn-submit");
    var ref = "FMH-" + Math.floor(1000 + Math.random() * 9000);
    var rows = [["Service", s.name], [s.option_label, o.label], ["When", when + ", " + st.time], ["Suburb", area], ["Name", name], ["Mobile", phone]];
    var all = [["Reference", ref]].concat(rows, [["Total", money(o.price)]]);
    var booking = { ref: ref, service_id: s.id, service: s.name, option: o.label, price: o.price, date: isoDate(), when: when, slot: st.time, name: name, phone: phone, suburb: area, botcheck: $("#botcheck").checked };
    btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.classList.add("is-sending");
    unlockSound();
    var started = Date.now();
    /* The fill runs at least 0.7s so it reads as progress, then snaps to
       full before the ticket swaps in. */
    /* Timeline: the fill runs at least 0.7s so it reads as progress. On
       success it snaps to full, the label lifts away, a tick draws on the
       button with the chime, then the ticket swaps in. On failure it just
       fills and the ticket offers WhatsApp and email. */
    function wait(ms) { return new Promise(function (done) { setTimeout(done, reduce ? Math.min(ms, 150) : ms); }); }
    sendBooking(booking, all).then(function (res) {
      return wait(Math.max(0, 700 - (Date.now() - started))).then(function () {
        if (!res.confirmed) { btn.classList.add("is-full"); return wait(260); }
        btn.classList.add("is-done");
        setTimeout(chime, reduce ? 0 : 120);
        return wait(650);
      }).then(function () { return res; });
    }).then(function (res) {
      btn.disabled = false; btn.removeAttribute("aria-busy"); btn.classList.remove("is-sending", "is-done", "is-full");
      if (res.ref) { ref = res.ref; all[0][1] = ref; }
      var ok = res.confirmed;
      $("#confirmRef").textContent = ref;
      $("#confirmTotal").textContent = money(o.price);
      $("#confirmList").innerHTML = rows.slice(0, 5).map(function (r) {
        return '<div class="ticket-row"><dt class="ticket-dt">' + esc(r[0]) + '</dt><dd class="ticket-dd">' + esc(r[1]) + "</dd></div>";
      }).join("");
      var text = all.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
      $("#confirmWa").href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent((ok ? "Hi FixMyHome, a question about my booking:\n" : "Hi FixMyHome, I'd like to book:\n") + text);
      $("#confirmEmail").href = "mailto:" + D.email + "?subject=" + encodeURIComponent("Booking " + ref) + "&body=" + encodeURIComponent("Hi FixMyHome, I'd like to book:\n" + text);
      $("#confirmTitle").textContent = ok ? "You're booked in" : "Almost booked";
      $("#confirmSub").textContent = ok
        ? "We've got your booking and we'll text you to confirm. Keep your reference handy."
        : res.failed
          ? "We couldn't send your booking just now. Send it to us on WhatsApp or by email and we'll confirm your slot."
          : "Send it to us on WhatsApp or by email and we'll confirm your slot.";
      $("#confirmWaText").textContent = ok ? "Questions? WhatsApp us" : "Send to WhatsApp";
      $("#confirmWa").classList.toggle("btn-green", !ok);
      $("#confirmWa").classList.toggle("btn-line", ok);
      $("#confirmEmail").hidden = ok;
      $("#editBooking").hidden = !ok;
      $("#editBooking").textContent = ok ? "Book another job" : "Change booking";
      $("#confirmCard").classList.toggle("is-confirmed", ok);
      swap(true);
    });
  });
  /* Book another job keeps the name, mobile and suburb, so a second
     booking is quick. */
  $("#editBooking").addEventListener("click", function () { swap(false); });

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
