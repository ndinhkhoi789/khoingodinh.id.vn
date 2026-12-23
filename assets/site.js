/* ===================================================================
   khoingodinh.id.vn — shared behaviour for index.html and journey.html
   Everything here degrades: with JavaScript off, nothing is hidden and
   nothing is unreachable. Modules return early when their element is
   not on the page, so one file serves both pages.
   =================================================================== */

/* ---- 1. theme. The <head> script already set data-theme before paint,
         so there is no flash. This only wires the button. ---- */
(function () {
  var KEY = "khoi-site-theme";
  var btn = document.getElementById("theme-btn");
  if (!btn) return;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  var L = {
    vi: ["Chuyển sang nền tối", "Chuyển sang nền sáng"],
    en: ["Switch to dark mode", "Switch to light mode"],
    de: ["Zu dunklem Design wechseln", "Zu hellem Design wechseln"]
  };
  function dark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  function label() {
    var l = document.documentElement.getAttribute("data-ui") || "vi";
    btn.setAttribute("aria-label", (L[l] || L.vi)[dark() ? 1 : 0]);
  }
  function set(t, save) {
    document.documentElement.setAttribute("data-theme", t);
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    label();
  }
  btn.addEventListener("click", function () { set(dark() ? "light" : "dark", true); });
  if (mq.addEventListener) {
    mq.addEventListener("change", function (e) {
      var saved = null;
      try { saved = localStorage.getItem(KEY); } catch (err) {}
      if (!saved) set(e.matches ? "dark" : "light", false);   /* follow the system until the reader chooses */
    });
  }
  document.addEventListener("langchange", label);
  label();
})();

