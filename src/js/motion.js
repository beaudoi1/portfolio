// Motion and 3D for the whole site. Everything here is an extra:
// without JavaScript, or with "reduce motion" on, every page still works and shows the same content.
(function () {
  var root = document.documentElement;
  var osReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var forced = window.matchMedia("(forced-colors: active)");
  function motionOK() { return !osReduce.matches && !root.classList.contains("reduce-motion"); }

  /* ---- "Reduce motion" switch in the footer ------------------------------ */
  var toggle = document.querySelector("[data-motion-toggle]");
  function syncToggle() {
    if (!toggle) return;
    var label = toggle.querySelector("[data-motion-label]");
    if (osReduce.matches) {
      toggle.setAttribute("aria-pressed", "true");
      toggle.disabled = true;
      label.textContent = "Motion off (your device setting)";
    } else {
      toggle.disabled = false;
      toggle.setAttribute("aria-pressed", String(root.classList.contains("reduce-motion")));
      label.textContent = "Reduce motion";
    }
  }
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", function () {
      var on = !root.classList.contains("reduce-motion");
      root.classList.toggle("reduce-motion", on);
      try { localStorage.setItem("motion", on ? "reduce" : "full"); } catch (e) {}
      syncToggle();
      if (!on) startSky();
      document.dispatchEvent(new CustomEvent("motionchange"));
    });
    syncToggle();
  }
  osReduce.addEventListener("change", function () { syncToggle(); document.dispatchEvent(new CustomEvent("motionchange")); });

  /* ---- Phone tilt (gyroscope) for the 3D phones -------------------------- */
  // Touch screens only. Android allows it straight away; iPhone asks the visitor first,
  // and only after they tap a button, so the 3D phone shows one there.
  var canTilt = !finePointer.matches && "DeviceOrientationEvent" in window;
  var tiltNeedsAsk = canTilt && typeof DeviceOrientationEvent.requestPermission === "function";
  var tilt = { on: false, b0: null, g0: null, x: 0, y: 0, fns: [], queued: false };
  function onTilt(fn) { tilt.fns.push(fn); }
  function startTilt() {
    if (tilt.on || !canTilt) return;
    tilt.on = true;
    addEventListener("deviceorientation", function (e) {
      if (e.beta == null || e.gamma == null) return;
      if (!tilt.live) {
        // Sensor readings are arriving, so no need to ask: drop the "tilt" buttons.
        tilt.live = true;
        Array.prototype.forEach.call(document.querySelectorAll(".phone3d__tilt"), function (b) { b.remove(); });
      }
      var beta = e.beta, gamma = e.gamma;
      var angle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      if (angle === 90) { var t1 = beta; beta = -gamma; gamma = t1; }
      else if (angle === -90 || angle === 270) { var t2 = beta; beta = gamma; gamma = -t2; }
      // The way the visitor is holding the phone becomes "straight on", and slowly follows them.
      if (tilt.b0 === null) { tilt.b0 = beta; tilt.g0 = gamma; }
      tilt.b0 += (beta - tilt.b0) * 0.003; tilt.g0 += (gamma - tilt.g0) * 0.003;
      tilt.x = Math.max(-30, Math.min(30, gamma - tilt.g0));
      tilt.y = Math.max(-30, Math.min(30, beta - tilt.b0));
      if (tilt.queued) return;
      tilt.queued = true;
      requestAnimationFrame(function () {
        tilt.queued = false;
        if (!motionOK()) return;
        tilt.fns.forEach(function (fn) { fn(tilt.x, tilt.y); });
      });
    });
    document.documentElement.classList.add("has-tilt");
  }
  function askTilt() {
    return DeviceOrientationEvent.requestPermission().then(function (state) {
      if (state === "granted") {
        startTilt();
        try { sessionStorage.setItem("tilt", "granted"); } catch (e) {}
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }
  // Listen straight away: phones that don't need to ask (most Android phones) just start.
  if (canTilt && motionOK()) startTilt();
  // iPhone: once the visitor has said yes on one page, turn it back on at their first tap on the next
  // (Safari remembers the yes, so it doesn't ask again).
  var tiltWasGranted = false;
  try { tiltWasGranted = sessionStorage.getItem("tilt") === "granted"; } catch (e) {}
  if (tiltNeedsAsk && tiltWasGranted) {
    addEventListener("touchend", function () { if (motionOK()) askTilt(); }, { once: true, passive: true });
  }

  /* ---- 1. The starfield photo, in layers --------------------------------- */
  // The sky and the trees are separate images cut from the same photo. The trees
  // move more than the sky when you scroll or move the mouse, so they read as closer.
  var sky = null;
  function startSky() {
    if (sky || !motionOK() || forced.matches) return;
    var conn = navigator.connection;
    if (conn && conn.saveData) return;
    var ratio = 2400 / 1807;
    var needed = Math.max(innerWidth, innerHeight * ratio) * 1.1 * Math.min(devicePixelRatio || 1, 2);
    var w = needed > 1500 ? 2400 : 1200;

    sky = document.createElement("div");
    sky.className = "sky";
    sky.setAttribute("aria-hidden", "true");
    sky.innerHTML =
      '<div class="sky__frame"><div class="sky__turn"><img class="sky__img" alt="" src="/files/sky/sky-' + w + '.webp">' +
      '<div class="sky__stars"></div></div><img class="sky__tree" alt="" src="/files/sky/tree-' + w + '.webp"></div>';
    document.body.prepend(sky);

    var imgs = sky.querySelectorAll("img");
    Promise.all(Array.prototype.map.call(imgs, function (im) { return im.decode ? im.decode() : Promise.resolve(); }))
      .then(function () { root.classList.add("has-sky"); })
      .catch(function () { sky.remove(); });

    // Twinkle: the brightest stars in the photo, at their real positions. CSS does the animating.
    fetch("/files/sky/stars.json").then(function (r) { return r.json(); }).then(function (list) {
      var box = sky.querySelector(".sky__stars"), html = "";
      list.forEach(function (s, i) {
        if (i % 2) return; // about half twinkle at any one time
        var size = (5 + s[2] * 7).toFixed(1);
        var dur = (2.5 + Math.random() * 4).toFixed(2);
        var delay = (-Math.random() * 6).toFixed(2);
        html += '<span style="left:' + (s[0] * 100).toFixed(2) + '%;top:' + (s[1] * 100).toFixed(2) + '%;--s:' + size + 'px;--d:' + dur + 's;--delay:' + delay + 's;--o:' + (0.45 + s[2] * 0.5).toFixed(2) + '"></span>';
      });
      box.innerHTML = html;
    }).catch(function () {});

    // Parallax from scroll (everyone) and the mouse (mouse users only).
    var mx = 0, my = 0, cx = 0, cy = 0, ticking = false;
    function apply() {
      ticking = false;
      if (!motionOK()) { sky.style.cssText = ""; return; }
      cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
      var s = Math.min(window.scrollY, 2000);
      sky.style.setProperty("--sky-x", (-cx * 8).toFixed(1) + "px");
      sky.style.setProperty("--sky-y", (-cy * 6 - s * 0.018).toFixed(1) + "px");
      sky.style.setProperty("--tree-x", (-cx * 24).toFixed(1) + "px");
      sky.style.setProperty("--tree-y", (-cy * 12 - s * 0.06).toFixed(1) + "px");
      if (Math.abs(mx - cx) > 0.002 || Math.abs(my - cy) > 0.002) request();
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }
    addEventListener("scroll", request, { passive: true });
    addEventListener("pointermove", function (e) {
      if (!finePointer.matches || e.pointerType !== "mouse") return;
      mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; request();
    }, { passive: true });
    document.addEventListener("motionchange", request);
    request();
  }
  // Load the layers after the page itself, so they never slow it down.
  if (document.readyState === "complete") setTimeout(startSky, 200);
  else addEventListener("load", function () { setTimeout(startSky, 200); });

  /* ---- Home: my path as a constellation ---------------------------------- */
  var con = document.querySelector(".constellation");
  if (con) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { con.classList.add("is-drawn"); }); });
    var tip = con.querySelector(".constellation__tip");
    var tapped = false; // true while a tap (touch) opened the preview
    function place(a) {
      var r = a.getBoundingClientRect(), c = con.getBoundingClientRect();
      tip.classList.add("is-on");
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = Math.min(Math.max(r.left - c.left + r.width / 2 - w / 2, 0), c.width - w);
      var top = r.top - c.top - h - 6;
      if (top < 0) top = r.bottom - c.top + 6;
      tip.style.left = left + "px"; tip.style.top = top + "px";
    }
    // Mouse and keyboard: a plain preview; the star itself is the link.
    function show(a) {
      if (tapped) return;
      tip.textContent = a.dataset.tip;
      place(a);
    }
    function hide() {
      tapped = false;
      tip.classList.remove("is-on", "is-tap");
      tip.setAttribute("aria-hidden", "true");
    }
    // Touch: the first tap opens a preview, tapping the preview opens the page,
    // tapping anywhere else closes it.
    function showTap(a) {
      tapped = true;
      var label = a.querySelector(".star__label").textContent.replace(/^(\d{4}|Now)/, "");
      tip.innerHTML = '<a class="constellation__go" href="' + a.getAttribute("href") + '">' + a.dataset.tip +
        ' <span class="constellation__open">Open ' + label + ' <span aria-hidden="true">→</span></span></a>';
      tip.removeAttribute("aria-hidden");
      tip.classList.add("is-tap");
      place(a);
    }
    Array.prototype.forEach.call(con.querySelectorAll(".star"), function (a) {
      var touch = false;
      a.addEventListener("pointerdown", function (e) { touch = e.pointerType === "touch" || e.pointerType === "pen"; });
      a.addEventListener("click", function (e) {
        if (!touch) return;
        touch = false;
        e.preventDefault();
        showTap(a);
      });
      a.addEventListener("mouseenter", function () { show(a); });
      a.addEventListener("focus", function () { show(a); });
      a.addEventListener("mouseleave", function () { if (!tapped) hide(); });
      a.addEventListener("blur", function () { if (!tapped) hide(); });
    });
    document.addEventListener("pointerdown", function (e) {
      if (tapped && !tip.contains(e.target) && !e.target.closest(".star")) hide();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
  }

  /* ---- A soft light follows the mouse across the sky -------------------- */
  if (finePointer.matches) {
    var torch = document.createElement("div");
    torch.className = "torch";
    torch.setAttribute("aria-hidden", "true");
    document.body.prepend(torch);
    var tq = false, tx = 0, ty = 0;
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (tq) return;
      tq = true;
      requestAnimationFrame(function () {
        tq = false;
        torch.classList.toggle("is-on", motionOK());
        torch.style.setProperty("--tx", tx + "px"); torch.style.setProperty("--ty", ty + "px");
      });
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { torch.classList.remove("is-on"); });
  }

  /* ---- Home: the floating phone follows the visitor's phone -------------- */
  Array.prototype.forEach.call(document.querySelectorAll(".float-phone"), function (fp) {
    onTilt(function (x, y) {
      fp.classList.add("is-tilting");
      fp.style.setProperty("--tilt-y", (-12 + x * 1.2).toFixed(1) + "deg");
      fp.style.setProperty("--tilt-x", (5 - y * 0.6).toFixed(1) + "deg");
    });
  });

  /* ---- 2. Project cards tilt toward the mouse ---------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll(".card"), function (card) {
    card.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !finePointer.matches || !motionOK()) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var max = Math.min(10, 3200 / r.width); // big cards tilt less
      card.classList.add("is-tilting");
      card.style.setProperty("--ry", ((x - 0.5) * max).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - y) * max * 0.75).toFixed(2) + "deg");
      card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", function () {
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx"); card.style.removeProperty("--ry");
    });
  });

  /* ---- 6. Stats count up the first time they're seen --------------------- */
  var stats = document.querySelectorAll(".stats__value");
  if (stats.length && "IntersectionObserver" in window) {
    Array.prototype.forEach.call(stats, function (el) {
      var text = el.textContent.trim(), m = text.match(/^(\d+)([\s\S]*)$/);
      if (!m) return;
      // Screen readers always get the real number; the animated copy is hidden from them.
      el.innerHTML = '<span class="visually-hidden">' + text + '</span><span aria-hidden="true" data-count="' + m[1] + '" data-rest="' + m[2].replace(/"/g, "&quot;") + '">' + text + "</span>";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        if (!motionOK()) return;
        Array.prototype.forEach.call(en.target.querySelectorAll("[data-count]"), function (n) {
          var to = +n.dataset.count, rest = n.dataset.rest, t0 = performance.now(), dur = 1200 + Math.min(to, 200) * 2;
          (function step(t) {
            var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
            n.textContent = Math.round(to * e) + rest;
            if (p < 1) requestAnimationFrame(step);
          })(t0);
        });
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(document.querySelectorAll(".stats"), function (s) { io.observe(s); });
  }

  // Stat boxes: the border lights up under the mouse.
  Array.prototype.forEach.call(document.querySelectorAll(".stats"), function (list) {
    list.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !motionOK()) return;
      Array.prototype.forEach.call(list.children, function (li) {
        var r = li.getBoundingClientRect();
        li.style.setProperty("--spot-x", (e.clientX - r.left) + "px");
        li.style.setProperty("--spot-y", (e.clientY - r.top) + "px");
      });
    });
    list.addEventListener("pointerleave", function () {
      Array.prototype.forEach.call(list.children, function (li) { li.style.removeProperty("--spot-x"); li.style.removeProperty("--spot-y"); });
    });
  });

  /* ---- 7. Feeling curves draw themselves --------------------------------- */
  var curves = document.querySelectorAll(".curve");
  // Join the dots with a smooth line, measured from where the dots actually are.
  function drawCurve(c) {
    var list = c.querySelector(".curve__list"), dots = list.querySelectorAll(".curve__dot");
    var box = list.getBoundingClientRect(), pts = [];
    Array.prototype.forEach.call(dots, function (d) {
      var r = d.getBoundingClientRect();
      pts.push([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]);
    });
    var d = "M" + pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var my = (pts[i - 1][1] + pts[i][1]) / 2;
      d += " C" + pts[i - 1][0].toFixed(1) + "," + my.toFixed(1) + " " + pts[i][0].toFixed(1) + "," + my.toFixed(1) + " " + pts[i][0].toFixed(1) + "," + pts[i][1].toFixed(1);
    }
    var svg = list.querySelector(".curve__svg");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "curve__svg");
      svg.setAttribute("aria-hidden", "true");
      svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      svg.firstChild.setAttribute("pathLength", "1");
      list.appendChild(svg);
    }
    svg.firstChild.setAttribute("d", d);
  }
  Array.prototype.forEach.call(curves, function (c) {
    drawCurve(c);
    if ("ResizeObserver" in window) new ResizeObserver(function () { drawCurve(c); }).observe(c.querySelector(".curve__list"));
  });
  if (curves.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        en.target.classList.add("is-drawn");
      });
    }, { threshold: 0.25 });
    Array.prototype.forEach.call(curves, function (c) {
      if (!motionOK()) return; // stays fully drawn
      c.classList.add("is-waiting");
      cio.observe(c);
    });
  }

  /* ---- 3. A phone you can turn ------------------------------------------- */
  // Built from the screenshots already in the list, so the list is the fallback.
  Array.prototype.forEach.call(document.querySelectorAll("[data-phone3d]"), function (list) {
    var items = Array.prototype.map.call(list.querySelectorAll("li"), function (li) {
      var img = li.querySelector("img"), cap = li.querySelector("figcaption"), strong = cap && cap.querySelector("strong");
      return {
        src: img.currentSrc || img.src, alt: img.alt,
        name: strong ? strong.textContent.replace(/[.:]\s*$/, "") : "Screen",
        caption: cap ? cap.innerHTML : ""
      };
    });
    if (items.length < 2) return;
    var wrap = document.createElement("div");
    wrap.className = "phone3d";
    var screens = items.map(function (it, i) {
      return '<img src="' + it.src + '" alt="' + it.alt.replace(/"/g, "&quot;") + '"' + (i ? ' class="is-hidden" aria-hidden="true"' : "") + ">";
    }).join("");
    var buttons = items.map(function (it, i) {
      return '<button type="button" class="phone3d__btn" aria-pressed="' + (i === 0) + '" data-i="' + i + '">' + it.name + "</button>";
    }).join("");
    wrap.innerHTML =
      '<div class="phone3d__stage"><div class="phone3d__float"><div class="phone3d__phone">' +
      '<div class="phone3d__back"></div><div class="phone3d__face"><div class="phone3d__screen">' + screens + '</div></div>' +
      "</div></div></div>" +
      '<div class="phone3d__side">' +
      '<p class="phone3d__hint">' + (canTilt ? "Tilt your phone, or drag, to turn it." : "Drag the phone to turn it.") + "</p>" +
      (tiltNeedsAsk ? '<button type="button" class="phone3d__switch phone3d__tilt">Turn it by tilting your phone</button>' : "") +
      '<div class="phone3d__btns" role="group" aria-label="Choose a screen">' + buttons + "</div>" +
      '<p class="phone3d__caption" aria-live="polite">' + items[0].caption + "</p>" +
      '<button type="button" class="phone3d__switch">Show the screens side by side</button></div>';
    list.parentNode.insertBefore(wrap, list);
    list.hidden = true;

    var stage = wrap.querySelector(".phone3d__stage"), phone = wrap.querySelector(".phone3d__phone");
    var imgs = wrap.querySelectorAll(".phone3d__screen img"), caption = wrap.querySelector(".phone3d__caption");
    var btns = wrap.querySelectorAll(".phone3d__btn");
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.i;
        Array.prototype.forEach.call(imgs, function (im, k) {
          im.classList.toggle("is-hidden", k !== i);
          if (k === i) im.removeAttribute("aria-hidden"); else im.setAttribute("aria-hidden", "true");
        });
        Array.prototype.forEach.call(btns, function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        caption.innerHTML = items[i].caption;
      });
    });
    var sw = wrap.querySelector(".phone3d__switch");
    sw.addEventListener("click", function () {
      var showList = list.hidden;
      list.hidden = !showList;
      stage.hidden = showList;
      wrap.querySelector(".phone3d__btns").hidden = showList;
      wrap.querySelector(".phone3d__hint").hidden = showList;
      caption.hidden = showList;
      wrap.classList.toggle("is-list", showList);
      sw.textContent = showList ? "Show the 3D phone" : "Show the screens side by side";
    });

    var ry = -16, rx = 5, drag = null;
    function set() { phone.style.setProperty("--ry", ry + "deg"); phone.style.setProperty("--rx", rx + "deg"); }
    stage.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, ry: ry, rx: rx };
      phone.classList.add("is-dragging");
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (drag) {
        ry = Math.max(-55, Math.min(55, drag.ry + (e.clientX - drag.x) * 0.4));
        rx = Math.max(-20, Math.min(20, drag.rx - (e.clientY - drag.y) * 0.25));
        set();
      } else if (e.pointerType === "mouse" && motionOK()) {
        var r = stage.getBoundingClientRect();
        ry = ((e.clientX - r.left) / r.width - 0.5) * 44; rx = (0.5 - (e.clientY - r.top) / r.height) * 16; set();
      }
    });
    function end() { drag = null; phone.classList.remove("is-dragging"); }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("pointerleave", function () { if (!drag) { ry = -16; rx = 5; set(); } });
    set();

    onTilt(function (x, y) {
      if (drag) return;
      phone.classList.add("is-tilting");
      ry = -16 + x * 1.3; rx = 5 - y * 0.7; set();
    });
    var askBtn = wrap.querySelector(".phone3d__tilt");
    if (askBtn) {
      askBtn.addEventListener("click", function () {
        askTilt().then(function (ok) {
          if (ok) askBtn.remove();
          else askBtn.textContent = "Tilt is off. Allow motion in Safari's settings to use it.";
        });
      });
    }
  });

  /* ---- 4. Lo-fi and hi-fi, stacked in 3D --------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-layers]"), function (list, n) {
    var figs = list.querySelectorAll("li");
    if (figs.length !== 2) return;
    var parts = Array.prototype.map.call(figs, function (li) {
      var img = li.querySelector("img"), cap = li.querySelector("figcaption");
      return { src: img.currentSrc || img.src, alt: img.alt, label: cap ? cap.textContent.trim() : "" };
    });
    var id = "layers-" + n;
    var wrap = document.createElement("div");
    wrap.className = "layers3d";
    wrap.innerHTML =
      '<div class="layers3d__stage" role="img" aria-label="' + (list.dataset.layers + " screen, two versions stacked in 3D. Bottom: " + parts[0].alt + " Top: " + parts[1].alt).replace(/"/g, "&quot;") + '">' +
      '<div class="layers3d__stack">' +
      parts.map(function (p, i) { return '<div class="layers3d__layer" style="--i:' + i + '"><img src="' + p.src + '" alt=""></div>'; }).join("") +
      "</div></div>" +
      '<div class="layers3d__controls">' +
      '<label for="' + id + '">Pull apart</label><input id="' + id + '" type="range" min="0" max="100" value="0">' +
      '<button type="button" class="layers3d__btn">Side by side</button></div>' +
      '<p class="layers3d__legend"><span>Bottom: ' + parts[0].label + "</span> <span>Top: " + parts[1].label + "</span></p>";
    list.parentNode.insertBefore(wrap, list);
    list.hidden = true;

    var stack = wrap.querySelector(".layers3d__stack"), range = wrap.querySelector("input"), stage = wrap.querySelector(".layers3d__stage");
    function setGap(v) { stack.style.setProperty("--gap", (v * 1.3).toFixed(1) + "px"); }
    range.addEventListener("input", function () { setGap(+range.value); });
    var btn = wrap.querySelector(".layers3d__btn");
    btn.addEventListener("click", function () {
      var showList = list.hidden;
      list.hidden = !showList;
      stage.hidden = showList;
      wrap.querySelector(".layers3d__legend").hidden = showList;
      range.disabled = showList;
      btn.textContent = showList ? "Stacked in 3D" : "Side by side";
    });
    // Pull the layers apart once, the first time they scroll into view.
    function open() {
      if (!motionOK()) { range.value = 70; setGap(70); return; }
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3), v = 70 * e;
        if (+range.value < v || p < 1) { range.value = v; setGap(v); }
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }
    if ("IntersectionObserver" in window) {
      var lio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { lio.disconnect(); setTimeout(open, 250); }
      }, { threshold: 0.6 });
      lio.observe(stage);
    } else open();
  });
})();
