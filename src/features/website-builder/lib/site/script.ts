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

  /* share today's photo: the phone's share sheet (Instagram, WhatsApp…) with the photo itself,
     else a WhatsApp message with a link to this site */
  var pageUrl = location.href.split("#")[0].replace(/[?&]embed\\b/, "");
  var shareText = (cfg.couple || "We") + " are getting married! See today's photo: " + pageUrl;
  var openWa = function () { window.open("https://wa.me/?text=" + encodeURIComponent(shareText), "_blank", "noopener"); };
  var todaysPic = function () { var f = potd && $$(".potd-pic", potd).filter(function (p) { return !p.hidden; })[0]; return f && $("img", f); };
  /* the photo as a file: decoded from the page when it's embedded, else redrawn from the image on screen */
  var photoFile = function (im) {
    var src = im.currentSrc || im.src;
    var m = /^data:(image\\/[a-z+]+);base64,(.*)$/i.exec(src);
    if (m) {
      var bin = atob(m[2]), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return Promise.resolve(new File([bytes], "pic-of-the-day." + (m[1].split("/")[1] || "jpg"), { type: m[1] }));
    }
    /* our own photos are WebP, which Instagram won't take: redraw them as JPEG */
    return (im.decode ? im.decode() : Promise.resolve()).then(function () {
      var c = document.createElement("canvas");
      c.width = im.naturalWidth; c.height = im.naturalHeight;
      c.getContext("2d").drawImage(im, 0, 0);
      return new Promise(function (res, rej) {
        c.toBlob(function (b) { if (b) res(new File([b], "pic-of-the-day.jpg", { type: "image/jpeg" })); else rej(new Error("no image")); }, "image/jpeg", 0.92);
      });
    });
  };
  /* phones can hand the photo itself to the share sheet; most computers can't */
  var canSharePhoto = false;
  try { canSharePhoto = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File([""], "p.jpg", { type: "image/jpeg" })] })); } catch (e) {}
  var sharePhoto = function (btn) {
    var im = todaysPic();
    if (!canSharePhoto || !im) { openWa(); return; }
    btn.disabled = true;
    photoFile(im).then(function (file) {
      return navigator.share({ files: [file], text: shareText });
    }).catch(function (err) {
      if (err && err.name === "AbortError") return; /* they closed the share sheet */
      return navigator.share({ title: document.title, text: shareText, url: pageUrl }).catch(function () {});
    }).then(function () { btn.disabled = false; });
  };
  var shareBtn = $("[data-potd-share]"), waBtn = $("[data-potd-wa]");
  /* Instagram only takes photos from the share sheet: no photo sharing here, no Instagram icon */
  if (shareBtn && !canSharePhoto) shareBtn.hidden = true;
  if (shareBtn) shareBtn.addEventListener("click", function () { sharePhoto(shareBtn); });
  /* WhatsApp: the photo on phones, a message with the link elsewhere */
  if (waBtn) waBtn.addEventListener("click", function () { sharePhoto(waBtn); });

  /* photos are for viewing here only: no "save image" menu, no dragging them out */
  document.addEventListener("contextmenu", function (ev) { if (ev.target.tagName === "IMG") ev.preventDefault(); });
  document.addEventListener("dragstart", function (ev) { if (ev.target.tagName === "IMG") ev.preventDefault(); });
  document.addEventListener("copy", function (ev) {
    var sel = window.getSelection && getSelection();
    if (sel && sel.rangeCount && sel.getRangeAt(0).cloneContents().querySelector("img")) ev.preventDefault();
  });

  /* event day tabs */
  $$(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".day").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-panel") === b.getAttribute("data-day")); });
    });
  });

  /* photo stacks: "Next", a swipe or the arrow keys send the top card to the back */
  $$("[data-stack]").forEach(function (st) {
    var cards = $$(".stack-card", st), n = cards.length, top = 0, busy = false;
    var place = function () {
      cards.forEach(function (c, i) { c.setAttribute("data-pos", String(Math.min((i - top + n) % n, 4))); c.style.transform = ""; });
    };
    var go = function (dir) {
      if (busy) return;
      if (dir < 0 || reduce) { top = (top + dir + n) % n; place(); return; }
      busy = true;
      var leaving = cards[top];
      leaving.style.transform = "";
      leaving.classList.add("leaving");
      setTimeout(function () {
        leaving.classList.add("drag");
        top = (top + 1) % n; place();
        leaving.classList.remove("leaving");
        leaving.offsetWidth; /* commit the jump to the back before animating again */
        leaving.classList.remove("drag");
        busy = false;
      }, 380);
    };
    st.addEventListener("click", function (ev) {
      if (ev.target.closest(".stack-next")) { ev.stopPropagation(); go(1); }
    });
    /* swipe: drag the top card, let go past 60px to move on */
    var x0 = null, dx = 0, moved = false;
    st.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest("button")) return;
      x0 = ev.clientX; dx = 0; moved = false;
    });
    st.addEventListener("pointermove", function (ev) {
      if (x0 === null) return;
      dx = ev.clientX - x0;
      if (Math.abs(dx) > 8) {
        /* capture only once it is a drag, so a plain tap still reaches the photo */
        if (!moved) { try { st.setPointerCapture(ev.pointerId); } catch (e) { /* not supported */ } }
        moved = true; cards[top].classList.add("drag"); cards[top].style.transform = "translateX(" + dx + "px) rotate(" + dx / 20 + "deg)"; }
    });
    var end = function () {
      if (x0 === null) return;
      x0 = null;
      cards[top].classList.remove("drag");
      if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); else cards[top].style.transform = "";
    };
    st.addEventListener("pointerup", end);
    st.addEventListener("pointercancel", end);
    st.addEventListener("pointerleave", end);
    /* a swipe is not a tap: keep it from opening the photo viewer */
    st.addEventListener("click", function (ev) { if (moved) { ev.stopPropagation(); moved = false; } }, true);
    st.tabIndex = 0;
    st.setAttribute("aria-label", "Photo stack, use the arrow keys to browse");
    st.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight") go(1);
      if (ev.key === "ArrowLeft") go(-1);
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
