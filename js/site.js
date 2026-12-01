/* vidunjayakody.com: basics that work with or without the motion layer. */
(() => {
  const root = document.documentElement;
  root.classList.add("js");

  /* ---- Motion is always on ---- */
  const motionOn = true;
  window.SITE = { motionOn };
  root.classList.add("motion");

  /* ---- Hero: the light comes in once the photo has loaded ---- */
  const heroImg = document.querySelector(".hero__photo img");
  const light = () => root.classList.add("is-lit");
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener("load", light, { once: true });
    heroImg.addEventListener("error", light, { once: true });
    setTimeout(light, 1800);
  } else {
    setTimeout(light, 30);
  }

  /* ---- Page transitions: fallback for browsers without cross-document
     View Transitions (Firefox). Others use the CSS @view-transition rule. ---- */
  if (!("PageRevealEvent" in window)) {
    root.classList.add("fx-fallback");
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // same page, only the #hash differs: let the browser (or Lenis) scroll
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      root.classList.add("is-leaving");
      setTimeout(() => { location.href = url.href; }, 300);
    });
    // coming back via the back button restores the old page: undo the fade
    addEventListener("pageshow", (e) => { if (e.persisted) root.classList.remove("is-leaving"); });
  }

  /* ---- Mobile menu ---- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.toggleAttribute("data-open", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    matchMedia("(min-width: 861px)").addEventListener("change", () => setOpen(false));
  }

  /* ---- Dotted wave fields ----
     draw(canvas, reveal 0..1, phase radians). The motion layer drives reveal
     and phase from scroll. */
  const waveSets = {
    a: { amp: 0.13, freq: 5.2, phase: 0.6, tilt: 0.14, top: 0.16 },
    b: { amp: 0.08, freq: 8.0, phase: 2.1, tilt: 0.22, top: 0.14 },
    c: { amp: 0.15, freq: 3.4, phase: 4.0, tilt: 0.09, top: 0.10 },
  };

  function drawWave(canvas, reveal = 1, shift = 0) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (reveal <= 0) return;

    const p = waveSets[canvas.dataset.wave] || waveSets.a;
    const rows = 26, cols = Math.max(60, Math.round(w / 3.4));
    const x0 = w * 0.28;
    const edge = reveal * 1.15;
    for (let j = 0; j < rows; j++) {
      const depth = j / (rows - 1);
      for (let i = 0; i <= cols; i++) {
        const t = i / cols;
        if (t > edge) break;
        const x = x0 + t * (w - x0) * 1.05;
        const y = h * p.top + depth * h * 0.24
          + Math.sin(t * p.freq + j * p.tilt + p.phase + shift) * h * p.amp * (0.55 + depth * 0.5)
          - t * h * 0.06;
        const keepClear = Math.max(0, Math.min(1, (h * 0.56 - y) / (h * 0.14)));
        const lead = reveal < 1 ? Math.max(0, 1 - (edge - t) / 0.08) : 0;
        const a = (Math.min(1, t * 2.4) * (0.10 + depth * 0.32) + lead * 0.45) * keepClear;
        if (a < 0.02) continue;
        ctx.fillStyle = lead > 0 ? `rgba(240, 214, 170, ${Math.min(1, a).toFixed(3)})`
                                 : `rgba(226, 214, 196, ${a.toFixed(3)})`;
        ctx.fillRect(x, y, 0.9 + depth * 0.5, 0.9 + depth * 0.5);
      }
    }
  }
  window.SITE.drawWave = drawWave;

  /* ---- Contact form: send in place, say what happened ---- */
  const form = document.querySelector(".contact__form");
  if (form && window.fetch) {
    const status = form.querySelector(".form-status");
    const button = form.querySelector("button[type=submit]");
    const label = button.querySelector("[data-label]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      button.disabled = true;
      label.textContent = "Sending…";
      status.removeAttribute("data-state");
      status.textContent = "";
      try {
        const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        status.dataset.state = "sent";
        status.textContent = "Message sent. I’ll reply to the email you gave.";
      } catch {
        status.dataset.state = "error";
        status.innerHTML = 'The message didn’t send. Check your connection and try again, or email <a href="mailto:vidunvj@gmail.com">vidunvj@gmail.com</a>.';
      } finally {
        button.disabled = false;
        label.textContent = "Send message";
      }
    });
  }
})();
