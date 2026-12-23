/**
 * Plain JavaScript that runs inside a generated wedding site (no framework, no build step).
 * Reads its settings from the <script id="site-data"> JSON block.
 */
export const SITE_SCRIPT = `
(function () {
  var cfg = JSON.parse(document.getElementById("site-data").textContent);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* In-page links (menu, RSVP button) scroll here instead of navigating.
     Inside the studio preview a "#events" link would otherwise load the studio's own
     address in the frame, which isn't signed in and shows the login page. */
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    ev.preventDefault();
    var el = id ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    try { if (id && !cfg.preview) history.replaceState(null, "", "#" + id); } catch (e) { /* sandboxed */ }
  });

  /* opening invitation: skipped in previews and after the first visit */
  var invite = $("#invite");
  var embed = cfg.preview || /[?&]embed\\b/.test(location.search);
  var seen = false;
  try { seen = sessionStorage.getItem("opened:" + cfg.key) === "1"; } catch (e) {}
  if (invite) {
    if (embed || seen) { invite.remove(); }
    else {
      document.body.classList.add("locked");
      $("#open-invite").addEventListener("click", function () {
        invite.classList.add("gone");
        document.body.classList.remove("locked");
        try { sessionStorage.setItem("opened:" + cfg.key, "1"); } catch (e) {}
        setTimeout(function () { invite.remove(); }, 1000);
      });
    }
  }

  /* reveal on scroll */
  var rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* sticky menu: highlight the section on screen, keep the active link visible */
  var links = $$(".nav a");
  if (links.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("on", on);
          if (on && a.scrollIntoView) a.parentNode.scrollTo({ left: a.offsetLeft - 40, behavior: "smooth" });
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* floating RSVP button: shown after the hero, hidden while a form or the footer is on screen */
  var fab = $(".fab"), hero = $(".hero");
  if (fab && hero && "IntersectionObserver" in window) {
    var blockers = [hero].concat($$("form"), $$(".thanks"));
    var visibleCount = 0;
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var was = en.target.__vis === true;
        en.target.__vis = en.isIntersecting;
        if (en.isIntersecting && !was) visibleCount++;
        if (!en.isIntersecting && was) visibleCount--;
      });
      fab.classList.toggle("show", visibleCount === 0);
    });
    blockers.forEach(function (el) { fio.observe(el); });
  }

  /* countdown */
  var cd = $("#cd");
  if (cd && cfg.date) {
    var target = new Date(cfg.date + "T" + (cfg.time || "18:00"));
    var units = [[864e5, "Days"], [36e5, "Hours"], [6e4, "Minutes"], [1e3, "Seconds"]];
    var tick = function () {
      var left = Math.max(0, target - new Date());
      cd.innerHTML = units.map(function (u, i) {
        var v = i ? Math.floor((left % units[i - 1][0]) / u[0]) : Math.floor(left / u[0]);
        return "<div><b>" + v + "</b><small>" + u[1] + "</small></div>";
      }).join("");
    };
    tick(); setInterval(tick, 1000);
  }

  /* pic of the day: one photo a day, counting down to the wedding; gone after it */
  var potd = $("[data-potd]");
  if (potd) {
    var pics = $$(".potd-pic", potd), dots = $$(".potd-dots i", potd);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var wed = new Date(potd.getAttribute("data-potd") + "T00:00:00");
    var left = Math.round((wed - today) / 864e5);
    if (left < 0) {
      var potdSec = potd.closest("section"); if (potdSec) potdSec.hidden = true;
      var potdLink = $('.nav a[href="#picofday"]'); if (potdLink) potdLink.hidden = true;
    } else {
      // the first photo shows on the wedding day and 7, 14… days before; the last the day before
      var n = pics.length, show = (n - (left % n)) % n;
      pics.forEach(function (p, i) { p.hidden = i !== show; });
      dots.forEach(function (d, i) { d.classList.toggle("on", i === show); });
      $(".potd-when", potd).textContent = left === 0 ? "Today's the day!" : left === 1 ? "Tomorrow we say \u201cI do\u201d" : left + " days to go";
    }
  }

  /* event day tabs */
  $$(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".day").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-panel") === b.getAttribute("data-day")); });
    });
  });

  /* lightbox for every photo grid */
  var lb = $("#lightbox"), lbImg = lb && $("img", lb), group = [], idx = 0;
  var show = function (i) { idx = (i + group.length) % group.length; lbImg.src = group[idx].src; lbImg.alt = group[idx].alt; };
  $$("[data-gallery]").forEach(function (g) {
    var imgs = $$("img", g);
    imgs.forEach(function (im, i) {
      im.addEventListener("click", function () { group = imgs; show(i); lb.classList.add("open"); });
    });
  });
  if (lb) {
    $(".lb-close", lb).onclick = function () { lb.classList.remove("open"); };
    $(".lb-prev", lb).onclick = function () { show(idx - 1); };
    $(".lb-next", lb).onclick = function () { show(idx + 1); };
    lb.addEventListener("click", function (ev) { if (ev.target === lb) lb.classList.remove("open"); });
    document.addEventListener("keydown", function (ev) {
      if (!lb.classList.contains("open")) return;
      if (ev.key === "Escape") lb.classList.remove("open");
      if (ev.key === "ArrowLeft") show(idx - 1);
      if (ev.key === "ArrowRight") show(idx + 1);
    });
  }

  /* WhatsApp helpers for RSVP and wishes */
  var sendWa = function (text) {
    if (!cfg.wa) return;
    window.open("https://wa.me/" + cfg.wa + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  };
  var rsvp = $("#rsvp-form");
  if (rsvp) rsvp.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = new FormData(rsvp);
    var lines = [
      "RSVP for " + cfg.couple + "'s wedding",
      "Name: " + f.get("name"),
      "Reply: " + f.get("attending"),
      "Guests: " + f.get("guests"),
    ];
    var evs = f.getAll("events");
    if (evs.length) lines.push("Events: " + evs.join(", "));
    lines.push("Meal: " + f.get("meal"));
    if (f.get("note")) lines.push("Note: " + f.get("note"));
    sendWa(lines.join("\\n"));
  });
  var wish = $("#wish-form");
  if (wish) wish.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = new FormData(wish);
    sendWa("Wishes for " + cfg.couple + " from " + f.get("name") + ":\\n\\n" + f.get("wish"));
    wish.reset();
  });

  /* share: the phone's share sheet where available, otherwise WhatsApp */
  $$("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = location.href.split("#")[0].replace(/[?&]embed\b/, "");
      var text = cfg.couple + " are getting married! All the details are here:";
      if (navigator.share) { navigator.share({ title: document.title, text: text, url: url }).catch(function () {}); }
      else { window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener"); }
    });
  });

  /* copy UPI */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var value = b.getAttribute("data-copy");
      var fallback = function () {
        var t = document.createElement("textarea"); t.value = value; t.setAttribute("readonly", "");
        t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (e) {} t.remove();
      };
      if (navigator.clipboard) navigator.clipboard.writeText(value).catch(fallback); else fallback();
      b.textContent = "Copied ✓";
      setTimeout(function () { b.textContent = "Copy"; }, 1600);
    });
  });
})();
`;