/* ---- 2. language, photo captions, copy button, WhatsApp number ---- */
(function () {
  var root = document.documentElement;
  var KEY = "khoi-site-lang";
  var btns = { vi: document.getElementById("b-vi"), en: document.getElementById("b-en"), de: document.getElementById("b-de") };

  /* The German on this site is Swiss Standard German: "ss" everywhere instead of the sharp s,
     which is how German is written in Switzerland. de-CH says so to browsers,
     search engines and screen readers. */
  var HTMLLANG = { vi: "vi", en: "en", de: "de-CH" };

  /* Photo captions: the alt text in the markup is Vietnamese (or an English place name).
     For EN/DE the alt text and the lightbox caption are swapped from this table.
     The alt text is also the accessible name of each photo button, so this keeps
     the gallery correctly labelled in whichever language is showing. */
  var ALT = {
    "Lễ tốt nghiệp Đại học Cần Thơ": ["Graduation ceremony, Can Tho University", "Abschlussfeier, Universität Can Tho"],
    "Nhận bằng tốt nghiệp, Đại học Cần Thơ": ["Receiving the degree, Can Tho University", "Übergabe der Abschlussurkunde, Universität Can Tho"],
    "Thụy Sĩ": ["Switzerland", "Schweiz"],
    "Greenfish AG, Thụy Sĩ": ["Greenfish AG, Switzerland", "Greenfish AG, Schweiz"],
    "Phụ sửa nhà, Thụy Sĩ": ["Helping with a renovation, Switzerland", "Mithilfe bei einer Renovierung, Schweiz"],
    "Trượt tuyết, Thụy Sĩ": ["Skiing, Switzerland", "Skifahren, Schweiz"],
    "Cân CaCO₃": ["Weighing CaCO₃", "CaCO₃ abwiegen"],
    "Tageswerte — bảng ghi số liệu hằng ngày": ["Tageswerte — the daily data sheet", "Tageswerte — Tabelle der täglichen Messwerte"],
    "Trại thực nghiệm nước lợ, Đại học Cần Thơ": ["Brackish Water Experimental Farm, Can Tho University", "Brackwasser-Versuchsanlage, Universität Can Tho"],
    "Tham quan C.P. Group, Bến Tre": ["Visit to C.P. Group, Bến Tre", "Besuch bei C.P. Group, Bến Tre"],
    "Chuyến đi thực tế trên sông": ["Field trip on the river", "Exkursion auf dem Fluss"],
    "Thu mẫu đáy ao": ["Collecting pond-bottom samples", "Entnahme von Proben vom Teichgrund"],
    "Bể nuôi ngoài trời, Long Mạnh": ["Outdoor culture tank, Long Mạnh", "Aussenbecken, Long Mạnh"],
    "Bữa cơm cùng cả trại, Long Mạnh": ["Dinner with the farm team, Long Mạnh", "Abendessen mit dem Team, Long Mạnh"],
    "Ngày thu hoạch tôm, Long Mạnh": ["Shrimp harvest day, Long Mạnh", "Garnelenernte, Long Mạnh"],
    "Ao nuôi lót bạt dưới mái lưới, Long Mạnh": ["Lined ponds under shade netting, Long Mạnh", "Folienteiche unter Schattennetz, Long Mạnh"],
    "Kiểm tra mẫu tôm, Long Mạnh": ["Checking a shrimp sample, Long Mạnh", "Garnelenprobe prüfen, Long Mạnh"],
    "Nuôi hàu": ["Oyster farming", "Austernzucht"],
    "Phòng thí nghiệm": ["Laboratory", "Labor"],
    "Thực địa": ["Fieldwork", "Feldarbeit"],
    "Giấy chứng nhận": ["Certificate", "Zertifikat"],
    "Giấy chứng nhận Giải Nhì, Aqua Hackathon 2025": ["Certificate: second place, Aqua Hackathon 2025", "Urkunde: zweiter Platz, Aqua Hackathon 2025"],
    "Giấy chứng nhận tham gia trại RUTS & UMT 2025": ["Certificate of participation, RUTS & UMT camp 2025", "Teilnahmebestätigung, RUTS & UMT Camp 2025"],
    "Giấy chứng nhận khóa tập huấn môi trường, 2023": ["Certificate, environmental training course, 2023", "Teilnahmebestätigung, Umweltschulung 2023"],
    "Giấy chứng nhận tham dự Tri-U 2023, Đại học Maejo": ["Certificate of participation, Tri-U 2023, Maejo University", "Teilnahmebestätigung, Tri-U 2023, Maejo-Universität"],
    "Trại quốc tế": ["International camp", "Internationales Camp"],
    "Hội thảo quốc tế": ["International seminar", "Internationales Seminar"],
    "Trao đổi quốc tế": ["International exchange", "Internationaler Austausch"],
    "Đại học Chiang Mai": ["Chiang Mai University", "Universität Chiang Mai"],
    "Thái Lan": ["Thailand", "Thailand"],
    "Đại hội Chi hội Sinh viên": ["Student Association branch congress", "Kongress des Studentenverbands (Ortsgruppe)"],
    "Đại hội Chi đoàn": ["Youth Union branch congress", "Kongress der Jugendverbands-Ortsgruppe"],
    "Hoạt động sinh viên": ["Student activities", "Studentische Aktivitäten"],
    "Allianz Arena, München": ["Allianz Arena, Munich", "Allianz Arena, München"],
    "Half marathon VPBank Đất Sen Hồng": ["Half marathon, VPBank Dat Sen Hong", "Halbmarathon, VPBank Dat Sen Hong"],
    "Milan": ["Milan", "Mailand"],
    "Vienna": ["Vienna", "Wien"],
    "Prague": ["Prague", "Prag"],
    "Athens": ["Athens", "Athen"],
    "Ghent": ["Ghent", "Gent"],
    "Brussels": ["Brussels", "Brüssel"],
    "Luxembourg": ["Luxembourg", "Luxemburg"],
    "Alsace": ["Alsace", "Elsass"],
    "Lake Como": ["Lake Como", "Comer See"],
    "Santorini": ["Santorini", "Santorin"],
    "Souvenirs": ["Souvenirs", "Souvenirs"]
  };
  var altImgs = [].slice.call(document.querySelectorAll("img[alt]"));
  altImgs.forEach(function (im) { im.setAttribute("data-alt-vi", im.getAttribute("alt")); });
  function applyAlt(l) {
    altImgs.forEach(function (im) {
      var a = im.getAttribute("data-alt-vi"), t = ALT[a];
      im.setAttribute("alt", (l === "vi" || !t) ? a : t[l === "en" ? 0 : 1]);
    });
  }

  /* The three languages differ in length, so switching reflows the page. Pin whatever block
     sits at the top of the screen and put it back in the same spot afterwards. */
  var BLOCKS = "p, h2, h3, li, dt, dd, figure, .strip-wrap, blockquote";
  function readingAnchor() {
    var bar = document.getElementById("topbar");
    var top = bar ? bar.getBoundingClientRect().bottom : 0;
    var y = top + Math.min(140, (window.innerHeight - top) * 0.25);   /* roughly where the eye sits */
    var main = document.querySelector("main");
    var xs = [0.5, 0.33, 0.67, 0.2, 0.8];
    for (var i = 0; i < xs.length; i++) {
      var hit = document.elementFromPoint(window.innerWidth * xs[i], y);
      var el = hit && hit.closest ? hit.closest(BLOCKS) : null;
      if (el && main && main.contains(el)) return el;
    }
    /* nothing under the line (a gap between blocks): take the first block below it */
    var els = main ? main.querySelectorAll(BLOCKS) : [], best = null, bestTop = Infinity;
    for (var j = 0; j < els.length; j++) {
      var r = els[j].getBoundingClientRect();
      if (r.height && r.top > y && r.top < bestTop) { best = els[j]; bestTop = r.top; }
    }
    return best;
  }
  function setLang(l, save) {
    var pin = save && (window.scrollY || 0) > 0 ? readingAnchor() : null;
    var was = pin ? pin.getBoundingClientRect().top : 0;
    root.setAttribute("data-ui", l);
    root.setAttribute("lang", HTMLLANG[l] || l);
    applyAlt(l);
    for (var k in btns) { if (btns[k]) btns[k].setAttribute("aria-pressed", k === l ? "true" : "false"); }
    if (save) { try { localStorage.setItem(KEY, l); } catch (e) {} }
    /* every other module relabels itself from this */
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: l } }));
    if (pin) {
      var moved = pin.getBoundingClientRect().top - was;
      if (Math.abs(moved) > 1) {
        var html = document.documentElement, sb = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        window.scrollBy(0, moved);
        html.style.scrollBehavior = sb;
      }
    }
  }

  /* Mỗi ngôn ngữ giờ có đường dẫn riêng (/, /en/, /de/), nên trang đã biết sẵn nó
     là tiếng gì: data-single nói điều đó. Ở đó không đọc localStorage, không đoán
     theo trình duyệt, và ba chữ VI/EN/DE là liên kết chứ không còn là nút bấm. */
  var single = root.getAttribute("data-single");
  if (single) {
    setLang(single, false);
  } else {
    var lang = "";
    try { lang = localStorage.getItem(KEY) || ""; } catch (e) {}
    if (lang !== "vi" && lang !== "en" && lang !== "de") {
      var nav = (navigator.language || "").toLowerCase();
      lang = nav.indexOf("vi") === 0 ? "vi" : (nav.indexOf("de") === 0 ? "de" : "en");
    }
    setLang(lang, false);

    for (var k in btns) {
      if (!btns[k]) continue;
      (function (code) {
        btns[code].addEventListener("click", function () { setLang(code, true); });
      })(k);
    }
  }

  /* The number is put together here, so it never appears in the page source for scrapers. */
  var wa = document.getElementById("wa-link");
  if (wa) wa.href = "https://wa.me/" + ["84", "354", "4466", "84"].join("");

  var labels = { vi: ["Sao chép", "Đã chép"], en: ["Copy", "Copied"], de: ["Kopieren", "Kopiert"] };
  Array.prototype.forEach.call(document.querySelectorAll(".copy"), function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy"));
      if (!el) return;
      var text = el.textContent.trim();
      var spans = btn.querySelectorAll("span[data-l]");
      function done() {
        Array.prototype.forEach.call(spans, function (s) { s.textContent = labels[s.getAttribute("data-l")][1]; });
        setTimeout(function () {
          Array.prototype.forEach.call(spans, function (s) { s.textContent = labels[s.getAttribute("data-l")][0]; });
        }, 1600);
      }
      function fallback() {
        try {
          var r = document.createRange();
          r.selectNodeContents(el);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
        } catch (e) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else { fallback(); }
    });
  });
})();

