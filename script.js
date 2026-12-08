/**
 * Richard Tanduyan — Interactive Portfolio (Vanilla JS)
 */

document.addEventListener("DOMContentLoaded", () => {
  initEntranceLoader();
  initSimpleMode();
  initMobileMenu();
  initParallax();
  initPinnedStoryRibbon();
  initPhysicsIdBadge();
  initRedDoorPortal();
  initDarkHeaderSync();
  initVibePlayer();
  initScrollProgress();
  initCustomCursor();
  initToolChips();
  initPhClock();
  initCopyEmail();
  initFooterYear();
});

/* 1. Cinematic Entrance Loader */
function initEntranceLoader() {
  const loader = document.getElementById("entrance-loader");
  const percentEl = document.getElementById("loader-percent");
  const enterBtn = document.getElementById("enter-studio-btn");
  const simpleBtn = document.getElementById("enter-simple-btn");
  const actionsWrap = loader ? loader.querySelector(".entrance-actions") : null;
  const replayBtn = document.getElementById("replay-loader");

  if (!loader) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const runCounter = () => {
    document.body.classList.add("is-locked");
    loader.classList.remove("is-leaving", "is-hidden");
    if (actionsWrap) actionsWrap.classList.remove("is-ready");

    if (prefersReduced) {
      if (percentEl) percentEl.textContent = "100%";
      if (actionsWrap) actionsWrap.classList.add("is-ready");
      return;
    }

    const duration = 900;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (percentEl) {
        percentEl.textContent = `${String(Math.round(eased * 100)).padStart(2, "0")}%`;
      }
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else if (actionsWrap) {
        actionsWrap.classList.add("is-ready");
      }
    };

    requestAnimationFrame(tick);
  };

  const dismissLoader = (enableSimple) => {
    if (enableSimple) {
      document.body.classList.add("simple-mode");
      const toggle = document.getElementById("simple-mode-toggle");
      if (toggle) toggle.setAttribute("aria-pressed", "true");
    }
    loader.classList.add("is-leaving");
    document.body.classList.remove("is-locked");
    setTimeout(() => loader.classList.add("is-hidden"), 950);
  };

  if (enterBtn) enterBtn.addEventListener("click", () => dismissLoader(false));
  if (simpleBtn) simpleBtn.addEventListener("click", () => dismissLoader(true));

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      runCounter();
    });
  }

  runCounter();
}

/* Simple Mode Toggle */
function initSimpleMode() {
  const toggle = document.getElementById("simple-mode-toggle");
  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const isSimple = document.body.classList.toggle("simple-mode");
    toggle.setAttribute("aria-pressed", String(isSimple));
  });
}

