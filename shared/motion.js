/* Akademi Taufiqul Mubtadiin — Complete Vance Academy Motion Engine
   - On-Mount Hero & Navbar Choreography (including 3D rotateX 14deg tilt)
   - Scroll-In-View Reveals (word blur-rise, character write reveal, 3D rotateY -8deg,
     slide-x stagger, scale-up stagger, subtle lift)
   - Offscreen-Paused Ambient Loops (pulse, async float, 60s orbit, soft live blink)
   - Scroll Progress Hairline, Subtle Parallax & Measured Accordion FAQ */

const prefersReduced = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const HERO_WORD_DELAYS = [120, 170, 218, 262, 304, 344, 382, 418, 452, 484, 514, 542];
const SCROLL_WORD_DELAYS = [0, 48, 92, 134, 172, 208, 240, 270, 298, 322];
const STAGGER_SCALE_DELAYS = [0, 80, 160, 220, 275, 320];
const STAGGER_SLIDE_DELAYS = [60, 145, 225, 300, 365, 425];
const STAGGER_LIFT_DELAYS = [0, 75, 145, 210, 265, 315];

/* Split heading text into masked word spans (preserving <em> italic gold spans) */
function splitWords(heading, delayTable) {
  if (heading.dataset.wordsSplit === 'true') return;
  heading.dataset.wordsSplit = 'true';
  let idx = 0;

  const walk = node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      const parts = node.textContent.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const mask = document.createElement('span');
          mask.className = 'v-word-mask';
          const word = document.createElement('span');
          word.className = 'v-word';
          const d = delayTable[Math.min(idx, delayTable.length - 1)];
          word.style.setProperty('--w-delay', `${d}ms`);
          word.textContent = part;
          mask.appendChild(word);
          frag.appendChild(mask);
          idx++;
        }
      }
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(walk);
    }
  };

  [...heading.childNodes].forEach(walk);
}

/* Split signature/accent line into per-character write spans (blur 6px + x -6px) */
function splitChars(el) {
  if (el.dataset.charsSplit === 'true') return;
  el.dataset.charsSplit = 'true';
  const text = el.textContent || '';
  const frag = document.createDocumentFragment();
  let idx = 0;
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = ch === ' ' ? 'v-char v-char--space' : 'v-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.setProperty('--c-delay', `${Math.min(idx * 34, 880)}ms`);
    frag.appendChild(span);
    idx++;
  }
  el.textContent = '';
  el.appendChild(frag);
}

/* 1. First-Load Hero & Navbar Choreography (fires cleanly on initial paint) */
export function initHeroEntrance() {
  const nav = document.querySelector('.f-nav[data-nav-enter]');
  const heroWords = [...document.querySelectorAll('[data-word-reveal]')];
  const heroItems = [...document.querySelectorAll('[data-hero-enter]')];

  heroWords.forEach(h => splitWords(h, HERO_WORD_DELAYS));

  if (prefersReduced()) {
    if (nav) nav.dataset.visible = 'true';
    heroWords.forEach(h => h.classList.add('is-word-visible'));
    heroItems.forEach(el => { el.dataset.visible = 'true'; });
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (nav) nav.dataset.visible = 'true';
      heroWords.forEach(h => h.classList.add('is-word-visible'));
      heroItems.forEach(el => { el.dataset.visible = 'true'; });
    });
  });
}