/* ---- 3. photo strips and the lightbox.
         Photos are reachable by keyboard: each one becomes a real button,
         and the dialog keeps focus inside itself until it is closed. ---- */
(function () {
  var UI = {
    sprev: { vi: "Xem ảnh trước", en: "Previous photos", de: "Vorherige Fotos" },
    snext: { vi: "Xem ảnh tiếp", en: "Next photos", de: "Weitere Fotos" },
    close: { vi: "Đóng ảnh", en: "Close photo", de: "Foto schliessen" },
    lprev: { vi: "Ảnh trước", en: "Previous photo", de: "Vorheriges Foto" },
    lnext: { vi: "Ảnh sau", en: "Next photo", de: "Nächstes Foto" },
    dialog: { vi: "Ảnh phóng to", en: "Enlarged photo", de: "Vergrössertes Foto" }
  };
  function lang() { return document.documentElement.getAttribute("data-ui") || "vi"; }
  function t(key) { return UI[key][lang()] || UI[key].vi; }
  var relabel = [];

  [].forEach.call(document.querySelectorAll(".strip-wrap"), function (wrap) {
    var strip = wrap.querySelector(".strip");
    var l = wrap.querySelector(".snav.l"), r = wrap.querySelector(".snav.r");
    if (!strip || !l || !r) return;
    /* a screen reader used to hear only the chevron character here */
    relabel.push(function () {
      l.setAttribute("aria-label", t("sprev"));
      r.setAttribute("aria-label", t("snext"));
    });
    function update() {
      var over = strip.scrollWidth - strip.clientWidth;
      if (over < 8) { l.classList.remove("on"); r.classList.remove("on"); return; }
      l.classList.add("on"); r.classList.add("on");
      l.disabled = strip.scrollLeft < 4;
      r.disabled = strip.scrollLeft > over - 4;
    }
    function step(d) { strip.scrollBy({ left: d * strip.clientWidth * 0.85, behavior: "smooth" }); }
    l.addEventListener("click", function () { step(-1); });
    r.addEventListener("click", function () { step(1); });

    /* drag to scroll with a mouse; touch already scrolls natively */
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft;
      strip.style.scrollBehavior = "auto";
      strip.classList.add("dragging");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 5) moved = true;
      strip.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      strip.style.scrollBehavior = "smooth";
      strip.classList.remove("dragging");
    });
    strip.addEventListener("click", function (e) {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
    }, true);
    strip.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);
    [].forEach.call(strip.querySelectorAll("img"), function (im) {
      if (!im.complete) im.addEventListener("load", update, { once: true });
    });
    update();
  });

  var allImgs = [].slice.call(document.querySelectorAll(".strip img, .shot img"));
  var lb = document.getElementById("lbox");
  if (!allImgs.length || !lb) {
    relabel.forEach(function (f) { f(); });
    document.addEventListener("langchange", function () { relabel.forEach(function (f) { f(); }); });
    return;
  }

  /* one lightbox group per photo row; rows placed back to back (the graduation set) share a group */
  var groups = [], gkey = 0;
  [].forEach.call(document.querySelectorAll(".strip-wrap"), function (wrap) {
    var prev = wrap.previousElementSibling;
    if (!(prev && prev.classList.contains("strip-wrap"))) gkey++;
    var list = groups[gkey] || (groups[gkey] = []);
    [].forEach.call(wrap.querySelectorAll(".strip img"), function (im) { im.__g = gkey; im.__n = list.length; list.push(im); });
  });
  /* photographs set in a story share one group per room, so the arrows walk the room */
  [].forEach.call(document.querySelectorAll("section"), function (sec) {
    var shots = sec.querySelectorAll(".shot img");
    if (!shots.length) return;
    gkey++;
    var list = groups[gkey] = [];
    [].forEach.call(shots, function (im) { im.__g = gkey; im.__n = list.length; list.push(im); });
  });

  var imgs = allImgs;
  var lbImg = document.getElementById("lbox-img");
  var lbCount = document.getElementById("lbox-count");
  var lbCap = document.getElementById("lbox-cap");
  var btnClose = document.getElementById("lbox-close");
  var btnPrev = document.getElementById("lbox-prev");
  var btnNext = document.getElementById("lbox-next");
  var i = 0, opener = null;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var busy = false;

  relabel.push(function () {
    btnClose.setAttribute("aria-label", t("close"));
    btnPrev.setAttribute("aria-label", t("lprev"));
    btnNext.setAttribute("aria-label", t("lnext"));
    lb.setAttribute("aria-label", t("dialog"));
  });
  relabel.forEach(function (f) { f(); });
  document.addEventListener("langchange", function () { relabel.forEach(function (f) { f(); }); });

  function full(im) { return im.getAttribute("data-full") || im.src; }
  function preload(n) { var im = imgs[(n + imgs.length) % imgs.length]; if (im) { var p = new Image(); p.src = full(im); } }
  function show(n) {
    i = (n + imgs.length) % imgs.length;
    lbImg.src = full(imgs[i]);
    lbImg.alt = imgs[i].alt || "";
    lbCap.textContent = imgs[i].getAttribute("alt") || "";
    lbCount.textContent = (i + 1) + " / " + imgs.length;
    /* only one photo in this row: the arrows would do nothing */
    btnPrev.hidden = btnNext.hidden = imgs.length < 2;
    if (imgs.length > 1) { preload(i + 1); preload(i - 1); }
  }
  function settle() {
    lbImg.style.transition = "transform .22s ease-out, opacity .22s ease-out";
    lbImg.style.transform = "none"; lbImg.style.opacity = "1";
  }
  /* dir 1 = next (slides out to the left), -1 = previous */
  function go(dir) {
    if (imgs.length < 2) { settle(); return; }
    if (calm) { show(i + dir); return; }
    if (busy) return;
    busy = true;
    lbImg.style.transition = "transform .17s ease-in, opacity .17s ease-in";
    lbImg.style.transform = "translateX(" + (-dir * 22) + "vw)";
    lbImg.style.opacity = "0";
    setTimeout(function () {
      lbImg.style.transition = "none";
      lbImg.style.transform = "translateX(" + (dir * 22) + "vw)";
      show(i + dir);
      var done = false;
      function enter() {
        if (done) return; done = true;
        void lbImg.offsetWidth;
        lbImg.style.transition = "transform .26s cubic-bezier(.22,.61,.36,1), opacity .26s ease-out";
        lbImg.style.transform = "none"; lbImg.style.opacity = "1";
        busy = false;
      }
      if (lbImg.complete) requestAnimationFrame(enter);
      else {
        lbImg.addEventListener("load", enter, { once: true });
        lbImg.addEventListener("error", enter, { once: true });
        setTimeout(enter, 1200);
      }
    }, 170);
  }
  /* The full photo grows out of the print that was clicked, so the eye keeps track of
     which one it is. If the file is slow to arrive the animation is dropped rather than
     played late, which would look like a glitch. */
  function zoomFrom(im) {
    if (calm) return;
    var r = im.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var late = false;
    setTimeout(function () { late = true; }, 420);
    function run() {
      if (late || lb.hidden) return;
      var t = lbImg.getBoundingClientRect();
      if (!t.width || !t.height) return;
      var s = Math.max(r.width / t.width, r.height / t.height);
      var tx = (r.left + r.width / 2) - (t.left + t.width / 2);
      var ty = (r.top + r.height / 2) - (t.top + t.height / 2);
      lbImg.style.transition = "none";
      lbImg.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + s + ")";
      lbImg.style.opacity = ".55";
      void lbImg.offsetWidth;
      lbImg.style.transition = "transform .36s cubic-bezier(.22,.61,.36,1), opacity .26s ease-out";
      lbImg.style.transform = "none";
      lbImg.style.opacity = "1";
    }
    if (lbImg.complete && lbImg.naturalWidth) requestAnimationFrame(run);
    else lbImg.addEventListener("load", function () { requestAnimationFrame(run); }, { once: true });
  }

  function open(im) {
    imgs = groups[im.__g] || allImgs;
    opener = im;                                   /* so focus can go back where it came from */
    lbImg.style.transition = "none"; lbImg.style.transform = "none"; lbImg.style.opacity = "1"; busy = false;
    show(im.__n || 0);
    lb.hidden = false;
    zoomFrom(im);
    document.body.style.overflow = "hidden";
    btnClose.focus({ preventScroll: true });
  }
  function close() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = "";
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    opener = null;
  }

  /* Each photo becomes a button. The attributes are added here rather than in the
     markup, so a page without JavaScript never offers a control that does nothing. */
  allImgs.forEach(function (im) {
    im.classList.add("zoom");
    im.setAttribute("role", "button");
    im.setAttribute("tabindex", "0");
    im.addEventListener("click", function () { open(im); });
    im.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); open(im); }
    });
  });

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function (e) { e.stopPropagation(); go(-1); });
  btnNext.addEventListener("click", function (e) { e.stopPropagation(); go(1); });

  /* touch: swipe sideways to change photo, swipe down to close */
  var sx = 0, sy = 0, dx = 0, dy = 0, tracking = false, swiped = false;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1 || busy) { tracking = false; return; }
    tracking = true; swiped = false; dx = dy = 0;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    lbImg.style.transition = "none";
  }, { passive: true });
  lb.addEventListener("touchmove", function (e) {
    if (!tracking) return;
    if (e.touches.length !== 1) { tracking = false; settle(); return; }
    dx = e.touches[0].clientX - sx; dy = e.touches[0].clientY - sy;
    if (calm) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      lbImg.style.transform = "translateX(" + dx + "px)";
      lbImg.style.opacity = String(Math.max(.4, 1 - Math.abs(dx) / 520));
    } else if (dy > 0) {
      lbImg.style.transform = "translateY(" + dy + "px)";
      lbImg.style.opacity = String(Math.max(.35, 1 - dy / 420));
    }
  }, { passive: true });
  lb.addEventListener("touchend", function () {
    if (!tracking) return;
    tracking = false;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { swiped = true; go(dx < 0 ? 1 : -1); }
    else if (dy > 90 && dy > Math.abs(dx)) { swiped = true; close(); }
    else if (dx || dy) settle();
  });
  lb.addEventListener("click", function (e) {
    if (swiped) { swiped = false; return; }
    if (e.target === lb || e.target === lbImg) close();
  });

  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") { close(); return; }
    if (e.key === "ArrowLeft") { go(-1); return; }
    if (e.key === "ArrowRight") { go(1); return; }
    /* keep Tab inside the dialog: it is aria-modal, so it must behave like one */
    if (e.key !== "Tab") return;
    var f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (!lb.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });
})();

