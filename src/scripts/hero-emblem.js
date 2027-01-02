/**
 * AADHARSHILA Hero Interactive Emblem
 * - Oversized, muted-enamel, depth-lit logo over fixed horological scope dial rings
 * - Rotates continuously (no hover required, desktop / tablet / mobile)
 * - Five outer orbital dots remain locked to their same-color leaves at all times
 * - Clicking a leaf (or its matching outer dot) plays a tactile mechanical dial click
 *   and draws a leader line FROM THAT OUTER DOT around the scope track to the card
 */

const MESSAGES = [
  {
    number: '01',
    shortLabel: 'Self-Awareness',
    title: 'Self-Awareness & Growth Mindset',
    message:
      'Personal growth begins inward — auditing our habits, welcoming honest reflection, and building a steadfast foundation.'
  },
  {
    number: '02',
    shortLabel: 'Confidence',
    title: 'Confidence & Articulate Speech',
    message:
      'True confidence is clarity under pressure — speaking with conviction, composure, and precision in every room.'
  },
  {
    number: '03',
    shortLabel: 'Empathy',
    title: 'Empathy & Emotional Intelligence',
    message:
      'Real strength listens deeply — perceiving unspoken perspectives, honoring human dignity, and building trust.'
  },
  {
    number: '04',
    shortLabel: 'Leadership',
    title: 'Courage, Compassion & Leadership',
    message:
      'Leadership is measured by service, not status — moral courage to act and compassion to lift everyone beside you.'
  },
  {
    number: '05',
    shortLabel: 'Integrity',
    title: 'Integrity & Ethical Values',
    message:
      'Character is who you are when no one is applauding — keeping principle, word, and conduct in steadfast alignment.'
  }
];

const LAYOUTS = {
  wide: {
    vb: { x: -240, y: -26, w: 880, h: 660 },
    docks: { top: { x: -175, y: 636 }, bottom: { x: -175, y: 636 } },
    align: 'bottom'
  },
  narrow: {
    vb: { x: -36, y: -26, w: 672, h: 716 },
    docks: { top: { x: 300, y: 648 }, bottom: { x: 300, y: 648 } },
    align: 'bottom'
  }
};

const CENTER = 300;
const R_DOT = 283; // exact orbital scope track radius
const BASE_SPEED = 6; // degrees / second (one slow revolution per minute)
const HOVER_FACTOR = 0.3; // ease off when aiming at a leaf or dot so it is easy to click
const NARROW_QUERY = '(max-width: 1199px), (max-height: 540px)';

// ---------------------------------------------------------------------------
// Tactile Mechanical Watch-Bezel / Optical-Dial Click Synthesizer (Web Audio)
// ---------------------------------------------------------------------------
let audioCtx = null;
let noiseBuffer = null;

function getAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer && audioCtx) {
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.02));
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      channel[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

function playDialClick(isDeselect = false) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Short crisp mechanical snap (bandpass-filtered white noise burst, ~12ms)
    if (noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isDeselect ? 2200 : 2800, now);
      filter.Q.setValueAtTime(2.4, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(isDeselect ? 0.16 : 0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.015);
    }

    // 2. Short damped resonant body impulse (tactile click body)
    const osc = ctx.createOscillator();
    osc.type = isDeselect ? 'sine' : 'triangle';
    const startFreq = isDeselect ? 480 : 720;
    const endFreq = isDeselect ? 155 : 210;
    const dur = isDeselect ? 0.032 : 0.038;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(isDeselect ? 0.12 : 0.18, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.005);
  } catch {
    // Gracefully ignore in restricted/headless environments
  }
}