/* 2. Once-Only Scroll Reveals (Word, Char, 3D Swing, Slide-X, Scale-Up, Lift) */
export function initScrollReveals() {
  // Expand [data-stagger] containers onto direct children with Vance mode + shrinking delays
  document.querySelectorAll('[data-stagger]').forEach(group => {
    const mode = group.dataset.stagger || 'scale-up';
    const revealType = mode === 'slide-x' ? 'slide-x' : (mode === 'lift' ? 'lift' : 'scale');
    const delays = mode === 'slide-x'
      ? STAGGER_SLIDE_DELAYS
      : (mode === 'lift' ? STAGGER_LIFT_DELAYS : STAGGER_SCALE_DELAYS);

    [...group.children].forEach((child, i) => {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', revealType);
      const d = delays[Math.min(i, delays.length - 1)];
      child.style.setProperty('--r-delay', `${d}ms`);
    });
  });

  const scrollWords = [...document.querySelectorAll('[data-word-reveal-scroll]')];
  scrollWords.forEach(h => splitWords(h, SCROLL_WORD_DELAYS));

  const charTargets = [...document.querySelectorAll('[data-char-reveal]')];
  charTargets.forEach(splitChars);

  const revealTargets = [...document.querySelectorAll('[data-reveal]')];

  if (prefersReduced() || !('IntersectionObserver' in window)) {
    scrollWords.forEach(h => h.classList.add('is-word-visible'));
    charTargets.forEach(el => el.classList.add('is-char-visible'));
    revealTargets.forEach(el => { el.dataset.visible = 'true'; });
    return;
  }

  // Standard 20% viewport threshold (Vance __framer__threshold: 0.2)
  const ioMain = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.visible = 'true';
      ioMain.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -48px 0px', threshold: 0.14 });
  revealTargets.forEach(el => ioMain.observe(el));

  // Headings at ~35% threshold (Vance threshold: 0.4)
  const ioWords = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-word-visible');
      ioWords.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.3 });
  scrollWords.forEach(h => ioWords.observe(h));

  // Character-by-character write reveal at ~50% threshold (Vance threshold: 0.6)
  const ioChars = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-char-visible');
      ioChars.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -24px 0px', threshold: 0.45 });
  charTargets.forEach(el => ioChars.observe(el));
}

/* 3. Offscreen-Paused Ambient Loops (Vance __framer__loopPauseOffscreen: true) */
export function initAmbientLoops() {
  const loops = [...document.querySelectorAll('[data-loop]')];
  if (!loops.length || prefersReduced()) return;

  if (!('IntersectionObserver' in window)) {
    loops.forEach(el => el.classList.add('is-loop-active'));
    return;
  }

  const ioLoop = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-loop-active', entry.isIntersecting);
    }
  }, { rootMargin: '80px 0px 80px 0px', threshold: 0.01 });

  loops.forEach(el => ioLoop.observe(el));
}

/* 4. Scroll Progress Gold Hairline + Subtle Parallax Stage */
export function initScrollEffects() {
  const bar = document.querySelector('.scroll-progress');
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  if (!bar && !parallaxEls.length) return;

  let rafId = null;
  const update = () => {
    rafId = null;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, window.scrollY / max));
    if (bar) bar.style.transform = `scaleX(${pct.toFixed(4)})`;

    if (!prefersReduced() && parallaxEls.length && window.innerWidth > 810) {
      for (const el of parallaxEls) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const speed = Number(el.dataset.parallax || 12);
        const progress = (rect.top - vh * 0.45) / vh;
        const shift = Math.max(-speed, Math.min(speed, progress * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    } else if (parallaxEls.length) {
      parallaxEls.forEach(el => { el.style.transform = ''; });
    }
  };

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* 5. Measured Accordion FAQ (Idempotent — safe against multiple init calls) */
export function initFaqAccordions() {
  const items = [...document.querySelectorAll('.v-faq-item')];
  if (!items.length) return;

  const setOpen = (item, open) => {
    const btn = item.querySelector('.v-faq-btn');
    const body = item.querySelector('.v-faq-body');
    const inner = item.querySelector('.v-faq-body__inner');
    item.classList.toggle('is-open', open);
    btn?.setAttribute('aria-expanded', String(open));
    if (body && inner) {
      const h = Math.max(inner.scrollHeight, inner.offsetHeight);
      body.style.height = open ? `${h}px` : '0px';
    }
  };

  items.forEach((item, idx) => {
    if (item.dataset.faqBound === 'true') {
      if (item.classList.contains('is-open')) setOpen(item, true);
      return;
    }
    item.dataset.faqBound = 'true';
    const btn = item.querySelector('.v-faq-btn');
    setOpen(item, idx === 0);
    btn?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach(other => { if (other !== item) setOpen(other, false); });
      setOpen(item, willOpen);
    });
  });

  if (!window.__atmFaqResizeBound) {
    window.__atmFaqResizeBound = true;
    const recalc = () => {
      document.querySelectorAll('.v-faq-item.is-open').forEach(item => setOpen(item, true));
    };
    window.addEventListener('resize', recalc, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(recalc);
    }
  }
}

export function initMotion() {
  initHeroEntrance();
  initScrollReveals();
  initAmbientLoops();
  initScrollEffects();
  initFaqAccordions();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMotion, { once: true });
} else {
  initMotion();
}