/* ---- 4. numbers count up when they first come into view ---- */
(function () {
  var box = document.querySelector(".keyfacts");
  if (!box || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (box.getBoundingClientRect().top < window.innerHeight) return;   /* already on screen: leave the real numbers */
  var nums = [].slice.call(box.querySelectorAll(".num[data-to]"));
  if (!nums.length) return;
  nums.forEach(function (el) { el.setAttribute("data-final", el.textContent); el.textContent = (0).toFixed(+(el.getAttribute("data-dec") || 0)); });
  function run(el) {
    var to = parseFloat(el.getAttribute("data-to")), dec = +(el.getAttribute("data-dec") || 0), t0 = null, dur = 1200;
    function tick(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? (to * k).toFixed(dec) : el.getAttribute("data-final");
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); nums.forEach(run); } });
  }, { threshold: 0.6 });
  io.observe(box);
  /* printing before the numbers were seen must still show the real values */
  window.addEventListener("beforeprint", function () { io.disconnect(); nums.forEach(function (el) { el.textContent = el.getAttribute("data-final"); }); });
})();

/* ---- 5. journey map: countries light up in the order I first arrived ---- */
(function () {
  var map = document.querySelector(".jmap");
  if (!map || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (map.getBoundingClientRect().top < window.innerHeight) return;
  var pts = [].slice.call(map.querySelectorAll(".pt"));            /* already in arrival order */
  var lines = [].slice.call(map.querySelectorAll(".spokes line")); /* line k leads to point k + 2 */
  var num = map.querySelector(".cap-n");
  var STEP = 230, DRAW = 520;
  var ends = lines.map(function (l) { return ["x1", "y1", "x2", "y2"].map(function (a) { return +l.getAttribute(a); }); });
  function dotAt(k) { return k < 2 ? k * STEP : k * STEP + DRAW * 0.75; }
  var total = dotAt(pts.length - 1) + 600;
  map.classList.add("seq");
  lines.forEach(function (l, k) { l.setAttribute("x2", ends[k][0]); l.setAttribute("y2", ends[k][1]); });
  if (num) num.textContent = "0";
  function finish() {
    pts.forEach(function (g) { g.classList.add("on"); });
    lines.forEach(function (l, k) { l.setAttribute("x2", ends[k][2]); l.setAttribute("y2", ends[k][3]); });
    if (num) num.textContent = String(pts.length);
  }
  function play() {
    var t0 = null;
    function frame(t) {
      if (t0 === null) t0 = t;
      var el = t - t0, lit = 0;
      pts.forEach(function (g, k) { if (el >= dotAt(k)) { if (!g.classList.contains("on")) g.classList.add("on"); lit++; } });
      lines.forEach(function (l, k) {
        var p = Math.max(0, Math.min(1, (el - (k + 2) * STEP) / DRAW)), q = 1 - Math.pow(1 - p, 3), c = ends[k];
        l.setAttribute("x2", (c[0] + (c[2] - c[0]) * q).toFixed(1));
        l.setAttribute("y2", (c[1] + (c[3] - c[1]) * q).toFixed(1));
      });
      if (num) num.textContent = String(lit);
      if (el < total) requestAnimationFrame(frame); else finish();
    }
    requestAnimationFrame(frame);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); play(); } });
  }, { threshold: 0.35 });
  io.observe(map);
})();

