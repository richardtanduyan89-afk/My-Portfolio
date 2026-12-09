/**
 * Richard Tanduyan — Interactive Portfolio (Vanilla JS)
 */

document.addEventListener("DOMContentLoaded", () => {
  initEntranceLoader();
  initSimpleMode();
  initMobileMenu();
  initHeroScramble();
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

  const monogramEl = loader.querySelector(".monogram");
  const signatureEl = loader.querySelector(".signature");
  const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

  const scrambleText = (target, progress) => {
    const revealed = Math.floor(progress * target.length);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      if (i < revealed || target[i] === " " || target[i] === "♥") {
        out += target[i];
      } else {
        out += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      }
    }
    return out;
  };

  let holdTimer = null;
  let counterRaf = null;

  const runCounter = () => {
    if (holdTimer) clearTimeout(holdTimer);
    if (counterRaf) cancelAnimationFrame(counterRaf);

    document.body.classList.add("is-locked");
    loader.classList.remove("is-leaving", "is-hidden");
    if (actionsWrap) actionsWrap.classList.remove("is-ready");

    const monoTarget = "HI";
    const sigTarget = "Hi Baby ♥";

    // Always show the original "RT." & "Richard Tanduyan" clearly first
    if (monogramEl) monogramEl.textContent = "RT";
    if (signatureEl) signatureEl.textContent = "Richard Tanduyan";
    if (percentEl) percentEl.textContent = "00%";

    // Re-trigger entrance fadeLift cleanly on replay
    loader.querySelectorAll(".monogram-wrap, .signature").forEach((el) => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    });

    if (prefersReduced) {
      if (percentEl) percentEl.textContent = "100%";
      if (monogramEl) monogramEl.textContent = monoTarget;
      if (signatureEl) signatureEl.textContent = sigTarget;
      if (actionsWrap) actionsWrap.classList.add("is-ready");
      return;
    }

    // Let "RT." + "Richard Tanduyan" finish fading in (~0.9s) and STAY visible (~0.7s)
    holdTimer = setTimeout(() => {
      const duration = 1000;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        if (percentEl) {
          percentEl.textContent = `${String(Math.round(eased * 100)).padStart(2, "0")}%`;
        }

        if (monogramEl) {
          monogramEl.textContent = progress < 1 ? scrambleText(monoTarget, progress) : monoTarget;
        }
        if (signatureEl) {
          signatureEl.textContent = progress < 1 ? scrambleText(sigTarget, progress) : sigTarget;
        }

        if (progress < 1) {
          counterRaf = requestAnimationFrame(tick);
        } else {
          counterRaf = null;
          if (actionsWrap) actionsWrap.classList.add("is-ready");
        }
      };

      counterRaf = requestAnimationFrame(tick);
    }, 1550);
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

