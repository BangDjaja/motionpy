/* ============================================================
   PULSE MARATHON — motion.js
   GSAP 3 + ScrollTrigger. Semua animasi halaman ada di sini.
   Struktur: setiap fitur = satu fungsi init*(), dipanggil di boot().
   ============================================================ */
(function () {
  "use strict";

  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IS_TOUCH = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const $  = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));

  /* ---------------------------------------------------------
     0. UTIL — pecah teks jadi <span class="char">
     --------------------------------------------------------- */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = "";
    const frag = document.createDocumentFragment();
    [...text].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "char";
      s.textContent = ch === " " ? " " : ch;
      frag.appendChild(s);
    });
    el.appendChild(frag);
    return Array.from(el.children);
  }

  /** Bungkus tiap baris <br>-separated dengan mask agar bisa slide-up. */
  function maskLines(el) {
    const html = el.innerHTML;
    const parts = html.split(/<br\s*\/?>/i);
    el.innerHTML = parts
      .map((p) => `<span class="lines-mask"><span class="lines-inner">${p}</span></span>`)
      .join("");
    return $$(".lines-inner", el);
  }

  /* ---------------------------------------------------------
     1. PRELOADER
     --------------------------------------------------------- */
  function initPreloader(onDone) {
    const pre = $("#preloader");
    if (!pre || REDUCED) {
      if (pre) pre.style.display = "none";
      document.documentElement.classList.remove("is-locked");
      onDone();
      return;
    }

    document.documentElement.classList.add("is-locked");

    const word = $("#preloaderWord");
    const chars = splitChars(word);
    const fill = $("#preloaderFill");
    const count = $("#preloaderCount");
    const panel = $(".preloader__panel");
    const counter = { v: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        pre.classList.add("is-done");
        document.documentElement.classList.remove("is-locked");
        onDone();
      },
    });

    tl.from(chars, {
      yPercent: 120,
      opacity: 0,
      duration: 0.8,
      ease: "power4.out",
      stagger: 0.05,
    })
      .to(counter, {
        v: 100,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
          const v = Math.round(counter.v);
          count.textContent = v;
          fill.style.width = v + "%";
        },
      }, "-=0.35")
      .to(chars, {
        yPercent: -120,
        opacity: 0,
        duration: 0.55,
        ease: "power3.in",
        stagger: 0.025,
      }, "+=0.15")
      .to([fill.parentElement, count], { opacity: 0, duration: 0.3 }, "<")
      .to(panel, {
        scaleY: 1,
        duration: 0.7,
        ease: "power4.inOut",
        transformOrigin: "bottom",
      }, "-=0.2")
      .set(panel, { transformOrigin: "top" })
      .to(panel, { scaleY: 0, duration: 0.7, ease: "power4.inOut" })
      .set(pre, { display: "none" });
  }

  /* ---------------------------------------------------------
     2. CURSOR MAGNETIK
     --------------------------------------------------------- */
  function initCursor() {
    const wrap = $("#cursor");
    if (!wrap || IS_TOUCH || REDUCED) return;

    const dot = $("#cursorDot");
    const ring = $("#cursorRing");
    const label = $("#cursorLabel");

    // sembunyikan sampai pointer pertama bergerak (hindari "hantu" di pojok 0,0)
    gsap.set([dot, ring], { opacity: 0 });
    window.addEventListener("pointermove", function reveal() {
      gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
      window.removeEventListener("pointermove", reveal);
    }, { once: true, passive: true });

    const setDotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const setDotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const setRingX = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" });
    const setRingY = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" });

    window.addEventListener("pointermove", (e) => {
      setDotX(e.clientX); setDotY(e.clientY);
      setRingX(e.clientX); setRingY(e.clientY);
    }, { passive: true });

    // hover state + label
    $$("[data-cursor], a, button").forEach((el) => {
      el.addEventListener("pointerenter", () => {
        wrap.classList.add("is-active");
        label.textContent = el.dataset.cursor || "";
      });
      el.addEventListener("pointerleave", () => {
        wrap.classList.remove("is-active");
        label.textContent = "";
      });
    });

    // efek magnet pada tombol bulat
    $$(".cat__cta, .nav__burger, .btn--solid").forEach((el) => {
      const strength = 0.35;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - (r.left + r.width / 2)) * strength,
          y: (e.clientY - (r.top + r.height / 2)) * strength,
          duration: 0.5, ease: "power3.out",
        });
      });
      el.addEventListener("pointerleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ---------------------------------------------------------
     3. HERO — char reveal + parallax + garis lari
     --------------------------------------------------------- */
  function initHero() {
    const splits = $$("[data-split]");
    const allChars = splits.map((el) => splitChars(el));

    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

    allChars.forEach((chars, i) => {
      tl.from(chars, {
        yPercent: 118,
        rotate: 6,
        duration: 1.15,
        stagger: 0.035,
      }, i * 0.11);
    });

    // NB: [data-fade] sudah opacity:0 dari CSS, jadi wajib fromTo (bukan from).
    tl.fromTo("[data-fade]",
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, stagger: 0.09, ease: "power3.out" },
      0.35);

    // garis "stride" menggambar diri
    $$(".stride-line").forEach((p, i) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(p, {
        strokeDashoffset: 0,
        duration: 2.4,
        delay: 0.5 + i * 0.18,
        ease: "power2.inOut",
      });
    });

    // parallax berbasis scroll
    $$("[data-parallax]").forEach((el) => {
      const amt = parseFloat(el.dataset.parallax) || 0.15;
      gsap.to(el, {
        yPercent: amt * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el.closest("section") || el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    // hero fade-out saat keluar viewport
    gsap.to(".hero__inner", {
      y: -70, opacity: 0.15, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true },
    });

    return tl;
  }

  /* ---------------------------------------------------------
     4. COUNTDOWN LIVE
     --------------------------------------------------------- */
  function initCountdown() {
    const box = $("#countdown");
    if (!box) return;
    const target = new Date(box.dataset.start).getTime();
    if (isNaN(target)) return;

    const els = {
      d: $("#cdDays"), h: $("#cdHours"), m: $("#cdMins"), s: $("#cdSecs"),
    };
    const pad = (n) => String(Math.max(n, 0)).padStart(2, "0");

    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        els.d.textContent = els.h.textContent = els.m.textContent = els.s.textContent = "00";
        return;
      }
      const sec = Math.floor(diff / 1000);
      const d = Math.floor(sec / 86400);
      const h = Math.floor((sec % 86400) / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;

      if (els.s.textContent !== pad(s) && !REDUCED) {
        gsap.fromTo(els.s, { yPercent: -55, opacity: 0.25 },
          { yPercent: 0, opacity: 1, duration: 0.35, ease: "power3.out" });
      }
      els.d.textContent = String(d);
      els.h.textContent = pad(h);
      els.m.textContent = pad(m);
      els.s.textContent = pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------
     5. REVEAL ON SCROLL (generic)
     --------------------------------------------------------- */
  function initReveals() {
    $$("[data-reveal]").forEach((el) => {
      gsap.fromTo(el,
        { y: 42, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
    });

    // judul multi-baris: slide-up per baris
    $$("[data-lines]").forEach((el) => {
      const inners = maskLines(el);
      gsap.from(inners, {
        yPercent: 115,
        duration: 1.05,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });
  }

  /* ---------------------------------------------------------
     6. COUNTER ANGKA STATISTIK
     --------------------------------------------------------- */
  function initCounters() {
    $$("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end,
        duration: 2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = Math.round(obj.v).toLocaleString("id-ID") + suffix;
        },
      });
    });

    // progress bar kuota kategori
    $$("[data-fill]").forEach((el) => {
      gsap.to(el, {
        width: (el.dataset.fill || 0) + "%",
        duration: 1.4,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });
  }

  /* ---------------------------------------------------------
     7. KATEGORI — horizontal pinned scroll
     --------------------------------------------------------- */
  function initHorizontal() {
    const pin = $("#catsPin");
    const track = $("#catsTrack");
    if (!pin || !track) return;

    ScrollTrigger.matchMedia({
      "(min-width: 861px)": function () {
        const getDistance = () => track.scrollWidth - window.innerWidth + 40;

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top+=70",
            end: () => "+=" + getDistance(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // kartu naik berurutan saat section masuk viewport
        const cards = $$(".cat", track);
        const intro = gsap.fromTo(cards,
          { y: 70, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.85, ease: "power3.out", stagger: 0.09,
            scrollTrigger: { trigger: pin, start: "top 82%", once: true },
          });

        return () => {
          intro.scrollTrigger && intro.scrollTrigger.kill();
          gsap.set(track, { clearProps: "x" });
          gsap.set(cards, { clearProps: "opacity,transform" });
        };
      },

      "(max-width: 860px)": function () {
        // di layar kecil: scroll horizontal manual
        track.style.overflowX = "auto";
        track.style.scrollSnapType = "x mandatory";
        $$(".cat", track).forEach((c) => (c.style.scrollSnapAlign = "center"));
        return () => {
          track.style.overflowX = "";
          track.style.scrollSnapType = "";
        };
      },
    });
  }

  /* ---------------------------------------------------------
     8. RUTE — SVG path drawing + readout sinkron
     --------------------------------------------------------- */
  function initRoute() {
    const path = $("#routePath");
    const dot = $("#routeDotMark");
    const pin = $("#routePin");
    if (!path || !pin) return;

    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    const points = $$("[data-route-point]");
    const kmEl = $("#routeKm");
    const nameEl = $("#routeName");
    const detailEl = $("#routeDetail");
    let lastIdx = -1;

    function syncReadout(progress) {
      if (!points.length) return;
      const idx = Math.min(points.length - 1, Math.floor(progress * points.length));
      if (idx === lastIdx) return;
      lastIdx = idx;

      points.forEach((p, i) => p.classList.toggle("is-current", i === idx));
      const p = points[idx];

      if (REDUCED) {
        kmEl.textContent = p.dataset.km;
        nameEl.textContent = p.dataset.name;
        detailEl.textContent = p.dataset.detail;
        return;
      }
      gsap.fromTo([nameEl, detailEl],
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", stagger: 0.05 });
      kmEl.textContent = p.dataset.km;
      nameEl.textContent = p.dataset.name;
      detailEl.textContent = p.dataset.detail;
    }

    ScrollTrigger.create({
      trigger: pin,
      start: "top top+=70",
      end: "+=1400",
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        gsap.set(path, { strokeDashoffset: len * (1 - p) });
        const pt = path.getPointAtLength(len * p);
        gsap.set(dot, { attr: { cx: pt.x, cy: pt.y } });
        syncReadout(p);
      },
    });

    syncReadout(0);
  }

  /* ---------------------------------------------------------
     9. TIMELINE AGENDA
     --------------------------------------------------------- */
  function initTimeline() {
    const fill = $("#timelineFill");
    const list = $(".timeline");
    if (!list) return;

    if (fill) {
      gsap.to(fill, {
        height: "100%",
        ease: "none",
        scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 80%", scrub: 0.5 },
      });
    }

    $$(".tl").forEach((item) => {
      ScrollTrigger.create({
        trigger: item,
        start: "top 78%",
        end: "bottom 30%",
        onEnter: () => item.classList.add("is-in"),
        onEnterBack: () => item.classList.add("is-in"),
      });
      gsap.from(item.querySelector(".tl__body"), {
        x: 34, opacity: 0, duration: 0.85, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 85%", once: true },
      });
    });
  }

  /* ---------------------------------------------------------
     10. MARQUEE — kecepatan ikut kecepatan scroll
     --------------------------------------------------------- */
  function initMarquee() {
    $$("[data-marquee]").forEach((wrap) => {
      const track = $("[data-marquee-track]", wrap);
      if (!track) return;

      const baseDir = parseFloat(wrap.dataset.marqueeDir) || 1;
      const width = track.scrollWidth / 2 || track.scrollWidth;
      let dir = baseDir;

      const tween = gsap.to(track, {
        x: -width,
        duration: 28,
        ease: "none",
        repeat: -1,
        modifiers: {
          x: (x) => (parseFloat(x) % width) + "px",
        },
      });

      if (REDUCED) { tween.pause(); return; }

      ScrollTrigger.create({
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (v !== 0) dir = v > 0 ? baseDir : -baseDir;
          const boost = gsap.utils.clamp(1, 7, 1 + Math.abs(v) / 480);
          gsap.to(tween, { timeScale: dir * boost, duration: 0.4, overwrite: true });
        },
      });
      // kembali ke kecepatan normal saat scroll berhenti
      let idle;
      window.addEventListener("scroll", () => {
        clearTimeout(idle);
        idle = setTimeout(() => {
          gsap.to(tween, { timeScale: dir, duration: 0.8 });
        }, 180);
      }, { passive: true });
    });
  }

  /* ---------------------------------------------------------
     11. TILT 3D pada kartu
     --------------------------------------------------------- */
  function initTilt() {
    if (IS_TOUCH || REDUCED) return;
    $$("[data-tilt]").forEach((card) => {
      const max = 7;
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, {
          rotateY: px * max * 2,
          rotateX: -py * max * 2,
          y: -6,
          transformPerspective: 900,
          duration: 0.55, ease: "power3.out",
        });
      });
      card.addEventListener("pointerleave", () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.8, ease: "power3.out" });
      });
    });
  }

  /* ---------------------------------------------------------
     12. NAV — hide on scroll down, menu mobile, smooth anchor
     --------------------------------------------------------- */
  function initNav() {
    const nav = $("#nav");
    const burger = $("#navBurger");
    const menu = $("#menu");
    const progress = $("#scrollProgress");

    if (nav) {
      ScrollTrigger.create({
        start: "top -80",
        end: 99999,
        onUpdate: (self) => {
          nav.classList.toggle("is-stuck", self.scroll() > 80);
          if (menu && menu.classList.contains("is-open")) return;
          nav.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 320);
        },
      });
    }

    if (progress) {
      gsap.to(progress, {
        width: "100%", ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
      });
    }

    // menu overlay
    if (burger && menu) {
      const items = $$(".menu__list a span");
      const tl = gsap.timeline({ paused: true })
        .set(menu, { visibility: "visible" })
        .to(menu, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" })
        .to(items, { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.06 }, "-=0.35");

      let open = false;
      const toggle = (force) => {
        open = force === undefined ? !open : force;
        burger.setAttribute("aria-expanded", String(open));
        menu.setAttribute("aria-hidden", String(!open));
        menu.classList.toggle("is-open", open);
        document.documentElement.classList.toggle("is-locked", open);
        open ? tl.play() : tl.reverse();
      };
      burger.addEventListener("click", () => toggle());
      $$(".menu__list a").forEach((a) => a.addEventListener("click", () => toggle(false)));
      window.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) toggle(false); });
    }

    // smooth anchor scroll
    $$("[data-nav]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (!id || !id.startsWith("#")) return;
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        gsap.to(window, {
          duration: REDUCED ? 0 : 1.1,
          ease: "power3.inOut",
          scrollTo: { y: t, offsetY: 68, autoKill: true },
        });
      });
    });

    const toTop = $("#toTop");
    if (toTop) {
      toTop.addEventListener("click", () => {
        gsap.to(window, { duration: REDUCED ? 0 : 1.2, ease: "power3.inOut", scrollTo: 0 });
      });
    }
  }

  /* ---------------------------------------------------------
     13. FOOTER besar — skala saat masuk
     --------------------------------------------------------- */
  function initFooter() {
    const big = $(".foot__big");
    if (!big) return;
    gsap.from(big, {
      scale: 0.92, opacity: 0, y: 40,
      duration: 1.2, ease: "expo.out",
      scrollTrigger: { trigger: ".foot", start: "top 85%", once: true },
    });
  }

  /* ---------------------------------------------------------
     BOOT
     --------------------------------------------------------- */
  function boot() {
    initCursor();
    initNav();
    initCountdown();
    initReveals();
    initCounters();
    initHorizontal();
    initRoute();
    initTimeline();
    initMarquee();
    initTilt();
    initFooter();

    ScrollTrigger.refresh();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreloader(() => {
      initHero();
      boot();
    });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
