/* vidunjayakody.com motion layer: scroll-linked, not scroll-triggered.
   The page tells one story as you scroll: a day passing, from window light to dusk.
   Every animation below is scrubbed (its progress IS the scroll position),
   so scrolling back plays it in reverse.

   Requires: gsap, ScrollTrigger, SplitText, Lenis (loaded before this file). */
(() => {
  const SITE = window.SITE || {};
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger, window.SplitText);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mm = gsap.matchMedia();

  // How closely animations follow the scroll (seconds of catch-up). Lower = snappier.
  const SCRUB = 0.35;

  /* ---------------------------------------------------------------- Smooth scroll
     Lenis drives the scroll; ScrollTrigger listens to it; one shared ticker.
     A higher wheel multiplier and lerp make each wheel notch travel further and
     settle faster, so the page feels responsive rather than heavy. */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.35, touchMultiplier: 1.4, anchors: { offset: -20 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------------------------------------------------------------- Header
     Fixed over the pinned intro; gains a backdrop once you leave it. */
  const header = $(".site-header:not(.site-header--solid)");
  if (header) {
    ScrollTrigger.create({
      start: "top -80",
      onToggle: (self) => header.classList.toggle("is-scrolled", self.isActive),
    });
  }

  /* ---------------------------------------------------------------- Split headings
     Words sit in masks and rise into place as their heading enters. */
  $$(".section__title, .page-title").forEach((el) => {
    if (!window.SplitText) return;
    const split = SplitText.create(el, { type: "words", mask: "words" });
    gsap.from(split.words, {
      yPercent: 110, rotate: 4, stagger: 0.08, ease: "none",
      scrollTrigger: { trigger: el, start: "top 95%", end: "top 78%", scrub: SCRUB },
    });
  });

  /* ---------------------------------------------------------------- Intro: the sun moves
     The hero and the pillars row are pinned together, so the screen stays full
     and the photo keeps its natural size. While pinned, window-light bars sweep
     across the wall, dusk settles over the photo (no zoom, no crop), the name
     lifts away letter by letter, and the pillar icons draw themselves. */
  const intro = $(".intro");
  const hero = $(".hero");
  const pillars = $$(".pillar");

  const prepPillars = () => pillars.map((pillar) => {
    const shapes = $$("path, circle, rect", pillar);
    shapes.forEach((sh) => {
      const len = sh.getTotalLength ? sh.getTotalLength() : 120;
      gsap.set(sh, { strokeDasharray: len, strokeDashoffset: len });
    });
    return { pillar, shapes };
  });
  const addPillars = (tl, at, span) => {
    prepPillars().forEach(({ pillar, shapes }, i) => {
      const t = at + i * span * 0.25;
      // Text stays readable from the start; the icons trace themselves in.
      tl.to(shapes, { strokeDashoffset: 0, duration: span * 0.45, stagger: 0.02 }, t)
        .fromTo($$(".om", pillar), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: span * 0.35 }, t);
    });
  };

  if (hero) {
    const chars = window.SplitText ? SplitText.create($(".hero__title"), { type: "chars" }).chars : [];
    const heroTweens = (tl) => tl
      .to(".hero__light", { xPercent: -55, opacity: 0.25, duration: 1 }, 0)
      .to(".hero__dusk", { opacity: 0.85, duration: 1 }, 0.1)
      // Explicit start values rendered immediately at position 0: these are
      // mid-entrance at load, and GSAP would otherwise restore that hidden
      // state whenever the scroll sits before the tween. The CSS entrance
      // animation overrides inline styles while it plays, so it still shows.
      .fromTo([".hero .eyebrow", ".hero__intro", ".hero__actions"],
        { y: 0, opacity: 1 },
        { y: -40, opacity: 0, stagger: 0.05, duration: 0.35 }, 0)
      .fromTo(chars, { y: 0, opacity: 1, rotate: 0 }, {
        y: (i) => -36 - (i % 3) * 26,
        opacity: 0,
        rotate: (i) => (i % 2 ? 6 : -6),
        stagger: { each: 0.022, from: "start" },
        duration: 0.35,
      }, 0.2);

    // Tall-enough desktop screens: pin hero + pillars as one screen.
    mm.add("(min-width: 861px) and (min-height: 620px)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: intro || hero, start: "top top", end: "+=55%", pin: true, scrub: SCRUB, anticipatePin: 1 },
      });
      heroTweens(tl);
      addPillars(tl, 0, 0.6);
    });

    // Phones and short screens: same story without pinning.
    mm.add("(max-width: 860px), (max-height: 619px)", () => {
      heroTweens(gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom 20%", scrub: SCRUB },
      }));
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".pillars", start: "top 92%", end: "top 55%", scrub: SCRUB },
      });
      addPillars(tl, 0, 0.7);
    });
  }

  /* ---------------------------------------------------------------- Featured work
     Tiles arrive on scroll; columns travel at different speeds for depth;
     each dot wave sweeps in and keeps rippling with your scroll, like a live signal. */
  const grid = $("#work-grid");
  if (grid) {
    const tiles = $$(".tile", grid);
    mm.add("(min-width: 1001px)", () => {
      tiles.forEach((tile, i) => {
        const col = i % 3;
        gsap.fromTo(tile, { y: 90 + col * 50, opacity: 0 }, {
          y: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: tile, start: "top 102%", end: "top 82%", scrub: SCRUB },
        });
        // continuous parallax: middle column drifts against the outer two
        gsap.to(tile, {
          yPercent: col === 1 ? -14 : 6, ease: "none",
          scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    mm.add("(max-width: 1000px)", () => {
      tiles.forEach((tile) => {
        gsap.fromTo(tile, { y: 60, opacity: 0 }, {
          y: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: tile, start: "top 100%", end: "top 85%", scrub: SCRUB },
        });
      });
    });
  }

  // Waves anywhere on the site (home tiles and project pages)
  $$("canvas[data-wave]").forEach((canvas) => {
    const host = canvas.closest(".tile, .project") || canvas;
    const draw = (p) => {
      const reveal = Math.min(1, Math.max(0, (p - 0.04) / 0.2));
      SITE.drawWave(canvas, reveal, p * 5);
    };
    draw(0);
    ScrollTrigger.create({
      trigger: host, start: "top bottom", end: "bottom top",
      onUpdate: (self) => draw(self.progress),
      onRefresh: (self) => draw(self.progress),
    });
  });

  /* ---------------------------------------------------------------- Photography: aperture
     The feed opens like a lens: a small rounded frame widens to full size. */
  const feed = $(".photo-feed");
  if (feed) {
    gsap.fromTo(feed,
      { clipPath: "inset(16% 24% 16% 24% round 40px)" },
      { clipPath: "inset(0% 0% 0% 0% round 14px)", ease: "none",
        scrollTrigger: { trigger: feed, start: "top 92%", end: "top 55%", scrub: SCRUB } });
    gsap.fromTo($(".photo-feed__inner", feed) || feed.firstElementChild,
      { scale: 1.25 },
      { scale: 1, ease: "none",
        scrollTrigger: { trigger: feed, start: "top 92%", end: "top 55%", scrub: SCRUB } });
  }

  /* ---------------------------------------------------------------- Art: dusk gallery
     Pins and turns sideways: scrolling down carries the paintings left. Each
     painting drifts inside its frame, a gold line marks your place, and the
     section warms toward dusk. */
  const reel = $(".art-reel");
  if (reel) {
    const track = $(".art-reel__track", reel);
    const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: reel, start: "top top",
        end: () => "+=" + (distance() * 0.55 + innerHeight * 0.15),
        pin: true, scrub: SCRUB, anticipatePin: 1, invalidateOnRefresh: true,
      },
    });
    tl.to(track, { x: () => -distance(), duration: 1 }, 0.08)
      .fromTo(".art-reel__progress span", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.08)
      .to(reel, { backgroundColor: "#1F120F", duration: 0.5 }, 0)
      .to(reel, { backgroundColor: "#16120F", duration: 0.3 }, 0.78);
    // Frames bob against each other as they travel; the art itself is never cropped.
    $$(".reel-item", reel).forEach((item, i) => {
      const d = i % 2 ? 1 : -1;
      tl.fromTo(item, { y: 26 * d }, { y: -26 * d, duration: 1 }, 0.08);
    });
    $$(".reel-item figcaption", reel).forEach((cap, i) => {
      tl.from(cap, { y: 20, opacity: 0, duration: 0.12 }, 0.08 + i * 0.13);
    });
  }

  /* ---------------------------------------------------------------- Contact: the lotus
     A large lotus draws itself as you arrive at the end of the page. */
  const lotus = $(".contact__lotus");
  if (lotus) {
    const shapes = $$("path", lotus);
    shapes.forEach((s) => {
      const len = s.getTotalLength();
      gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.to(shapes, {
      strokeDashoffset: 0, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: ".section--contact", start: "top 90%", end: "top 45%", scrub: SCRUB },
    });
    gsap.from(".contact__form", {
      y: 80, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".contact__form", start: "top 100%", end: "top 80%", scrub: SCRUB },
    });
  }

  /* ---------------------------------------------------------------- Inner pages
     Project cards and gallery pieces arrive as you reach them. */
  $$(".project, .piece, .tile--compact, .role, .post-item").forEach((el) => {
    gsap.fromTo(el, { y: 60, opacity: 0 }, {
      y: 0, opacity: 1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 100%", end: "top 85%", scrub: SCRUB },
    });
  });

  /* ---------------------------------------------------------------- Keep measurements right
     Fonts and the Instagram feed change the page height after load. */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  let rt;
  const feedEl = document.querySelector(".photo-feed");
  if (feedEl && window.ResizeObserver) {
    let lastH = 0;
    new ResizeObserver(([e]) => {
      const h = Math.round(e.contentRect.height);
      if (Math.abs(h - lastH) < 4) return;
      lastH = h;
      clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250);
    }).observe(feedEl);
  }
})();