/* ---- 6. back to top: appears once the reader is well into the page ---- */
(function () {
  var b = document.getElementById("totop");
  if (!b) return;
  var on = false;
  function update() {
    var s = (window.scrollY || 0) > window.innerHeight * 1.5;
    if (s === on) return;
    on = s;
    b.classList.toggle("show", s);
    b.setAttribute("tabindex", s ? "0" : "-1");
    b.setAttribute("aria-hidden", s ? "false" : "true");
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
  b.addEventListener("click", function (e) {
    e.preventDefault();
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    var m = document.querySelector(".mark");
    if (m) m.focus({ preventScroll: true });
  });
})();

/* ---- 7. what's new. A ribbon under the bar, not a pop-up over the page:
         each notice appears on its date, disappears by itself after its run,
         and is dismissed for good once the reader closes it. ---- */
(function () {
  var box = document.getElementById("news");
  if (!box) return;
  var KEY = "khoi-site-news";
  var seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { seen = []; }
  if (!Array.isArray(seen)) seen = [];

  var now = Date.now();
  var live = [].slice.call(box.querySelectorAll(".news-item")).filter(function (el) {
    var id = el.getAttribute("data-news-id");
    if (!id || seen.indexOf(id) > -1) return false;
    var from = Date.parse(el.getAttribute("data-news-date") + "T00:00:00");
    if (isNaN(from)) return false;
    var days = parseInt(el.getAttribute("data-news-days"), 10) || 30;
    var age = (now - from) / 86400000;
    return age >= 0 && age <= days;   /* nothing before its date, nothing after its run */
  });
  if (!live.length) return;

  live.forEach(function (el) { el.hidden = false; });

  var card = document.getElementById("news-card");
  var opener = null;

  function remember() {
    live.forEach(function (el) {
      var id = el.getAttribute("data-news-id");
      if (seen.indexOf(id) < 0) seen.push(id);
    });
    try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {}
  }
  function onKey(e) {
    if (e.key === "Escape") { closeIt(); return; }
    if (e.key !== "Tab" || !card) return;
    var f = card.querySelectorAll("button, a[href]");
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function closeIt() {
    remember();
    box.classList.remove("in");
    box.setAttribute("aria-hidden", "true");
    document.removeEventListener("keydown", onKey);
    window.setTimeout(function () { box.hidden = true; }, 240);
    if (opener && opener.focus) opener.focus();
  }
  /* opens a moment after load, so the cover is on screen first */
  window.setTimeout(function () {
    opener = document.activeElement;
    box.hidden = false;
    box.setAttribute("aria-hidden", "false");
    void box.offsetWidth;
    box.classList.add("in");
    if (card) card.focus();
    document.addEventListener("keydown", onKey);
  }, 1500);

  var closeBtn = document.getElementById("news-close");
  if (closeBtn) closeBtn.addEventListener("click", closeIt);
  /* a click on the dim area behind the card closes it too */
  box.addEventListener("click", function (e) { if (e.target === box) closeIt(); });
  /* following the link counts as having read it */
  [].forEach.call(box.querySelectorAll(".news-go"), function (a) {
    a.addEventListener("click", remember);
  });
})();

/* ---- 8. sticky bar: scroll progress, stuck state, section highlighting ---- */
(function () {
  var bar = document.getElementById("topbar");
  var prog = document.getElementById("progress");
  /* anchors land below the bar, not under it */
  function barH() {
    if (!bar) return;
    document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px");
  }
  barH();
  window.addEventListener("resize", barH);
  window.addEventListener("load", barH);
  /* only anchors on this page can be "current"; the link to the other page is marked in the markup */
  var links = [].slice.call(document.querySelectorAll('.sects a[href^="#"]'));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var ticking = false;
  function paint() {
    ticking = false;
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    if (bar) bar.classList.toggle("stuck", y > 8);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  paint();

  if ("IntersectionObserver" in window && links.length && secs.every(Boolean)) {
    var seen = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
      var best = null, top = 0;
      links.forEach(function (a) {
        var id = a.getAttribute("href").slice(1);
        if ((seen[id] || 0) > top) { top = seen[id]; best = a; }
      });
      links.forEach(function (a) {
        if (a === best) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      if (best) {
        var n = document.getElementById("sects");
        if (n && n.scrollWidth > n.clientWidth) {
          var want = best.offsetLeft - (n.clientWidth - best.offsetWidth) / 2;
          n.scrollTo({ left: want, behavior: "smooth" });
        }
      }
    }, { rootMargin: "-104px 0px -45% 0px", threshold: [0, .15, .4, .75, 1] });
    secs.forEach(function (s) { spy.observe(s); });
  }
})();

/* ---- 9. reveal on scroll. Classes are added here, so without JS nothing is hidden. ---- */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var targets = [];
  [].forEach.call(document.querySelectorAll("section.band"), function (sec) {
    var kids = sec.querySelectorAll(":scope > .wrap > *, :scope > .wrap > .cards > .card, :scope > .wrap > .tl > li, :scope > .wrap > .stamps > .stamp");
    [].forEach.call(kids, function (el) {
      if (el.classList.contains("cards") || el.classList.contains("tl") || el.classList.contains("stamps")) return;
      targets.push(el);
    });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  var group = null, gi = 0;
  targets.forEach(function (el) {
    var parent = el.parentElement;
    if (parent !== group) { group = parent; gi = 0; } else { gi++; }
    el.style.setProperty("--d", Math.min(gi, 5) * 70 + "ms");
    el.classList.add("rv");
    io.observe(el);
  });
})();

/* ---- 10. message form. Posts to Netlify Forms; falls back to email if that is not available. ---- */
(function () {
  var f = document.getElementById("cform");
  if (!f) return;
  var out = document.getElementById("fmsg");
  var btn = f.querySelector(".send");
  var T = {
    sending: { vi: "Đang gửi…", en: "Sending…", de: "Wird gesendet…" },
    ok: { vi: "Đã gửi. Cảm ơn bạn, tôi sẽ trả lời sớm.", en: "Sent. Thank you, I will reply soon.", de: "Gesendet. Vielen Dank, ich melde mich bald." },
    err: { vi: "Chưa gửi được. Bạn viết thẳng vào email giúp tôi nhé: ", en: "Could not send. Please email me directly: ", de: "Konnte nicht gesendet werden. Bitte schreiben Sie mir direkt: " }
  };
  function lang() { return document.documentElement.getAttribute("data-ui") || "vi"; }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    out.className = "fmsg";
    out.textContent = T.sending[lang()];
    btn.disabled = true;
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(f)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      out.className = "fmsg ok";
      out.textContent = T.ok[lang()];
      f.reset();
      btn.disabled = false;
    }).catch(function () {
      out.className = "fmsg err";
      out.textContent = T.err[lang()];
      var a = document.createElement("a");
      a.href = "mailto:dinhkhoi.forwork2025@gmail.com";
      a.textContent = "dinhkhoi.forwork2025@gmail.com";
      out.appendChild(a);
      btn.disabled = false;
    });
  });
})();

