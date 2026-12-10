/* Theme 7: Studio Pro interactions */
(function () {
  "use strict";
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("#year").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* staggered reveal */
  $(".svc-grid,.eng,.steps,.cases,.cta-row,.micro").forEach(function (p) {
    $(".rv", p).forEach(function (el, i) { el.style.setProperty("--d", i * 0.08 + "s"); });
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $(".rv").forEach(function (e) { io.observe(e); });
  /* hero is above the fold: reveal it on load (a fully clipped element never reports as visible) */
  requestAnimationFrame(function () { $(".hero .rv").forEach(function (e) { e.classList.add("in"); io.unobserve(e); }); });

  /* header state, progress, back to top, process line */
  var nav = document.querySelector(".nav"), bar = document.querySelector(".progress"),
      top = document.querySelector(".totop"), steps = document.querySelector(".steps");
  function onScroll() {
    var h = document.documentElement, y = h.scrollTop;
    bar.style.transform = "scaleX(" + y / (h.scrollHeight - h.clientHeight) + ")";
    nav.classList.toggle("scrolled", y > 10);
    top.classList.toggle("show", y > 900);
    var r = steps.getBoundingClientRect(), p = (innerHeight * 0.75 - r.top) / r.height;
    steps.style.setProperty("--p", Math.max(0, Math.min(1, p)) * 100 + "%");
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* active section in menu */
  var links = $(".menu a[href^='#']:not(.nav-cta)");
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + e.target.id;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
  /* sections with no menu link clear the highlight */
  $(".hero,#about,#contact,.foot").forEach(function (s) { spy.observe(s); });

  /* mobile menu */
  var burger = document.querySelector(".burger"), menu = document.getElementById("menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); } });

  /* count up */
  $("[data-count]").forEach(function (el) {
    var target = +el.dataset.count;
    if (reduce) return;
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now(), dur = 1400;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * e);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
    o.observe(el);
  });

  /* magnetic buttons (desktop, subtle) */
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    $(".btn-p,.btn-t").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left) / r.width - 0.5) * 8 + "px " + ((e.clientY - r.top) / r.height - 0.5) * 8 + "px";
      });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
  }

  /* ---------- premium layer ---------- */
  var fine = matchMedia("(pointer: fine)").matches;
  var introDelay = document.documentElement.classList.contains("seen") || reduce ? 0 : 1300;

  /* hero reveals wait for the intro on first visit */
  if (introDelay) $(".hero .rv").forEach(function (e) { e.style.setProperty("--d", (parseFloat(e.style.getPropertyValue("--d")) || 0) + 1.35 + "s"); });

  /* button label roll: duplicate the text so it rolls up on hover */
  $(".btn").forEach(function (b) {
    var t = Array.prototype.find.call(b.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!t) return;
    var label = t.textContent.trim(), w = document.createElement("span");
    w.className = "roll";
    w.innerHTML = "<span></span><span aria-hidden=\"true\"></span>";
    w.firstChild.textContent = label; w.lastChild.textContent = label;
    b.replaceChild(w, t);
  });

  /* spotlight that follows the pointer on service cards */
  $(".svc").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* cursor ring: eases toward the pointer, grows on links, shows a label on media */
  var cur = document.querySelector(".cursor");
  if (fine && !reduce && cur) {
    var ring = cur.firstElementChild, x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      cur.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(loop);
    })();
    addEventListener("pointerover", function (e) {
      var lab = e.target.closest("[data-cursor]"), link = e.target.closest("a,button,summary,input,textarea");
      cur.classList.toggle("label", !!lab);
      ring.textContent = lab ? lab.dataset.cursor : "";
      cur.classList.toggle("link", !lab && !!link);
      cur.classList.toggle("dark", !!e.target.closest("#work,.foot,.proof,.contact-info,.plan.hot"));
    });
    document.addEventListener("pointerleave", function () { cur.style.opacity = 0; });
    document.addEventListener("pointerenter", function () { cur.style.opacity = 1; });
  }

  /* stacking case studies + gentle parallax on their media */
  var cases = $(".case");
  function stack() {
    if (reduce || innerWidth <= 980) return;
    cases.forEach(function (c, i) {
      var next = cases[i + 1], r = c.getBoundingClientRect();
      var media = c.querySelector(".case-media img, .phones");
      if (media) media.style.transform = "translateY(" + (r.top - innerHeight / 2) * -0.06 + "px)";
      if (!next) return;
      var nr = next.getBoundingClientRect(), k = Math.max(0, Math.min(1, 1 - (nr.top - r.top) / r.height));
      c.style.transform = "scale(" + (1 - k * 0.06) + ")";
      c.style.filter = "brightness(" + (1 - k * 0.35) + ")";
    });
  }
  addEventListener("scroll", stack, { passive: true }); stack();

  /* contact form: inline errors + focusable summary, then open the mail app */
  var form = document.querySelector(".form"), sum = form.querySelector(".errsum"), status = form.querySelector(".status");
  var rules = [
    ["f-name", "e-name", function (v) { return v.trim().length > 1; }],
    ["f-email", "e-email", function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
    ["f-msg", "e-msg", function (v) { return v.trim().length > 9; }]
  ];
  function check(rule) {
    var input = document.getElementById(rule[0]), ok = rule[2](input.value), field = input.closest(".field");
    field.classList.toggle("bad", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    var ids = (input.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x !== rule[1]; });
    if (!ok) ids.push(rule[1]);
    input.setAttribute("aria-describedby", ids.join(" "));
    return ok;
  }
  rules.forEach(function (rule) {
    document.getElementById(rule[0]).addEventListener("blur", function () {
      if (this.value) check(rule);
    });
    document.getElementById(rule[0]).addEventListener("input", function () {
      if (this.closest(".field").classList.contains("bad")) check(rule);
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = rules.filter(function (r) { return !check(r); });
    var ul = sum.querySelector("ul");
    ul.innerHTML = "";
    if (bad.length) {
      bad.forEach(function (r) {
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = "#" + r[0]; a.textContent = document.getElementById(r[1]).textContent;
        a.addEventListener("click", function (ev) { ev.preventDefault(); document.getElementById(r[0]).focus(); });
        li.appendChild(a); ul.appendChild(li);
      });
      sum.classList.add("show"); sum.focus(); status.textContent = "";
      return;
    }
    sum.classList.remove("show");
    var f = form.elements;
    var body = "Name: " + f.name.value + "\nEmail: " + f.email.value + "\nCompany: " + (f.company.value || "-") + "\n\n" + f.message.value;
    location.href = "mailto:asvtechsolutions005@gmail.com?subject=" + encodeURIComponent("Project enquiry from " + f.name.value) + "&body=" + encodeURIComponent(body);
    status.textContent = "Your email app should open with the message ready. If it doesn't, email asvtechsolutions005@gmail.com.";
  });
})();
