/* Hardoi tourism concept: interactions and scroll motion (GSAP + ScrollTrigger + Flip, Lenis smooth scroll). */
(() => {
  "use strict";
  const { IMG, COLORS, KIND_LABEL, PLACES, HERO, STAYS, ERAS, MONTHS, MONTH_FULL, EVENTS, CITIES } =
    window.HARDOI_DATA;
  const P = Object.fromEntries(PLACES.map((p) => [p.id, p]));

  /* ---------- helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const img = (path, alt = "", eager = false) =>
    `<img src="${IMG + path}" alt="${esc(alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer" onerror="var f=this.closest('[data-fallback]');if(f)f.classList.add('noimg');this.remove()">`;
  const mapsUrl = (q) =>
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + ", Uttar Pradesh");
  const ICON_PLUS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const G = typeof window.gsap !== "undefined";
  const root = document.documentElement;
  if (!G) root.classList.add("no-gsap");
  if (reduce) root.classList.add("no-motion");
  if (G) {
    gsap.registerPlugin(ScrollTrigger, Flip);
    gsap.defaults({ ease: "expo.out", duration: 0.6 });
  }

  let lenis = null;
  if (G && !reduce && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1.05, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const lockScroll = (on) => {
    if (lenis) on ? lenis.stop() : lenis.start();
    document.body.style.overflow = on ? "hidden" : "";
  };
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  function trapFocus(container, e) {
    if (e.key !== "Tab") return;
    const f = $$('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', container).filter(
      (el) => el.offsetParent !== null,
    );
    if (!f.length) return;
    const first = f[0],
      last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ---------- trip state ---------- */
  let trip = [];
  try {
    trip = JSON.parse(localStorage.getItem("hardoi-trip") || "[]").filter((id) => P[id]);
  } catch (e) {
    trip = [];
  }
  const saveTrip = () => {
    try {
      localStorage.setItem("hardoi-trip", JSON.stringify(trip));
    } catch (e) {}
  };
  const inTrip = (id) => trip.includes(id);
  let lastUndo = null;
  function toggleTrip(id, silent) {
    const had = inTrip(id);
    const before = trip.slice();
    trip = had ? trip.filter((x) => x !== id) : [...trip, id];
    saveTrip();
    syncTrip();
    if (!silent)
      toast(had ? `Removed ${P[id].name} from your trip` : `Added ${P[id].name} to your trip`, () => {
        trip = before;
        saveTrip();
        syncTrip();
      });
  }
  function syncTrip(init) {
    const c = $(".trip-btn__count");
    c.textContent = trip.length;
    const btn = $(".trip-btn");
    if (!init) {
      btn.classList.remove("bump");
      void btn.offsetWidth;
      btn.classList.add("bump");
    }
    $$(".tile__add").forEach((b) => {
      const on = inTrip(b.dataset.id);
      b.setAttribute("aria-pressed", on);
      b.setAttribute(
        "aria-label",
        (on ? "Remove " : "Add ") + P[b.dataset.id].name + (on ? " from my trip" : " to my trip"),
      );
    });
    if (currentPlace) setPanelTrip(currentPlace);
    renderTrip();
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, undo) {
    const t = $("#toast");
    $("#toastMsg").textContent = msg;
    lastUndo = undo || null;
    $("#toastUndo").hidden = !undo;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 3200);
  }
  $("#toastUndo").addEventListener("click", () => {
    if (lastUndo) lastUndo();
    lastUndo = null;
    $("#toast").classList.remove("is-on");
  });

  /* ---------- hero slideshow ---------- */
  const slidesEl = $("#slides"),
    dotsEl = $("#dots");
  const SLIDE_MS = 5200;
  root.style.setProperty("--slide", SLIDE_MS / 1000 + "s");
  slidesEl.innerHTML = HERO.map(
    (id, i) =>
      `<div class="slide${i === 0 ? " is-active" : ""}" data-fallback>${img(P[id].imgs[0], P[id].name, i === 0)}</div>`,
  ).join("");
  dotsEl.innerHTML = HERO.map(
    (id, i) =>
      `<button class="dot${i === 0 ? " is-active" : ""}" type="button" aria-label="Show ${esc(P[id].name)}"${i === 0 ? ' aria-current="true"' : ""}><i></i></button>`,
  ).join("");
  let si = 0,
    slideTimer = null;
  let heroVisible = true;
  function setCaption(animate) {
    const p = P[HERO[si]];
    const nameEl = $("#capName");
    const apply = () => {
      nameEl.textContent = p.name;
      $("#capWhere").textContent = p.where;
      $("#capOpen").dataset.place = p.id;
      $("#capOpen").setAttribute("aria-label", "Open " + p.name);
    };
    if (animate && G && !reduce) {
      gsap.to(nameEl, {
        yPercent: -105,
        duration: 0.32,
        ease: "power3.in",
        onComplete: () => {
          apply();
          gsap.fromTo(nameEl, { yPercent: 105 }, { yPercent: 0, duration: 0.55 });
        },
      });
    } else apply();
  }
  function goSlide(i) {
    const slides = $$(".slide"),
      dots = $$(".dot");
    si = (i + HERO.length) % HERO.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === si));
    dots.forEach((d, k) => {
      d.classList.remove("is-active");
      d.classList.toggle("is-done", k < si);
      d.removeAttribute("aria-current");
    });
    void dots[si].offsetWidth;
    dots[si].classList.add("is-active");
    dots[si].setAttribute("aria-current", "true");
    setCaption(true);
  }
  function startSlides() {
    stopSlides();
    if (!reduce && heroVisible && !document.hidden) slideTimer = setInterval(() => goSlide(si + 1), SLIDE_MS);
  }
  function stopSlides() {
    clearInterval(slideTimer);
    slideTimer = null;
  }
  dotsEl.addEventListener("click", (e) => {
    const d = e.target.closest(".dot");
    if (!d) return;
    goSlide($$(".dot").indexOf(d));
    startSlides();
  });
  setCaption(false);
  document.addEventListener("visibilitychange", () => (document.hidden ? stopSlides() : startSlides()));

  /* ---------- name word ---------- */
  const OLD = "Haridrohi",
    DROP = [3, 5, 7];
  $(".name__word").innerHTML = [...OLD]
    .map((c, i) => `<span class="ch${DROP.includes(i) ? " drop" : ""}" aria-hidden="true">${c}</span>`)
    .join("");

  /* ---------- places grid ---------- */
  const grid = $("#grid");
  grid.innerHTML = PLACES.map(
    (p) => `
  <article class="tile${p.size ? " tile--" + p.size : ""}" data-id="${p.id}" data-cats="${p.cats.join(" ")}">
    <button class="tile__open" type="button" data-place="${p.id}" aria-label="Open ${esc(p.name)}">
      <div class="tile__media" data-fallback style="--fb:${COLORS[p.cats[p.cats.length - 1]]}">${img(p.imgs[0], "")}</div>
      <div class="tile__body">
        <span class="tile__where">${esc(p.where)}</span>
        <h3>${esc(p.name)}</h3>
        ${p.size === "big" || p.size === "wide" ? `<p>${esc(p.short)}</p>` : ""}
      </div>
    </button>
    <button class="tile__add" type="button" data-id="${p.id}" aria-pressed="false">${ICON_PLUS}</button>
  </article>`,
  ).join("");
  $$("#filters .chip").forEach((ch) => {
    const f = ch.dataset.f;
    if (f !== "all") ch.querySelector("small").textContent = PLACES.filter((p) => p.cats.includes(f)).length;
  });

  grid.addEventListener("click", (e) => {
    const add = e.target.closest(".tile__add");
    if (add) {
      toggleTrip(add.dataset.id);
      if (G && !reduce) gsap.fromTo(add, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    }
  });

  $("#filters").addEventListener("click", (e) => {
    const ch = e.target.closest(".chip");
    if (!ch || ch.getAttribute("aria-pressed") === "true") return;
    $$("#filters .chip").forEach((c) => c.setAttribute("aria-pressed", c === ch));
    const f = ch.dataset.f,
      tiles = $$(".tile");
    const apply = () =>
      tiles.forEach((t) =>
        t.classList.toggle("is-hidden", f !== "all" && !t.dataset.cats.split(" ").includes(f)),
      );
    if (!G || reduce) {
      apply();
      if (G) ScrollTrigger.refresh();
      return;
    }
    const state = Flip.getState(tiles);
    apply();
    Flip.from(state, {
      duration: 0.6,
      ease: "expo.out",
      scale: true,
      absolute: true,
      nested: true,
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.05 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.88, duration: 0.3, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  });

  /* ---------- place panel ---------- */
  const panel = $("#panel"),
    scrim = $("#scrim");
  let currentPlace = null,
    pImgIndex = 0,
    returnFocus = null,
    panelOpen = false;

  function setPanelTrip(id) {
    const b = $("#pTrip"),
      on = inTrip(id);
    b.setAttribute("aria-pressed", on);
    b.textContent = on ? "Saved to my trip" : "Add to my trip";
  }
  function showImg(i, animate) {
    const p = P[currentPlace];
    pImgIndex = (i + p.imgs.length) % p.imgs.length;
    const box = $("#pImg");
    box.classList.remove("noimg");
    const old = box.querySelector("img");
    box.insertAdjacentHTML(
      "beforeend",
      img(p.imgs[pImgIndex], `${p.name}, photo ${pImgIndex + 1} of ${p.imgs.length}`, true),
    );
    const nu = box.lastElementChild;
    if (nu && nu.tagName === "IMG") {
      nu.style.position = "absolute";
      nu.style.inset = "0";
    }
    if (animate && G && !reduce && nu && nu.tagName === "IMG") {
      gsap.fromTo(
        nu,
        { clipPath: "inset(0 0 0 100%)" },
        {
          clipPath: "inset(0 0 0 0%)",
          duration: 0.7,
          ease: "expo.inOut",
          onComplete: () => old && old.remove(),
        },
      );
    } else if (old) old.remove();
    $$(".thumb").forEach((t, k) => t.setAttribute("aria-current", k === pImgIndex));
    const multi = p.imgs.length > 1;
    $("#pPrevImg").hidden = $("#pNextImg").hidden = !multi;
  }
  function fillPanel(id) {
    const p = P[id];
    currentPlace = id;
    $("#pTitle").textContent = p.name;
    $("#pWhere").textContent = p.where;
    $("#pKinds").innerHTML = p.cats
      .map((c) => `<span class="kind kind--${c}">${KIND_LABEL[c]}</span>`)
      .join("");
    $("#pText").innerHTML =
      p.text.map((t) => `<p>${esc(t)}</p>`).join("") +
      (p.deva ? `<p class="panel__deva" lang="hi">${p.deva}</p>` : "");
    $("#pFacts").innerHTML = p.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    $("#pMap").href = mapsUrl(p.q);
    $("#pMap").setAttribute("aria-label", "Get directions to " + p.name + " (opens Google Maps)");
    $("#pImg").innerHTML = "";
    $("#pThumbs").innerHTML =
      p.imgs.length > 1
        ? p.imgs
            .map(
              (src, k) =>
                `<button class="thumb" type="button" data-k="${k}" aria-label="Photo ${k + 1}" data-fallback>${img(src, "")}</button>`,
            )
            .join("")
        : "";
    showImg(0, false);
    setPanelTrip(id);
    const i = PLACES.findIndex((x) => x.id === id);
    const prev = PLACES[(i - 1 + PLACES.length) % PLACES.length],
      next = PLACES[(i + 1) % PLACES.length];
    $("#pPrev span").textContent = prev.name;
    $("#pPrev").dataset.place = prev.id;
    $("#pNext span").textContent = next.name;
    $("#pNext").dataset.place = next.id;
    $(".panel__body").scrollTop = 0;
    panel.scrollTop = 0;
  }

  function openPlace(id, fromEl) {
    if (!P[id]) return;
    if (panelOpen) {
      swapPlace(id);
      return;
    }
    returnFocus = document.activeElement;
    fillPanel(id);
    panelOpen = true;
    lockScroll(true);
    stopSlides();
    const media = fromEl && fromEl.querySelector(".tile__media");
    if (!G || reduce) {
      panel.style.visibility = "visible";
      scrim.style.visibility = "visible";
      scrim.style.opacity = 1;
      $("#pClose").focus();
      return;
    }
    gsap.set(panel, { autoAlpha: 1 });
    const tl = gsap.timeline({ onComplete: () => $("#pClose").focus({ preventScroll: true }) });
    tl.fromTo(
      panel,
      { clipPath: "inset(0 0 0 100%)" },
      { clipPath: "inset(0 0 0 0%)", duration: 0.75, ease: "expo.inOut" },
      0,
    );
    if (media) {
      const r = media.getBoundingClientRect(),
        t = $("#pImg").getBoundingClientRect();
      const fly = document.createElement("div");
      fly.className = "fly";
      fly.appendChild(media.cloneNode(true));
      fly.firstElementChild.style.position = "absolute";
      fly.firstElementChild.style.inset = "0";
      document.body.appendChild(fly);
      gsap.set(fly, { left: r.left, top: r.top, width: r.width, height: r.height });
      gsap.set("#pImg", { autoAlpha: 0 });
      tl.to(
        fly,
        {
          left: t.left,
          top: t.top,
          width: t.width,
          height: t.height,
          borderRadius: 0,
          duration: 0.75,
          ease: "expo.inOut",
        },
        0,
      )
        .set("#pImg", { autoAlpha: 1 })
        .add(() => fly.remove());
    } else {
      tl.fromTo("#pImg", { scale: 1.15 }, { scale: 1, duration: 1 }, 0.2);
    }
    tl.fromTo(
      ".panel__top, .p-anim, .panel__pn",
      { autoAlpha: 0, x: 40 },
      { autoAlpha: 1, x: 0, stagger: 0.05, duration: 0.6 },
      0.35,
    ).fromTo(".thumb", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.4 }, 0.55);
  }
  function swapPlace(id) {
    if (!G || reduce) {
      fillPanel(id);
      return;
    }
    gsap
      .timeline()
      .to(".p-anim", { autoAlpha: 0, x: -30, duration: 0.22, stagger: 0.03, ease: "power2.in" })
      .to("#pImg", { clipPath: "inset(0 100% 0 0)", duration: 0.35, ease: "expo.in" }, 0)
      .add(() => fillPanel(id))
      .fromTo(
        "#pImg",
        { clipPath: "inset(0 0 0 100%)" },
        { clipPath: "inset(0 0 0 0%)", duration: 0.6, ease: "expo.out" },
      )
      .fromTo(
        ".p-anim",
        { autoAlpha: 0, x: 30 },
        { autoAlpha: 1, x: 0, stagger: 0.04, duration: 0.5 },
        "<.05",
      )
      .fromTo(
        ".thumb",
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.35 },
        "<.1",
      );
  }
  function closePlace() {
    if (!panelOpen) return;
    panelOpen = false;
    const done = () => {
      lockScroll(false);
      startSlides();
      currentPlace = null;
      if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
    };
    if (!G || reduce) {
      panel.style.visibility = "hidden";
      scrim.style.visibility = "hidden";
      scrim.style.opacity = 0;
      done();
      return;
    }
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(panel, { autoAlpha: 0, clipPath: "none" });
          done();
        },
      })
      .to(".panel__top, .p-anim, .panel__pn, .thumb", {
        autoAlpha: 0,
        x: 20,
        duration: 0.2,
        stagger: 0.02,
        ease: "power2.in",
      })
      .to(panel, { clipPath: "inset(0 0 0 100%)", duration: 0.6, ease: "expo.inOut" }, 0.1);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-place]");
    if (!t || t.closest(".tile__add")) return;
    e.preventDefault();
    const tile = t.closest(".tile");
    if (drawerOpen) closeTrip(true);
    openPlace(t.dataset.place, tile);
  });
  $("#pClose").addEventListener("click", closePlace);
  $("#pPrevImg").addEventListener("click", () => showImg(pImgIndex - 1, true));
  $("#pNextImg").addEventListener("click", () => showImg(pImgIndex + 1, true));
  $("#pThumbs").addEventListener("click", (e) => {
    const b = e.target.closest(".thumb");
    if (b) showImg(+b.dataset.k, true);
  });
  $("#pTrip").addEventListener("click", () => toggleTrip(currentPlace));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return;
    else if (e.key === "ArrowRight" && !/INPUT/.test(e.target.tagName)) showImg(pImgIndex + 1, true);
    else if (e.key === "ArrowLeft" && !/INPUT/.test(e.target.tagName)) showImg(pImgIndex - 1, true);
    trapFocus(panel, e);
  });

  /* ---------- trip drawer ---------- */
  const drawer = $("#drawer");
  let drawerOpen = false,
    drawerReturn = null;
  function renderTrip() {
    const list = $("#tripList");
    list.innerHTML = trip
      .map((id, k) => {
        const p = P[id];
        return `
    <li class="ti"><span class="ti__n">${k + 1}</span>
      <div class="ti__img" data-fallback style="--fb:${COLORS[p.cats[p.cats.length - 1]]}">${img(p.imgs[0], "")}</div>
      <div><b>${esc(p.name)}</b><small>${esc(p.where)}</small></div>
      <button class="ti__rm" type="button" data-rm="${id}" aria-label="Remove ${esc(p.name)} from my trip">Remove</button></li>`;
      })
      .join("");
    const empty = !trip.length;
    $("#tripEmpty").hidden = !empty;
    list.hidden = empty;
    $("#tripFoot").hidden = empty;
    if (!empty) {
      const pts = trip.map((id) => P[id].q + ", Uttar Pradesh");
      const dest = pts[pts.length - 1],
        way = pts.slice(0, -1);
      $("#tripRoute").href =
        "https://www.google.com/maps/dir/?api=1&origin=" +
        encodeURIComponent("Hardoi Railway Station, Hardoi") +
        "&destination=" +
        encodeURIComponent(dest) +
        (way.length ? "&waypoints=" + encodeURIComponent(way.join("|")) : "") +
        "&travelmode=driving";
    }
  }
  function openTrip() {
    if (panelOpen) closePlace();
    drawerReturn = document.activeElement;
    drawerOpen = true;
    lockScroll(true);
    if (!G || reduce) {
      drawer.style.visibility = "visible";
      drawer.style.transform = "none";
      scrim.style.visibility = "visible";
      scrim.style.opacity = 1;
      $("#tripClose").focus();
      return;
    }
    gsap
      .timeline({ onComplete: () => $("#tripClose").focus({ preventScroll: true }) })
      .to(scrim, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, 0)
      .fromTo(drawer, { x: "100%", autoAlpha: 1 }, { x: "0%", duration: 0.6, ease: "expo.out" }, 0)
      .fromTo(".ti", { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, stagger: 0.05, duration: 0.45 }, 0.15);
  }
  function closeTrip(quick) {
    if (!drawerOpen) return;
    drawerOpen = false;
    const done = () => {
      if (!quick) lockScroll(false);
      if (!quick && drawerReturn && drawerReturn.focus) drawerReturn.focus({ preventScroll: true });
    };
    if (!G || reduce) {
      drawer.style.visibility = "hidden";
      drawer.style.transform = "";
      scrim.style.visibility = "hidden";
      scrim.style.opacity = 0;
      done();
      return;
    }
    gsap
      .timeline({ onComplete: done })
      .to(drawer, { x: "100%", duration: quick ? 0.3 : 0.45, ease: "expo.in" }, 0)
      .set(drawer, { autoAlpha: 0 })
      .to(scrim, { autoAlpha: 0, duration: 0.3 }, 0);
  }
  $$("[data-open-trip]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      closeMenu();
      openTrip();
    }),
  );
  $("#tripClose").addEventListener("click", () => closeTrip());
  scrim.addEventListener("click", () => {
    closeTrip();
    closePlace();
  });
  $("#tripList").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (!rm) return;
    const li = rm.closest(".ti"),
      id = rm.dataset.rm;
    if (G && !reduce)
      gsap.to(li, {
        autoAlpha: 0,
        x: 40,
        height: 0,
        paddingTop: 0,
        paddingBottom: 0,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => toggleTrip(id),
      });
    else toggleTrip(id);
  });
  $("#tripClear").addEventListener("click", () => {
    const before = trip.slice();
    trip = [];
    saveTrip();
    syncTrip();
    toast("Cleared your trip", () => {
      trip = before;
      saveTrip();
      syncTrip();
    });
  });
  drawer.addEventListener("keydown", (e) => trapFocus(drawer, e));

  /* ---------- mobile menu ---------- */
  const menu = $("#menu");
  let menuOpen = false;
  function openMenu() {
    menuOpen = true;
    lockScroll(true);
    if (!G || reduce) {
      menu.style.visibility = "visible";
      $(".menu__close").focus();
      return;
    }
    gsap
      .timeline({ onComplete: () => $(".menu__close").focus() })
      .fromTo(
        menu,
        { autoAlpha: 1, clipPath: "circle(0% at 100% 0%)" },
        { clipPath: "circle(150% at 100% 0%)", duration: 0.7, ease: "expo.inOut" },
      )
      .fromTo(
        ".menu li",
        { yPercent: 100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, stagger: 0.05, duration: 0.5 },
        0.25,
      );
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    lockScroll(false);
    if (!G || reduce) {
      menu.style.visibility = "hidden";
      return;
    }
    gsap.to(menu, {
      clipPath: "circle(0% at 100% 0%)",
      duration: 0.5,
      ease: "expo.inOut",
      onComplete: () => gsap.set(menu, { autoAlpha: 0 }),
    });
  }
  $(".menu-btn").addEventListener("click", openMenu);
  $(".menu__close").addEventListener("click", () => {
    closeMenu();
    $(".menu-btn").focus();
  });
  menu.addEventListener("keydown", (e) => trapFocus(menu, e));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (panelOpen) closePlace();
    else if (drawerOpen) closeTrip();
    else if (menuOpen) {
      closeMenu();
      $(".menu-btn").focus();
    }
  });

  /* anchor links */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute("data-open-trip")) return;
    const id = a.getAttribute("href").slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (menuOpen) {
      closeMenu();
      setTimeout(() => scrollToEl(el), 380);
    } else scrollToEl(el);
  });

  /* ---------- seasons ---------- */
  const monthsEl = $("#months");
  monthsEl.innerHTML = MONTHS.map((m, i) => {
    const ev = EVENTS.filter((e) => e.m.includes(i));
    return `<button class="m" type="button" data-m="${i}" aria-pressed="false" aria-label="${MONTH_FULL[i]}${ev.length ? ", " + ev.length + (ev.length > 1 ? " things on" : " thing on") : ""}"><span>${m}</span><span class="m__dots">${ev.map((e) => `<i class="i-${e.k}"></i>`).join("")}</span></button>`;
  }).join("");
  function pickMonth(i, animate) {
    $$(".m").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m === i));
    const ev = EVENTS.filter((e) => e.m.includes(i)),
      out = $("#calOut");
    out.innerHTML = ev.length
      ? ev
          .map(
            (e) =>
              `<article class="ev" style="--c:${e.k === "bird" ? "var(--haldi)" : "var(--gulal)"}"><h4>${esc(e.t)}</h4><p>${esc(e.d)}</p><button type="button" data-place="${e.p}">Open ${esc(P[e.p].name)}</button></article>`,
          )
          .join("")
      : `<article class="ev" style="--c:rgba(255,255,255,.5)"><h4>A quiet month in ${MONTH_FULL[i]}</h4><p>No fairs or bird season. Shahabad, Victoria Hall and the temples in town make an easy day out.</p><button type="button" data-place="diler">Open the Tomb of Nawab Diler Khan</button></article>`;
    if (animate && G && !reduce)
      gsap.fromTo(".ev", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.5 });
  }
  monthsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".m");
    if (b) pickMonth(+b.dataset.m, true);
  });
  pickMonth(new Date().getMonth(), false);

  /* ---------- timeline ---------- */
  $("#track").innerHTML = ERAS.map(
    (e) => `
  <article class="era${e.legend ? " era--legend" : ""}">
    <p class="era__year">${e.y}</p>
    <h3>${esc(e.t)}</h3>
    <p>${esc(e.d)}</p>
    <button type="button" data-place="${e.p}">Open ${esc(P[e.p].name)}</button>
  </article>`,
  ).join("");

  /* ---------- reach chart ---------- */
  const HUB = 42,
    R = (km) => HUB + 11 * Math.sqrt(km);
  function buildChart() {
    const rings = [50, 100, 200, 400];
    const pos = (c, r) => {
      const a = ((c.b - 90) * Math.PI) / 180;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, cos: Math.cos(a), sin: Math.sin(a) };
    };
    let s = `<svg viewBox="-330 -330 660 660" role="img">`;
    rings.forEach((k) => {
      s += `<circle class="ring" r="${R(k).toFixed(1)}"/><text class="ring-label" x="6" y="${(-R(k) - 6).toFixed(1)}">${k} km</text>`;
    });
    CITIES.forEach((c, i) => {
      const p = pos(c, R(c.road)),
        s0 = pos(c, HUB),
        len = R(c.road) - HUB;
      const anchor = p.cos > 0.3 ? "start" : p.cos < -0.3 ? "end" : "middle";
      const lx = p.x + p.cos * 16 + (anchor === "middle" ? 0 : 0),
        ly = p.y + p.sin * 16;
      const baseY = anchor === "middle" ? (p.sin > 0 ? ly + 16 : ly - 30) : ly - 4;
      s += `<g class="leg" data-i="${i}"><line class="spoke" x1="${s0.x.toFixed(1)}" y1="${s0.y.toFixed(1)}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="0"/>
      <g class="city" data-i="${i}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="8"/>
      <text text-anchor="${anchor}"><tspan x="${lx.toFixed(1)}" y="${baseY.toFixed(1)}">${c.n}</tspan><tspan class="km" data-km x="${lx.toFixed(1)}" dy="26">${c.road}</tspan></text></g></g>`;
    });
    s += `<g class="hub"><circle r="${HUB}"/><text text-anchor="middle" dominant-baseline="central" y="2">Hardoi</text></g></svg>`;
    $("#chart").innerHTML = s;
  }
  buildChart();
  let mode = "road";
  function renderDist() {
    $("#dist").innerHTML = CITIES.map((c, i) => {
      const km = mode === "rail" ? c.rail : c.road;
      const off = km == null;
      return `<li data-i="${i}" class="${off ? "is-dim" : ""}"><span>${c.n}</span>${off ? '<span class="na">No rail distance listed</span>' : "<b>" + km + " km</b>"}</li>`;
    }).join("");
    $("#reachNote").textContent =
      mode === "rail"
        ? "Hardoi has its own railway station. By train it is 102 km from Lucknow and 394 km from New Delhi."
        : "Flying in? Lucknow is the nearest airport, 110 km away by road or 102 km by train.";
  }
  function setMode(m, animate) {
    mode = m;
    $$(".toggle button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
    renderDist();
    $$(".leg").forEach((g, i) => {
      const c = CITIES[i],
        on = m === "road" || c.rail != null;
      g.classList.toggle("is-dim", !on);
      g.querySelector("[data-km]").textContent = m === "rail" && c.rail != null ? c.rail : c.road;
      const line = g.querySelector(".spoke");
      if (animate && G && !reduce && on)
        gsap.fromTo(
          line,
          { strokeDashoffset: R(c.road) - HUB },
          { strokeDashoffset: 0, duration: 0.7, delay: i * 0.05, ease: "expo.out" },
        );
    });
  }
  $(".toggle").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && b.dataset.mode !== mode) setMode(b.dataset.mode, true);
  });
  setMode("road", false);
  function hot(i, on) {
    const leg = $(`.leg[data-i="${i}"]`),
      li = $(`#dist li[data-i="${i}"]`);
    leg && leg.classList.toggle("is-hot", on);
    li && li.classList.toggle("is-hot", on);
    if (on && G && !reduce && leg)
      gsap.fromTo(
        leg.querySelector(".city circle"),
        { attr: { r: 8 } },
        { attr: { r: 12 }, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" },
      );
  }
  $("#dist").addEventListener("mouseover", (e) => {
    const li = e.target.closest("li");
    if (li) hot(li.dataset.i, true);
  });
  $("#dist").addEventListener("mouseout", (e) => {
    const li = e.target.closest("li");
    if (li) hot(li.dataset.i, false);
  });

  /* ---------- stays ---------- */
  const TYPES = [
    ["all", "All"],
    ["Hotel", "Hotels"],
    ["Guesthouse", "Guesthouses"],
    ["Inn", "Inns"],
  ];
  let stayType = "all",
    stayQ = "";
  $("#stayFilters").innerHTML = TYPES.map(
    ([k, l]) =>
      `<button class="chip" type="button" data-t="${k}" aria-pressed="${k === "all"}">${l}<small>${k === "all" ? STAYS.length : STAYS.filter((s) => s.t === k).length}</small></button>`,
  ).join("");
  function renderStays(animate) {
    const q = stayQ.trim().toLowerCase();
    const list = STAYS.filter(
      (s) => (stayType === "all" || s.t === stayType) && (!q || (s.n + " " + s.a).toLowerCase().includes(q)),
    );
    $("#stays").innerHTML = list
      .map(
        (s, k) => `
    <li class="st">
      <button class="st__row" type="button" aria-expanded="false" aria-controls="st-${k}">
        <span class="st__name">${esc(s.n)}</span>
        <span class="st__type" data-t="${s.t}"><i></i>${s.t}</span>
        <span class="st__area">${esc(s.a)}</span>
        <span class="st__plus" aria-hidden="true">${ICON_PLUS}</span>
      </button>
      <div class="st__more" id="st-${k}"><div class="st__more-in">
        ${s.p ? `<a class="btn btn--solid" href="tel:+91${s.p}">Call ${s.p.replace(/(\d{5})(\d{5})/, "$1 $2")}</a>` : ""}
        <a class="btn" href="mailto:${s.e}">Email ${esc(s.e)}</a>
        <a class="btn" href="${mapsUrl(s.n + ", " + s.a + ", Hardoi")}" target="_blank" rel="noopener">See on map</a>
      </div></div>
    </li>`,
      )
      .join("");
    const empty = $("#staysEmpty");
    empty.hidden = !!list.length;
    if (!list.length)
      empty.textContent = `No stays match "${stayQ}". Try an area like Canal Road or Azad Nagar, or clear the search.`;
    if (animate && G && !reduce)
      gsap.fromTo(".st", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.4 });
    if (G) ScrollTrigger.refresh();
  }
  $("#stayFilters").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    stayType = c.dataset.t;
    $$("#stayFilters .chip").forEach((x) => x.setAttribute("aria-pressed", x === c));
    renderStays(true);
  });
  let qTimer;
  $("#staySearch").addEventListener("input", (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => {
      stayQ = e.target.value;
      renderStays(true);
    }, 120);
  });
  $("#stays").addEventListener("click", (e) => {
    const row = e.target.closest(".st__row");
    if (!row) return;
    const more = row.nextElementSibling,
      open = row.getAttribute("aria-expanded") === "true";
    row.setAttribute("aria-expanded", !open);
    if (!G || reduce) {
      more.style.height = open ? "0" : "auto";
      return;
    }
    gsap.to(more, {
      height: open ? 0 : "auto",
      duration: 0.45,
      ease: "expo.out",
      onComplete: () => ScrollTrigger.refresh(),
    });
    if (!open)
      gsap.fromTo(
        more.querySelectorAll(".btn"),
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.35, delay: 0.05 },
      );
  });
  renderStays();

  /* ---------- nav behaviour ---------- */
  const nav = $(".nav");
  function setNav(theme) {
    nav.dataset.theme = theme;
  }

  /* nav colour follows whichever section sits under it (works with pinned sections) */
  let navRaf = 0;
  function updateNavTheme() {
    navRaf = 0;
    for (const el of document.elementsFromPoint(innerWidth / 2, 36)) {
      if (nav.contains(el)) continue;
      const sec = el.closest("[data-nav]");
      if (sec) {
        if (nav.dataset.theme !== sec.dataset.nav) setNav(sec.dataset.nav);
        return;
      }
    }
  }
  const queueNavTheme = () => {
    if (!navRaf) navRaf = requestAnimationFrame(updateNavTheme);
  };
  addEventListener("resize", queueNavTheme);
  let lastY = 0;
  function onScrollNav(y) {
    nav.classList.toggle("is-solid", y > 40);
    nav.classList.toggle("is-hidden", y > lastY + 4 && y > 400 && !panelOpen && !drawerOpen && !menuOpen);
    if (y < lastY - 4) nav.classList.remove("is-hidden");
    lastY = y;
    queueNavTheme();
  }
  if (lenis) lenis.on("scroll", (e) => onScrollNav(e.scroll));
  else addEventListener("scroll", () => onScrollNav(scrollY), { passive: true });

  /* ---------- scroll choreography ---------- */
  function choreography() {
    if (!G) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* hero: zoom through the letters */
      const word = $("#maskWord");
      const origin = () => {
        try {
          const n = word.getNumberOfChars(),
            r = word.getExtentOfChar(n - 1);
          return r.x + r.width * 0.5 + " " + (r.y + r.height * 0.68);
        } catch (e) {
          const b = word.getBBox();
          return b.x + b.width * 0.92 + " " + (b.y + b.height * 0.6);
        }
      };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "+=125%",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        .to(".hero__intro", { autoAlpha: 0, y: -30, duration: 0.18, ease: "power1.in" }, 0)
        .fromTo(word, { scale: 1 }, { scale: 22, svgOrigin: origin, ease: "power3.in", duration: 1 }, 0)
        .to(".hero__veil", { opacity: 0, duration: 0.3, ease: "none" }, 0.62)
        .fromTo(".hero__slides", { scale: 1.2 }, { scale: 1, duration: 1, ease: "none" }, 0)
        .to(".hero__shade", { opacity: 1, duration: 0.25, ease: "none" }, 0.72)
        .fromTo(
          ".hero__caption",
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" },
          0.8,
        );

      /* Haridrohi -> Hardoi */
      const chars = $$(".name__word .ch");
      const drops = chars.filter((c) => c.classList.contains("drop"));
      const keeps = chars.filter((c) => !c.classList.contains("drop"));
      const shift = (el) => {
        const i = chars.indexOf(el);
        let before = 0,
          total = 0;
        chars.forEach((c, k) => {
          if (DROP.includes(k)) {
            total += c.offsetWidth;
            if (k < i) before += c.offsetWidth;
          }
        });
        return total / 2 - before;
      };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".name",
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        })
        .to(drops, { color: "#E0245E", duration: 0.12, ease: "none" }, 0)
        .to(
          drops,
          {
            yPercent: 130,
            rotation: (i) => [-16, 12, -9][i],
            autoAlpha: 0,
            duration: 0.4,
            stagger: 0.05,
            ease: "power2.in",
          },
          0.14,
        )
        .to(keeps, { x: (i, el) => shift(el), duration: 0.4, ease: "power3.inOut" }, 0.36)
        .to(".name__old", { autoAlpha: 0, y: -12, duration: 0.12 }, 0.3)
        .fromTo(".name__new", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.14 }, 0.52)
        .fromTo(
          ".name__story > *",
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.2, ease: "power2.out" },
          0.7,
        );

      /* sandi photo parallax */
      gsap.fromTo(
        "#sandiImg",
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: ".sandi__photo", start: "top bottom", end: "bottom top", scrub: true },
        },
      );

      /* reach lines draw once */
      ScrollTrigger.create({
        trigger: "#chart",
        start: "top 75%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            ".spoke",
            { strokeDashoffset: (i, el) => +el.getAttribute("stroke-dasharray") },
            { strokeDashoffset: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" },
          );
          gsap.fromTo(
            ".city",
            { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" },
            { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.06, delay: 0.25, ease: "back.out(2)" },
          );
        },
      });
    });

    /* timeline: horizontal on wide screens */
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const track = $("#track");
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: ".time",
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      gsap.to(".time__bar i", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".time",
          start: "top top",
          end: () => "+=" + dist(),
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      return () => gsap.set(track, { x: 0 });
    });
    mm.add("(max-width: 899px), (prefers-reduced-motion: reduce)", () => {
      $(".time").classList.add("is-native");
      return () => $(".time").classList.remove("is-native");
    });
  }

  /* ---------- intro ---------- */
  function intro() {
    const ready = () => {
      document.body.classList.remove("is-loading");
      startSlides();
    };
    if (!G || reduce) {
      ready();
      return;
    }
    lockScroll(true);
    gsap
      .timeline({
        onComplete: () => {
          $(".loader").remove();
          lockScroll(false);
          ready();
        },
      })
      .from(".loader__mark", { yPercent: 60, autoAlpha: 0, duration: 0.5, ease: "expo.out" })
      .to(".loader__layer", { yPercent: -100, duration: 0.75, stagger: -0.1, ease: "expo.inOut" }, 0.45)
      .from(
        "#maskWord",
        {
          scale: 0.82,
          svgOrigin: () => {
            const b = $("#maskWord").getBBox();
            return b.x + b.width / 2 + " " + (b.y + b.height / 2);
          },
          duration: 1.1,
          ease: "expo.out",
        },
        0.85,
      )
      .from(".hero__intro > *", { autoAlpha: 0, y: 24, stagger: 0.08, duration: 0.7 }, 1)
      .from(".nav", { autoAlpha: 0, y: -20, duration: 0.6 }, 1.05);
  }

  /* run the hero slideshow only while the hero is on screen */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      heroVisible = e.isIntersecting;
      heroVisible ? startSlides() : stopSlides();
    }).observe($(".hero"));
  }

  syncTrip(true);
  const go = () => {
    choreography();
    intro();
    queueNavTheme();
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  if (G) addEventListener("load", () => ScrollTrigger.refresh());
})();