/* ---- 11. cookieless page views (GoatCounter). Blank the code to load nothing. ---- */
(function () {
  var GC = "dinhkhoi2003";
  if (!GC) return;
  var t = document.createElement("script");
  t.async = true; t.src = "https://gc.zgo.at/count.js";
  t.setAttribute("data-goatcounter", "https://" + GC + ".goatcounter.com/count");
  document.head.appendChild(t);
})();


/* ---- 11. the room comes alive: prints light up in turn, the opening photograph
     drifts slower than the page, and each row of prints edges sideways as it passes.
     All of it is off when the machine asks for less motion. ---- */
(function () {
  if (!document.documentElement.classList.contains("gallery")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* --- prints light up one after another, left to right --- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var kids = e.target.querySelectorAll(":scope > figure, :scope > .quad");
        [].forEach.call(kids, function (el, i) {
          var d = Math.min(i, 7) * 60;
          el.style.setProperty("--d", d + "ms");
          el.classList.add("in");
          /* drop the classes afterwards so the delay never slows the hover lift */
          setTimeout(function () {
            el.classList.remove("pv", "in");
            el.style.removeProperty("--d");
          }, d + 750);
        });
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: .05 });
    [].forEach.call(document.querySelectorAll(".strip"), function (st) {
      [].forEach.call(st.querySelectorAll(":scope > figure, :scope > .quad"), function (el) {
        el.classList.add("pv");
      });
      io.observe(st);
    });
  }

  /* --- the opening photograph of each room --- */
  var heroes = [].slice.call(document.querySelectorAll(".room-hero"));
  heroes.forEach(function (h) {
    var im = h.querySelector("img");
    if (im) { im.style.willChange = "transform"; im.style.transform = "scale(1.14)"; }
  });

  var vh = window.innerHeight, ticking = false;
  function paint() {
    ticking = false;
    heroes.forEach(function (h) {
      var r = h.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var im = h.querySelector("img");
      var p = (r.top + r.height / 2 - vh / 2) / vh;        /* -1 … 1 across the screen */
      if (im) im.style.transform = "translate3d(0," + (p * 5).toFixed(2) + "%,0) scale(1.14)";
      var w = h.querySelector(".wrap");
      if (w) {
        var up = Math.min(1, Math.max(0, -r.top / (r.height * .7)));
        w.style.opacity = (1 - up).toFixed(3);
        w.style.transform = "translate3d(0," + (up * 26).toFixed(1) + "px,0)";
      }
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; onScroll(); });
  window.addEventListener("load", onScroll);
  onScroll();
})();