export function initHeroEmblem() {
  const stage = document.getElementById('hero-emblem-stage');
  const rotor = document.getElementById('hero-emblem-svg');
  if (!stage || !rotor) return;

  const backdrop = document.getElementById('emblem-backdrop');
  const calloutLayer = document.getElementById('emblem-callout-layer');
  const halo = document.getElementById('hero-callout-halo');
  const line = document.getElementById('hero-callout-line');
  const originHalo = document.getElementById('hero-callout-origin-halo');
  const origin = document.getElementById('hero-callout-origin');
  const dotHalo = document.getElementById('hero-callout-dot-halo');
  const dot = document.getElementById('hero-callout-dot');
  const text = document.getElementById('hero-callout-text');
  const eyebrowEl = document.getElementById('hero-callout-eyebrow');
  const titleEl = document.getElementById('hero-callout-title');
  const descEl = document.getElementById('hero-callout-desc');

  const fins = Array.from(rotor.querySelectorAll('.hero-emblem-fin')).map((el) => {
    const idx = Number(el.dataset.fin);
    const dotEl = rotor.querySelector(`.hero-emblem-dot[data-fin="${idx}"]`);
    return {
      el,
      dotEl,
      index: idx,
      color: el.dataset.color,
      dx0: Number(el.dataset.dotX) - CENTER,
      dy0: Number(el.dataset.dotY) - CENTER
    };
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const baseSpeed = reducedMotion ? BASE_SPEED * 0.5 : BASE_SPEED;

  let angle = 0;
  let speed = baseSpeed;
  let targetSpeed = baseSpeed;
  let rafId = null;
  let lastTs = null;
  let inView = true;

  let layoutName = 'wide';
  let activeIndex = null;
  let activeDock = null; // { x, y }
  let activeArcBranch = null; // 'top' | 'bottom' | 'left' | 'right' for smooth hysteresis

  // -------------------------------------------------------------------------
  // Layout (wide = leader line to right gutter card, narrow = below emblem)
  // -------------------------------------------------------------------------
  function applyLayout() {
    layoutName = window.matchMedia(NARROW_QUERY).matches ? 'narrow' : 'wide';
    const L = LAYOUTS[layoutName];
    stage.dataset.layout = layoutName;
    const vb = `${L.vb.x} ${L.vb.y} ${L.vb.w} ${L.vb.h}`;
    if (backdrop) backdrop.setAttribute('viewBox', vb);
    if (calloutLayer) calloutLayer.setAttribute('viewBox', vb);
    if (activeIndex !== null) {
      activeDock = pickDock(fins[activeIndex]);
      positionText();
      updateLine();
    }
  }

  function dotPoint(fin) {
    const rad = (angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x: CENTER + fin.dx0 * cos - fin.dy0 * sin,
      y: CENTER + fin.dx0 * sin + fin.dy0 * cos
    };
  }

  function pickDock(fin) {
    const L = LAYOUTS[layoutName];
    if (layoutName === 'narrow') return L.docks.bottom;
    return dotPoint(fin).y < CENTER ? L.docks.top : L.docks.bottom;
  }

  function normalizeRad(a) {
    let r = a % (Math.PI * 2);
    if (r > Math.PI) r -= Math.PI * 2;
    if (r < -Math.PI) r += Math.PI * 2;
    return r;
  }

  // -------------------------------------------------------------------------
  // Leader Line: starts directly FROM the matching OUTER DOT on r=283,
  // hugs the fixed scope track around the logo when needed, then smoothly
  // curves straight into the terminal dot attached to the callout card.
  // -------------------------------------------------------------------------
  function buildLeaderPath(S, D) {
    const theta = Math.atan2(S.y - CENTER, S.x - CENTER); // [-pi, pi]
    const rx = Math.cos(theta);
    const ry = Math.sin(theta);

    if (layoutName === 'wide') {
      // Lower-left dot: direct smooth outward Bezier curving down straight into the top-edge dot
      if (S.x <= CENTER + 2 && S.y >= CENTER + 10) {
        activeArcBranch = 'bottom';
        const dist = Math.hypot(D.x - S.x, D.y - S.y);
        const out = Math.min(44, Math.max(18, dist * 0.22));
        const c1 = { x: S.x + Math.min(out * rx, -out * 0.35), y: S.y + Math.max(out * ry, out * 0.25) };
        const c2 = { x: D.x, y: D.y - Math.min(68, Math.max(28, dist * 0.42)) };
        return `M${S.x.toFixed(1)},${S.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${D.x.toFixed(1)},${D.y.toFixed(1)}`;
      }

      // All other dots: trace cleanly along the fixed r=283 scope track around the outer perimeter
      // to exit angle +148° (lower-left) or +128° (bottom-left), never crossing inside the logo!
      let branch = activeArcBranch;
      if (branch !== 'left' && branch !== 'bottom') {
        // Choose shorter arc around the r=283 track
        branch = S.x < CENTER || S.y < CENTER - 120 ? 'left' : 'bottom';
      } else if (branch === 'left' && S.x > CENTER + 40 && S.y > CENTER - 20) {
        branch = 'bottom';
      } else if (branch === 'bottom' && S.x < CENTER - 40 && S.y < CENTER + 20) {
        branch = 'left';
      }
      activeArcBranch = branch;

      const exitDeg = 148;
      const exitRad = (exitDeg * Math.PI) / 180;
      const E = {
        x: CENTER + R_DOT * Math.cos(exitRad),
        y: CENTER + R_DOT * Math.sin(exitRad)
      };

      const sweep = branch === 'left' ? 0 : 1; // 0 = CCW down left side, 1 = CW under bottom
      let delta = branch === 'left' ? normalizeRad(theta - exitRad) : normalizeRad(exitRad - theta);
      if (delta < 0) delta += Math.PI * 2;
      const largeArc = delta > Math.PI ? 1 : 0;

      const tx = branch === 'left' ? Math.sin(exitRad) : -Math.sin(exitRad);
      const ty = branch === 'left' ? -Math.cos(exitRad) : Math.cos(exitRad);
      const distED = Math.hypot(D.x - E.x, D.y - E.y);
      const lead = Math.min(48, Math.max(20, distED * 0.36));
      const c1 = { x: E.x + tx * lead, y: E.y + ty * lead };
      const c2 = { x: D.x, y: D.y - Math.min(72, Math.max(28, distED * 0.44)) };

      return (
        `M${S.x.toFixed(1)},${S.y.toFixed(1)} ` +
        `A${R_DOT},${R_DOT} 0 ${largeArc},${sweep} ${E.x.toFixed(1)},${E.y.toFixed(1)} ` +
        `C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${D.x.toFixed(1)},${D.y.toFixed(1)}`
      );
    }

    // Narrow layout (tablet & mobile): dock sits at bottom center (300, 648)
    if (S.y >= CENTER - 2) {
      activeArcBranch = S.x < CENTER ? 'left' : 'right';
      const dist = Math.hypot(D.x - S.x, D.y - S.y);
      const out = Math.min(34, Math.max(16, dist * 0.2));
      const c1 = { x: S.x + out * rx * 0.5, y: S.y + Math.max(out * ry, out * 0.45) };
      const c2 = { x: D.x, y: D.y - Math.min(64, Math.max(24, dist * 0.45)) };
      return `M${S.x.toFixed(1)},${S.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${D.x.toFixed(1)},${D.y.toFixed(1)}`;
    }

    // Upper-half dot on narrow layout: hug r=283 around the nearer left/right side
    let branch = activeArcBranch;
    if (branch !== 'left' && branch !== 'right') {
      branch = S.x < CENTER ? 'left' : 'right';
    } else if (branch === 'left' && S.x > CENTER + 18) {
      branch = 'right';
    } else if (branch === 'right' && S.x < CENTER - 18) {
      branch = 'left';
    }
    activeArcBranch = branch;

    const exitDeg = branch === 'left' ? 132 : 48;
    const exitRad = (exitDeg * Math.PI) / 180;
    const E = {
      x: CENTER + R_DOT * Math.cos(exitRad),
      y: CENTER + R_DOT * Math.sin(exitRad)
    };

    const sweep = branch === 'left' ? 0 : 1; // left goes CCW down, right goes CW down
    let delta = branch === 'right' ? normalizeRad(exitRad - theta) : normalizeRad(theta - exitRad);
    if (delta < 0) delta += Math.PI * 2;
    const largeArc = delta > Math.PI ? 1 : 0;

    const tx = branch === 'right' ? -Math.sin(exitRad) : Math.sin(exitRad);
    const ty = branch === 'right' ? Math.cos(exitRad) : -Math.cos(exitRad);
    const distED = Math.hypot(D.x - E.x, D.y - E.y);
    const lead = Math.min(48, Math.max(20, distED * 0.36));
    const c1 = { x: E.x + tx * lead, y: E.y + ty * lead };
    const c2 = { x: D.x, y: D.y - Math.min(62, Math.max(26, distED * 0.45)) };

    return (
      `M${S.x.toFixed(1)},${S.y.toFixed(1)} ` +
      `A${R_DOT},${R_DOT} 0 ${largeArc},${sweep} ${E.x.toFixed(1)},${E.y.toFixed(1)} ` +
      `C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${D.x.toFixed(1)},${D.y.toFixed(1)}`
    );
  }

  function updateLine() {
    if (activeIndex === null || !activeDock) return;
    const fin = fins[activeIndex];
    const S = dotPoint(fin);
    const D = activeDock;

    const d = buildLeaderPath(S, D);
    halo.setAttribute('d', d);
    line.setAttribute('d', d);

    [origin, originHalo].forEach((n) => {
      n.setAttribute('cx', S.x.toFixed(1));
      n.setAttribute('cy', S.y.toFixed(1));
    });
    [dot, dotHalo].forEach((n) => {
      n.setAttribute('cx', D.x);
      n.setAttribute('cy', D.y);
    });
  }

  function positionText() {
    if (!activeDock) return;
    const L = LAYOUTS[layoutName];
    text.dataset.align = L.align;
    text.style.left = `${(((activeDock.x - L.vb.x) / L.vb.w) * 100).toFixed(3)}%`;
    text.style.top = `${(((activeDock.y - L.vb.y) / L.vb.h) * 100).toFixed(3)}%`;
  }

  // -------------------------------------------------------------------------
  // Continuous rotation (never needs hover; paused only while off-screen)
  // -------------------------------------------------------------------------
  function frame(ts) {
    if (!inView) {
      rafId = null;
      return;
    }
    if (lastTs === null) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    speed += (targetSpeed - speed) * Math.min(1, dt * 3.2);
    angle = (angle + speed * dt) % 360;
    rotor.style.transform = `rotate(${angle.toFixed(3)}deg)`;

    if (activeIndex !== null) updateLine();
    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (rafId === null) {
      lastTs = null;
      rafId = requestAnimationFrame(frame);
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) startLoop();
      },
      { rootMargin: '120px' }
    ).observe(stage);
  }

  // -------------------------------------------------------------------------
  // Selection (shared by leaf and its matching outer dot)
  // -------------------------------------------------------------------------
  function setPairedHover(fin, hovered) {
    fin.el.classList.toggle('is-paired-hover', hovered);
    if (fin.dotEl) fin.dotEl.classList.toggle('is-paired-hover', hovered);
    targetSpeed = hovered ? baseSpeed * HOVER_FACTOR : baseSpeed;
  }

  function clearSelection(playSound = false) {
    if (activeIndex === null) return;
    if (playSound) playDialClick(true);

    activeIndex = null;
    activeDock = null;
    activeArcBranch = null;
    rotor.classList.remove('has-selection');
    stage.classList.remove('has-active-callout');
    fins.forEach((f) => {
      f.el.classList.remove('is-active');
      f.el.setAttribute('aria-pressed', 'false');
      if (f.dotEl) {
        f.dotEl.classList.remove('is-active');
        f.dotEl.setAttribute('aria-pressed', 'false');
      }
    });
    calloutLayer.classList.remove('is-visible');
    text.hidden = true;
    text.classList.remove('is-entering');
  }

  function scrollCalloutIntoView() {
    if (layoutName !== 'narrow' || activeIndex === null || !activeDock) return;

    const L = LAYOUTS[layoutName];
    const heroSection = stage.closest('.hero-section');
    const header = document.getElementById('site-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const stageRect = stage.getBoundingClientRect();
    const dockTopPx = stageRect.top + (((activeDock.y - L.vb.y) / L.vb.h) * stageRect.height);
    const cardTopDoc = window.scrollY + dockTopPx + 10;
    const cardBottomDoc = cardTopDoc + text.offsetHeight;
    const viewBottomDoc = window.scrollY + window.innerHeight;

    // Only scroll if the card is not already fully visible in the viewport
    if (cardBottomDoc + 16 <= viewBottomDoc) return;

    const heroPadBottom = heroSection ? (parseFloat(getComputedStyle(heroSection).paddingBottom) || 0) : 24;
    const heroBottomDoc = heroSection ? window.scrollY + heroSection.getBoundingClientRect().bottom : cardBottomDoc + 24;
    const targetHeroEndDoc = Math.max(heroBottomDoc, cardBottomDoc + heroPadBottom);
    const maxScrollForCardTop = Math.max(0, cardTopDoc - headerHeight - 12);
    const targetScrollY = Math.min(Math.max(0, targetHeroEndDoc - window.innerHeight), maxScrollForCardTop);

    if (targetScrollY <= window.scrollY + 1) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.round(targetScrollY),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  function select(index) {
    if (activeIndex === index) {
      clearSelection(true);
      return;
    }
    const fin = fins[index];
    const msg = MESSAGES[index];
    if (!fin || !msg) return;

    playDialClick(false);

    activeIndex = index;
    activeArcBranch = null;
    activeDock = pickDock(fin);

    rotor.classList.add('has-selection');
    stage.classList.add('has-active-callout');
    stage.style.setProperty('--callout-color', fin.color);
    fins.forEach((f) => {
      const on = f.index === index;
      f.el.classList.toggle('is-active', on);
      f.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (f.dotEl) {
        f.dotEl.classList.toggle('is-active', on);
        f.dotEl.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    });

    eyebrowEl.textContent = `Pillar ${msg.number} · ${msg.shortLabel}`;
    titleEl.textContent = msg.title;
    descEl.textContent = msg.message;

    positionText();
    updateLine();

    calloutLayer.classList.add('is-visible');
    [halo, line].forEach((p) => {
      p.classList.remove('is-drawing');
      void p.getBoundingClientRect();
      p.classList.add('is-drawing');
    });

    text.hidden = false;
    text.classList.remove('is-entering');
    void text.offsetWidth;
    text.classList.add('is-entering');

    scrollCalloutIntoView();
  }

  fins.forEach((fin) => {
    const targets = fin.dotEl ? [fin.el, fin.dotEl] : [fin.el];
    targets.forEach((node) => {
      node.addEventListener('mouseenter', () => setPairedHover(fin, true));
      node.addEventListener('mouseleave', () => setPairedHover(fin, false));
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        select(fin.index);
      });
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(fin.index);
        }
      });
    });
  });

  document.addEventListener('click', (e) => {
    if (
      activeIndex !== null &&
      !(e.target instanceof Element && e.target.closest('.hero-emblem-fin, .hero-emblem-dot'))
    ) {
      clearSelection(true);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') clearSelection(true);
  });

  const mq = window.matchMedia(NARROW_QUERY);
  if (mq.addEventListener) mq.addEventListener('change', applyLayout);
  else if (mq.addListener) mq.addListener(applyLayout);

  applyLayout();
  startLoop();
}