/* Mobile Menu */
function initMobileMenu() {
  const toggleBtn = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (open) => {
    toggleBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = !open;
  };

  toggleBtn.addEventListener("click", () => {
    setOpen(toggleBtn.getAttribute("aria-expanded") !== "true");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

/* 2. Multi-Layer Parallax (Lerped, Zero-Idle-CPU) */
function initParallax() {
  const layers = Array.from(document.querySelectorAll(".parallax-layer"));
  if (!layers.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const items = layers.map((el) => ({
    el,
    scrollSpeed: parseFloat(el.dataset.parallaxScroll || "0"),
    mouseStrength: parseFloat(el.dataset.parallaxMouse || "0"),
    cx: 0,
    cy: 0,
  }));

  let targetScroll = window.scrollY;
  let mx = 0;
  let my = 0;
  let rafId = null;

  const lerp = (a, b, f) => a + (b - a) * f;

  const update = () => {
    if (document.body.classList.contains("simple-mode") || window.innerWidth <= 960) {
      rafId = null;
      return;
    }

    let active = false;
    for (const item of items) {
      let dx = finePointer ? mx * item.mouseStrength : 0;
      let dy = finePointer ? my * item.mouseStrength : 0;

      if (item.scrollSpeed !== 0) {
        dy += Math.max(-70, Math.min(70, targetScroll * item.scrollSpeed));
      }

      item.cx = lerp(item.cx, dx, 0.26);
      item.cy = lerp(item.cy, dy, 0.26);

      if (Math.abs(dx - item.cx) > 0.08 || Math.abs(dy - item.cy) > 0.08) {
        active = true;
      }

      item.el.style.setProperty("--px", `${item.cx.toFixed(2)}px`);
      item.el.style.setProperty("--py", `${item.cy.toFixed(2)}px`);
    }

    rafId = active ? requestAnimationFrame(update) : null;
  };

  const kick = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  window.addEventListener(
    "scroll",
    () => {
      targetScroll = window.scrollY;
      kick();
    },
    { passive: true }
  );

  if (finePointer) {
    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        kick();
      },
      { passive: true }
    );
  }
}

/* 3. Pinned Story Scene — Scroll-to-Maximize Center Photo + Crimson Ribbon */
function initPinnedStoryRibbon() {
  const track = document.getElementById("story-track");
  const ribbonPath = document.getElementById("story-ribbon-progress");
  const currentEl = document.getElementById("story-current");
  const meterFill = document.getElementById("story-meter-fill");
  const cards = Array.from(document.querySelectorAll(".story-focus-card"));
  const dots = Array.from(document.querySelectorAll(".story-dot"));

  if (!track || !cards.length) return;

  let ribbonLength = 0;
  if (ribbonPath && typeof ribbonPath.getTotalLength === "function") {
    ribbonLength = ribbonPath.getTotalLength();
    ribbonPath.style.strokeDasharray = `${ribbonLength}`;
    ribbonPath.style.strokeDashoffset = `${ribbonLength}`;
  }

  let trackTop = 0;
  let scrollable = 1;
  let lastActiveIndex = -1;
  let scheduled = false;

  const measure = () => {
    trackTop = track.getBoundingClientRect().top + window.scrollY;
    scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
  };

  const render = () => {
    scheduled = false;
    if (window.innerWidth <= 960) return;

    const progress = Math.max(0, Math.min(1, (window.scrollY - trackTop) / scrollable));

    if (ribbonPath && ribbonLength > 0) {
      ribbonPath.style.strokeDashoffset = `${(ribbonLength * (1 - progress)).toFixed(1)}`;
    }

    const total = cards.length;
    const segment = 1 / total;

    // Smoothly maximize each photo in the center, then crossfade to the next
    cards.forEach((card, i) => {
      const start = i * segment;
      const local = (progress - start) / segment; // 0..1 while this card is active

      let opacity = 0;
      let scale = 0.72;
      let yOffset = 18;

      if (local >= -0.18 && local <= 1.18) {
        if (local < 0) {
          // Gently approaching before its turn
          const t = (local + 0.18) / 0.18;
          opacity = t * 0.35;
          scale = 0.72 + t * 0.08;
          yOffset = 18 * (1 - t);
        } else if (local <= 0.78) {
          // Slowly maximizing in the middle of the screen!
          const t = local / 0.78;
          const eased = 1 - Math.pow(1 - t, 2.2);
          opacity = Math.min(1, 0.35 + t * 2.4);
          scale = 0.8 + eased * 0.28; // grows smoothly from 0.80 -> 1.08
          yOffset = 0;
        } else {
          // Smoothly exits as next photo takes over (last photo stays visible at end)
          const t = Math.min(1, (local - 0.78) / 0.22);
          if (i === total - 1) {
            opacity = 1;
            scale = 1.08;
            yOffset = 0;
          } else {
            opacity = 1 - t;
            scale = 1.08 + t * 0.07;
            yOffset = -12 * t;
          }
        }
      }

      card.style.opacity = opacity.toFixed(3);
      card.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
      card.style.zIndex = opacity > 0.4 ? "3" : "1";
    });

    const activeIndex = Math.min(total - 1, Math.floor(progress * total));
    if (activeIndex !== lastActiveIndex) {
      lastActiveIndex = activeIndex;
      cards.forEach((card, idx) => card.classList.toggle("is-active", idx === activeIndex));
      dots.forEach((dot, idx) => dot.classList.toggle("is-active", idx === activeIndex));
      if (currentEl) currentEl.textContent = String(activeIndex + 1).padStart(2, "0");
    }

    if (meterFill) meterFill.style.width = `${(progress * 100).toFixed(1)}%`;
  };

  const onScroll = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.dataset.storyJump || "0", 10);
      measure();
      // Jump cleanly to the maximized peak of that photo
      const targetProgress = (idx + 0.55) / cards.length;
      window.scrollTo({
        top: trackTop + scrollable * targetProgress,
        behavior: "smooth",
      });
    });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      measure();
      onScroll();
    },
    { passive: true }
  );

  measure();
  render();
}