/* Hover Text Scramble Helper (Zero Layout Shift) */
function attachHoverScramble(container, selector) {
  if (!container) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targetsEl = Array.from(container.querySelectorAll(selector));
  if (!targetsEl.length) return;

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let rafId = null;

  const scrambleTo = (attr) => {
    if (document.body.classList.contains("simple-mode")) return;
    if (rafId) cancelAnimationFrame(rafId);

    const targets = targetsEl.map((el) => el.getAttribute(attr) || "");
    const duration = 420;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);

      targetsEl.forEach((el, idx) => {
        const target = targets[idx];
        const revealed = Math.floor(progress * target.length);
        let output = "";

        for (let i = 0; i < target.length; i++) {
          if (i < revealed || target[i] === " ") {
            output += target[i];
          } else {
            output += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        el.textContent = output;
      });

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        targetsEl.forEach((el, idx) => {
          el.textContent = targets[idx];
        });
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
  };

  container.addEventListener("pointerenter", () => scrambleTo("data-to"));
  container.addEventListener("pointerleave", () => scrambleTo("data-from"));
}

/* Hero Headline Hover Scramble */
function initHeroScramble() {
  attachHoverScramble(document.getElementById("hero-scramble"), ".scramble-line");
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

/* 4. Interactive Verlet Rope Lanyard + 3D Flippable ID Badge */
function initPhysicsIdBadge() {
  const stage = document.getElementById("badge-stage");
  const badge = document.getElementById("id-badge");
  const strap = document.getElementById("lanyard-strap");
  const strapShadow = document.getElementById("lanyard-strap-shadow");
  const stitch = document.getElementById("lanyard-stitch");
  if (!stage || !badge || !strap) return;

  // Multi-node Verlet rope from anchor (190, 0) to clasp (190, 156)
  const anchorX = 190;
  const anchorY = 0;
  const restLen = 156;
  const segments = 7;
  const segLen = restLen / segments;

  const nodes = Array.from({ length: segments + 1 }, (_, i) => ({
    x: anchorX,
    y: anchorY + i * segLen,
    ox: anchorX,
    oy: anchorY + i * segLen,
  }));

  let angle = 0;
  let vAngle = 0;
  let dragging = false;
  let moved = false;
  let downX = 0;
  let downY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let rafId = null;

  const buildSmoothPath = (pts) => {
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    return d;
  };

  const render = () => {
    const endNode = nodes[segments];
    let totalMotion = 0;

    // 1. Verlet integration (gravity + damping)
    for (let i = 1; i <= segments; i++) {
      if (dragging && i === segments) continue;
      const p = nodes[i];
      const vx = (p.x - p.ox) * 0.965;
      const vy = (p.y - p.oy) * 0.965;
      p.ox = p.x;
      p.oy = p.y;
      // Extra mass at the end node (the ID card)
      const gravity = i === segments ? 1.45 : 0.65;
      p.x += vx;
      p.y += vy + gravity;
      totalMotion += Math.abs(vx) + Math.abs(vy);
    }

    // 2. Constraint relaxation (keeps rope taut & realistic)
    for (let iter = 0; iter < 6; iter++) {
      nodes[0].x = anchorX;
      nodes[0].y = anchorY;

      for (let i = 0; i < segments; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const diff = (dist - segLen) / dist;

        if (i === 0) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else if (dragging && i + 1 === segments) {
          a.x += dx * diff;
          a.y += dy * diff;
        } else {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        }
      }
    }

    // 3. Card swing angle coupled to the final rope segment + horizontal velocity
    const prevNode = nodes[segments - 1];
    const ropeAngle = Math.atan2(endNode.x - prevNode.x, Math.max(12, endNode.y - prevNode.y)) * (180 / Math.PI);
    const endVx = endNode.x - endNode.ox;
    const targetAngle = Math.max(-36, Math.min(36, -ropeAngle * 0.85 - endVx * 0.55));
    vAngle = (vAngle + (targetAngle - angle) * 0.16) * 0.84;
    angle += vAngle;

    const dxCard = endNode.x - anchorX;
    const dyCard = endNode.y - restLen;
    badge.style.transform = `translate3d(calc(-50% + ${dxCard.toFixed(1)}px), ${dyCard.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg)`;

    const pathD = buildSmoothPath(nodes);
    strap.setAttribute("d", pathD);
    if (strapShadow) strapShadow.setAttribute("d", pathD);
    if (stitch) stitch.setAttribute("d", pathD);

    const settled =
      !dragging &&
      totalMotion < 0.12 &&
      Math.abs(dxCard) < 0.35 &&
      Math.abs(dyCard) < 0.35 &&
      Math.abs(angle) < 0.2 &&
      Math.abs(vAngle) < 0.08;

    if (settled) {
      rafId = null;
    } else {
      rafId = requestAnimationFrame(render);
    }
  };

  const wake = () => {
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  const toggleFlip = () => {
    const flipped = badge.classList.toggle("is-flipped");
    badge.setAttribute("aria-pressed", String(flipped));
    // Give a tiny tactile nudge when flipping
    nodes[segments].ox -= flipped ? 4 : -4;
    wake();
  };

  badge.addEventListener("pointerdown", (e) => {
    // Allow clicking the Copy Email button on the back face without flipping/dragging
    if (e.target.closest("[data-copy-email]")) return;

    dragging = true;
    moved = false;
    badge.setPointerCapture(e.pointerId);
    downX = e.clientX;
    downY = e.clientY;
    const rect = stage.getBoundingClientRect();
    const stageLeft = rect.left + (rect.width - 380) / 2;
    dragOffsetX = nodes[segments].x - (e.clientX - stageLeft);
    dragOffsetY = nodes[segments].y - (e.clientY - rect.top);
    wake();
  });

  badge.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
      moved = true;
    }

    const rect = stage.getBoundingClientRect();
    const stageLeft = rect.left + (rect.width - 380) / 2;
    const targetX = e.clientX - stageLeft + dragOffsetX;
    const targetY = e.clientY - rect.top + dragOffsetY;

    // Softly tether max pull distance around anchor
    const dx = targetX - anchorX;
    const dy = targetY - anchorY;
    const dist = Math.hypot(dx, dy) || 1;
    const maxDist = restLen * 1.38;
    const clampedX = dist > maxDist ? anchorX + (dx / dist) * maxDist : targetX;
    const clampedY = Math.max(40, dist > maxDist ? anchorY + (dy / dist) * maxDist : targetY);

    const endNode = nodes[segments];
    endNode.ox = endNode.x + (endNode.x - clampedX) * 0.25;
    endNode.oy = endNode.y + (endNode.y - clampedY) * 0.25;
    endNode.x = clampedX;
    endNode.y = clampedY;
    wake();
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    if (!moved && !e.target.closest("[data-copy-email]")) {
      toggleFlip();
    }
    wake();
  };

  badge.addEventListener("pointerup", endDrag);
  badge.addEventListener("pointercancel", () => {
    dragging = false;
    wake();
  });

  // Keyboard flip support
  badge.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlip();
    }
  });

  // Gentle initial swing when scrolled into view
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            nodes[segments].ox -= 14;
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