/* ---- 12. Each row of prints moves by itself, slowly and without end: when a print
     passes the left edge it is moved to the back of the row, so the row never runs out.
     Rows alternate direction. Touching or hovering a row stops it until it is let go.
     Rows out of sight stand still, and nothing moves at all when the machine asks
     for less motion.

     Two things decide whether this looks smooth. The first is that the loop must never
     READ the page while it is writing to it: asking an element where it sits forces the
     browser to work out the whole layout again, and doing that once per row per frame
     is what makes slow motion stutter. So every width is measured once, up front, and
     the loop afterwards only writes. The second is that a photograph arriving mid-crawl
     has to be decoded, which costs a frame; so each row loads a few prints ahead of
     where it has got to, rather than at the moment they are needed. ---- */
(function () {
  if (!document.documentElement.classList.contains("gallery")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var SPEED = 20;        /* pixels a second — about 15s a print */
  var AHEAD = 6;         /* how many prints to have ready beyond the one in view */
  var rows = [];

  function measure(row) {
    var st = row.el, cs = getComputedStyle(st);
    row.pad = parseFloat(cs.paddingLeft) || 0;
    row.gap = parseFloat(cs.gap) || 0;
    [].forEach.call(st.children, function (c) { c._w = c.offsetWidth; });
  }
  function ready(el) {                       /* fetch a print before it is needed */
    if (!el || el._ready) return;
    el._ready = true;
    [].forEach.call(el.querySelectorAll("img[loading=lazy]"), function (im) {
      im.loading = "eager";
    });
  }
  function readyFrom(st, n) {
    var kids = st.children;
    for (var i = 0; i < Math.min(n, kids.length); i++) ready(kids[i]);
  }

  [].forEach.call(document.querySelectorAll(".strip-wrap .strip"), function (st, i) {
    if (st.scrollWidth - st.clientWidth < 80) return;
    var row = { el: st, back: i % 2 === 1, at: st.scrollLeft,
                seen: false, held: false, until: 0, sync: false };
    st.style.scrollSnapType = "none";
    st.style.scrollBehavior = "auto";        /* the CSS asks for smooth scrolling, which
       turns every frame of the crawl into its own little animation and stalls it; the
       arrow buttons ask for smooth motion themselves, so they are unaffected */
    measure(row);

    function hold() { row.held = true; }
    /* the arrows scroll smoothly, so where the row really is cannot be read at the
       moment of the click; it is read again when the crawl starts up */
    function freeIn(ms) { row.held = false; row.until = Date.now() + ms; row.sync = true; }
    st.addEventListener("pointerenter", hold);
    st.addEventListener("pointerleave", function () { freeIn(400); });
    st.addEventListener("pointerdown", hold);
    st.addEventListener("pointerup", function () { freeIn(2500); });
    st.addEventListener("pointercancel", function () { freeIn(2500); });
    st.addEventListener("wheel", function () { hold(); freeIn(2500); }, { passive: true });
    st.addEventListener("focusin", hold);
    st.addEventListener("focusout", function () { freeIn(2500); });
    var wrap = st.closest(".strip-wrap");
    if (wrap) [].forEach.call(wrap.querySelectorAll(".snav"), function (b) {
      b.addEventListener("click", function () { hold(); freeIn(2500); });
    });
    rows.push(row);
  });
  if (!rows.length) return;

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      rows.forEach(function (r) {
        if (r.el !== e.target) return;
        r.seen = e.isIntersecting;
        r.sync = true;
        r.el.style.willChange = e.isIntersecting ? "transform" : "";
        if (e.isIntersecting) readyFrom(r.el, AHEAD);
      });
    });
  }, { rootMargin: "120px 0px" });
  rows.forEach(function (r) { io.observe(r.el); });

  var resizing;
  window.addEventListener("resize", function () {
    clearTimeout(resizing);
    resizing = setTimeout(function () { rows.forEach(function (r) { measure(r); r.sync = true; }); }, 200);
  });

  var last = 0;
  function frame(now) {
    var dt = last ? Math.min((now - last) / 1000, .05) : 0;   /* a long pause must not jump */
    last = now;
    var when = Date.now();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], st = r.el;
      if (!r.seen || r.held || when < r.until || dt === 0) continue;
      if (r.sync) { r.at = st.scrollLeft; r.sync = false; }
      var step, w;
      if (r.back) {
        r.at -= SPEED * dt;
        while (r.at <= r.pad) {
          var tail = st.lastElementChild;
          w = tail ? tail._w + r.gap : 0;
          if (w < 1) break;
          st.insertBefore(tail, st.firstElementChild);
          r.at += w;
          readyFrom(st, AHEAD);
        }
      } else {
        r.at += SPEED * dt;
        while (true) {
          var h = st.firstElementChild;
          w = h ? h._w + r.gap : 0;
          if (w < 1 || r.at < r.pad + w) break;
          st.appendChild(h);
          r.at -= w;
          readyFrom(st, AHEAD);
        }
      }
      /* A browser can only scroll in whole pixels, so at this speed scrollLeft alone
         advances in visible 1px jerks. The whole pixels go to scrollLeft and the fraction
         left over is carried by a transform, which is drawn on the compositor and is free
         of that limit. Together they give steady motion. */
      step = Math.floor(r.at);
      st.scrollLeft = step;
      st.style.transform = "translate3d(" + (step - r.at).toFixed(3) + "px,0,0)";
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---- 13. How far along a row of prints you are. Rows can be dragged, and they also
     move by themselves, so without this the viewer has no idea how many are left. ---- */