/* 4. Interactive Physics Lanyard ID Badge */
function initPhysicsIdBadge() {
  const stage = document.getElementById("badge-stage");
  const badge = document.getElementById("id-badge");
  const strap = document.getElementById("lanyard-strap");
  if (!stage || !badge || !strap) return;

  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let angle = -4;
  let vAngle = 0;

  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startBadgeX = 0;
  let startBadgeY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;

  let rafId = null;

  const render = () => {
    let settled = false;

    if (!dragging) {
      vx = (vx - 0.1 * x) * 0.87;
      vy = (vy - 0.1 * y) * 0.87;
      x += vx;
      y += vy;

      const targetAngle = -x * 0.14 - vx * 0.75;
      vAngle = (vAngle + (targetAngle - angle) * 0.14) * 0.85;
      angle += vAngle;

      if (
        Math.abs(x) < 0.08 &&
        Math.abs(y) < 0.08 &&
        Math.abs(vx) < 0.05 &&
        Math.abs(vy) < 0.05 &&
        Math.abs(angle) < 0.08 &&
        Math.abs(vAngle) < 0.05
      ) {
        x = 0;
        y = 0;
        vx = 0;
        vy = 0;
        angle = 0;
        vAngle = 0;
        settled = true;
      }
    } else {
      const targetAngle = Math.max(-32, Math.min(32, -x * 0.16));
      angle += (targetAngle - angle) * 0.32;
    }

    badge.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg)`;

    const clipX = 180 + x;
    const clipY = 152 + y;
    const ctrlX = 180 + x * 0.45;
    const ctrlY = Math.max(40, clipY * 0.55);
    strap.setAttribute(
      "d",
      `M 180 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${clipX.toFixed(1)} ${clipY.toFixed(1)}`
    );

    if (settled) {
      rafId = null;
    } else {
      rafId = requestAnimationFrame(render);
    }
  };

  const wake = () => {
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  badge.addEventListener("pointerdown", (e) => {
    dragging = true;
    badge.setPointerCapture(e.pointerId);
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startBadgeX = x;
    startBadgeY = y;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    vx = 0;
    vy = 0;
    wake();
  });

  badge.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    x = Math.max(-130, Math.min(130, startBadgeX + (e.clientX - dragStartX)));
    y = Math.max(-60, Math.min(120, startBadgeY + (e.clientY - dragStartY)));
    vx = (e.clientX - lastPointerX) * 0.45;
    vy = (e.clientY - lastPointerY) * 0.45;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    wake();
  });

  const endDrag = () => {
    dragging = false;
    wake();
  };
  badge.addEventListener("pointerup", endDrag);
  badge.addEventListener("pointercancel", endDrag);

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            vx = 10;
            wake();
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    obs.observe(stage);
  }

  wake();
}

/* 5. 3D Interactive Red Door Portal */
function initRedDoorPortal() {
  const stage = document.getElementById("portal-stage");
  const door = document.getElementById("red-door");
  const openBtn = document.getElementById("open-door-btn");
  const closeBtn = document.getElementById("close-door-btn");
  const inside = document.getElementById("portal-inside");
  if (!stage || !door) return;

  const setOpen = (isOpen) => {
    stage.classList.toggle("is-open", isOpen);
    door.setAttribute("aria-expanded", String(isOpen));
    if (inside) inside.setAttribute("aria-hidden", String(!isOpen));
  };

  door.addEventListener("click", () => setOpen(true));
  if (openBtn) openBtn.addEventListener("click", () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && stage.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

/* Dark Header Sync on Portal Section */
function initDarkHeaderSync() {
  const header = document.getElementById("site-header");
  const portal = document.getElementById("portal");
  if (!header || !portal || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        header.classList.toggle("is-dark", entry.isIntersecting);
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(portal);
}

/* Chill Lo-Fi Web Audio Vibe Pill */
function initVibePlayer() {
  const btn = document.getElementById("vibe-player");
  const icon = document.getElementById("vibe-icon");
  if (!btn) return;

  let ctx = null;
  let masterGain = null;
  let loopTimer = null;
  let isPlaying = false;
  let step = 0;

  const chords = [
    [174.61, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 293.66],
    [146.83, 174.61, 220.0, 261.63],
    [130.81, 164.81, 196.0, 246.94],
  ];

  const playChord = (notes) => {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, now);

      noteGain.gain.setValueAtTime(0.0001, now + i * 0.04);
      noteGain.gain.linearRampToValueAtTime(0.06, now + i * 0.04 + 0.25);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.5);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(now + i * 0.04);
      osc.stop(now + 2.6);
    });
  };

  btn.addEventListener("click", () => {
    if (isPlaying) {
      isPlaying = false;
      btn.classList.remove("is-playing");
      btn.setAttribute("aria-pressed", "false");
      if (icon) icon.innerHTML = "&#9654;";
      clearInterval(loopTimer);
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.65;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();

    isPlaying = true;
    btn.classList.add("is-playing");
    btn.setAttribute("aria-pressed", "true");
    if (icon) icon.innerHTML = "&#10074;&#10074;";

    playChord(chords[step % chords.length]);
    step++;
    loopTimer = setInterval(() => {
      playChord(chords[step % chords.length]);
      step++;
    }, 2600);
  });
}

/* Top Scroll Progress Line (GPU scaleX, Zero Reflow) */
function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;

  let maxScroll = 1;
  let scheduled = false;

  const measure = () => {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };

  const render = () => {
    scheduled = false;
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const onScroll = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      measure();
      onScroll();
    },
    { passive: true }
  );

  measure();
  render();
}

/* Custom Magnetic Cursor (GPU translate3d, Snappy, Auto-Sleep) */
function initCustomCursor() {
  const cursor = document.getElementById("custom-cursor");
  const label = document.getElementById("cursor-label");
  if (!cursor) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let visible = false;
  let rafId = null;

  const loop = () => {
    cx += (tx - cx) * 0.45;
    cy += (ty - cy) * 0.45;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;

    if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
      rafId = requestAnimationFrame(loop);
    } else {
      cx = tx;
      cy = ty;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      rafId = null;
    }
  };

  const wake = () => {
    if (!rafId) rafId = requestAnimationFrame(loop);
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        cx = tx;
        cy = ty;
        cursor.classList.add("is-visible");
      }

      const labeledEl = e.target.closest("[data-cursor]");
      const interactiveEl = e.target.closest("a, button");

      if (labeledEl) {
        if (label) label.textContent = labeledEl.getAttribute("data-cursor") || "";
        cursor.classList.add("has-label");
        cursor.classList.remove("is-hovering");
      } else if (interactiveEl) {
        if (label) label.textContent = "";
        cursor.classList.remove("has-label");
        cursor.classList.add("is-hovering");
      } else {
        if (label) label.textContent = "";
        cursor.classList.remove("has-label", "is-hovering");
      }

      wake();
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    visible = false;
    cursor.classList.remove("is-visible");
  });
}

/* Tactile Tool Chips */
function initToolChips() {
  const chips = document.querySelectorAll(".tool-chip");
  chips.forEach((chip) => {
    chip.addEventListener("pointermove", (e) => {
      if (document.body.classList.contains("simple-mode")) return;
      const rect = chip.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.25;
      chip.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    chip.addEventListener("pointerleave", () => {
      chip.style.transform = "";
    });

    chip.addEventListener("click", () => {
      chip.classList.remove("is-popped");
      void chip.offsetWidth;
      chip.classList.add("is-popped");
    });
  });
}

/* Live Philippines Clock */
function initPhClock() {
  const el = document.getElementById("ph-time");
  if (!el) return;

  const update = () => {
    try {
      const now = new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
      el.textContent = `PH ${now}`;
    } catch {
      el.textContent = "";
    }
  };

  update();
  setInterval(update, 30000);
}

/* Copy Email Toast */
function initCopyEmail() {
  const buttons = document.querySelectorAll("[data-copy-email]");
  const toast = document.getElementById("toast");
  if (!buttons.length) return;

  let timer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-copy-email");
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast(`Copied ${email}`);
      }
    });
  });
}

/* Footer Year */
function initFooterYear() {
  const el = document.getElementById("current-year");
  if (el) el.textContent = String(new Date().getFullYear());
}