(function () {
  if (!document.documentElement.classList.contains("gallery")) return;
  [].forEach.call(document.querySelectorAll(".strip-wrap"), function (wrap) {
    var st = wrap.querySelector(".strip");
    if (!st) return;
    var kids = [].slice.call(st.children);
    if (kids.length < 3) return;
    kids.forEach(function (k, i) { k.__i = i + 1; });   /* fixed: the row reorders as it loops */
    var el = document.createElement("p");
    el.className = "strip-count";
    el.setAttribute("aria-hidden", "true");             /* decoration; the count is not read out */
    wrap.appendChild(el);
    var shown = "", waiting = false;
    function paint() {
      var sr = st.getBoundingClientRect(), cur = st.children[0];
      for (var n = 0; n < st.children.length; n++) {
        if (st.children[n].getBoundingClientRect().right > sr.left + 4) { cur = st.children[n]; break; }
      }
      var txt = (cur && cur.__i ? cur.__i : 1) + " / " + kids.length;
      if (txt !== shown) { shown = txt; el.textContent = txt; }
    }
    st.addEventListener("scroll", function () {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(function () { waiting = false; paint(); });
    }, { passive: true });
    window.addEventListener("load", paint);
    paint();
  });
})();


/* ---- 14. The map and the list below are two views of one thing: touching a
     country in either place shows its dates on the map and lights the other. ---- */
(function () {
  var map = document.querySelector(".jmap");
  if (!map) return;
  var stamps = [].slice.call(document.querySelectorAll(".stamps .stamp[data-c]"));
  var pins = [].slice.call(map.querySelectorAll(".pt[data-c]"));
  var lands = [].slice.call(map.querySelectorAll("path[data-c]"));
  if (!pins.length) return;
  var stuck = null;

  var cap = document.querySelector(".jmap-cap");
  var capVal = cap && cap.querySelector(".val");

  /* The caption is built by cloning the row's own spans, so it keeps the
     per-language spans and follows the language switch by itself. */
  function fill(code) {
    if (!capVal) return;
    var li = code && stamps.filter(function (x) { return x.dataset.c === code; })[0];
    if (!li) { capVal.innerHTML = ""; cap.classList.remove("on"); return; }
    function part(sel) { var el = li.querySelector(sel); return el ? el.innerHTML : ""; }
    var bits = ["<b>" + part(".country") + "</b>", part(".cities"), part(".dates")]
      .filter(function (t) { return t && t.trim(); });
    capVal.innerHTML = bits.join(" · ");
    cap.classList.add("on");
  }

  function paint(code) {
    pins.forEach(function (g) { g.classList.toggle("hot", g.dataset.c === code); });
    lands.forEach(function (p) { p.classList.toggle("hot", p.dataset.c === code); });
    stamps.forEach(function (li) { li.classList.toggle("hot", li.dataset.c === code); });
    fill(code);
  }
  function show(code) { paint(code); }
  function clear() { paint(stuck); }          /* fall back to whatever is pinned */
  function stick(code) {
    stuck = (stuck === code) ? null : code;   /* tapping the same one again lets go */
    paint(stuck);
  }

  function wire(el, code) {
    el.addEventListener("pointerenter", function () { show(code); });
    el.addEventListener("pointerleave", clear);
    el.addEventListener("click", function () { stick(code); });
    el.addEventListener("focus", function () { show(code); });
    el.addEventListener("blur", clear);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stick(code); }
    });
  }
  pins.forEach(function (g) { wire(g, g.dataset.c); });
  lands.forEach(function (p) { wire(p, p.dataset.c); });
  stamps.forEach(function (li) { wire(li, li.dataset.c); });

  /* tapping empty space lets go of a pinned country */
  document.addEventListener("click", function (e) {
    if (!stuck) return;
    if (e.target.closest(".jmap .pt, .jmap path[data-c], .stamps .stamp")) return;
    stuck = null; paint(null);
  });
})();
