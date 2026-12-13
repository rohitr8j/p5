import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BottleStage } from './bottleScene.js';
import { BubblesEngine } from './bubblesEngine.js';
import { FLAVORS } from './textures.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Initialize 3D Bottle Stage
const canvas = document.getElementById('bottleCanvas');
const canvasWrap = document.getElementById('bottleCanvasWrap');
const preloader = document.getElementById('preloader');
const loaderFill = document.getElementById('loaderFill');
const loaderStatus = document.getElementById('loaderStatus');

const bottleStage = new BottleStage(canvas);
const bubblesEngine = new BubblesEngine(document.getElementById('bubblesField'), {
  poolSize: window.innerWidth < 768 ? 55 : 110,
});

async function bootstrap() {
  // Wait for Google Fonts so canvas textures render with Teko & Space Mono
  try {
    await document.fonts.ready;
  } catch {
    // ignore
  }

  let simulatedProgress = 15;
  loaderFill.style.width = `${simulatedProgress}%`;
  loaderStatus.textContent = `CHILLING THE GLASS · ${simulatedProgress}%`;

  try {
    await bottleStage.load((pct) => {
      const displayPct = Math.max(simulatedProgress, Math.min(95, pct));
      loaderFill.style.width = `${displayPct}%`;
      loaderStatus.textContent = `CHILLING THE GLASS · ${displayPct}%`;
    });

    // Generate crisp 3D studio bottle snapshots for the 3 featured product cards
    const snapshots = bottleStage.renderFlavorSnapshots(['nimbu', 'kalakhatta', 'kokum']);
    for (const [key, dataUrl] of Object.entries(snapshots)) {
      const img = document.querySelector(`[data-bottle-img="${key}"]`);
      if (img) img.src = dataUrl;
    }
  } catch (err) {
    console.warn('3D bottle load warning:', err);
  }

  loaderFill.style.width = '100%';
  loaderStatus.textContent = 'POP! READY TO FIZZ · 100%';

  setTimeout(() => {
    preloader.classList.add('is-done');
    initScrollChoreography();
  }, 380);
}

// 2. Split Manifesto into words for La Revoltosa word-by-word reveal
function splitManifestoWords() {
  const el = document.getElementById('manifestoCopy');
  if (!el) return [];

  const nodes = Array.from(el.childNodes);
  el.innerHTML = '';
  const wordSpans = [];

  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const tokens = node.textContent.split(/(\s+)/);
      tokens.forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          el.appendChild(document.createTextNode(tok));
        } else {
          const span = document.createElement('span');
          span.className = 's-manifesto__word';
          span.textContent = tok;
          el.appendChild(span);
          wordSpans.push(span);
        }
      });
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
      const em = document.createElement('em');
      em.className = 's-manifesto__word';
      em.textContent = node.textContent;
      el.appendChild(em);
      wordSpans.push(em);
    }
  });

  return wordSpans;
}

// 3. GSAP ScrollTrigger Choreography
function initScrollChoreography() {
  const progressBar = document.getElementById('scrollProgressBar');
  const header = document.getElementById('siteHeader');
  const storytellingTrack = document.getElementById('storytellingTrack');
  const storySection = document.getElementById('story');
  const beats = document.querySelectorAll('.s-story__beat');
  const storyIllustration = document.getElementById('storyIllustration');
  const manifestoWords = splitManifestoWords();

  // Global scroll progress bar & compact header on mid-scroll (mirrors La Revoltosa)
  window.addEventListener(
    'scroll',
    () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      if (progressBar) progressBar.style.height = `${pct}%`;
      if (header) {
        header.classList.toggle('is-compact', window.scrollY > window.innerHeight * 0.45);
      }
    },
    { passive: true }
  );

  // Sync 3D Bottle across Hero -> Manifesto -> Indigo Storytelling
  ScrollTrigger.create({
    trigger: storytellingTrack,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      bottleStage.setScrollProgress(self.progress);
      // Fade 3D canvas cleanly out as Products section takes over
      if (self.progress > 0.96) {
        canvasWrap.classList.add('is-hidden');
      } else {
        canvasWrap.classList.remove('is-hidden');
      }
    },
  });

  // Word-by-word manifesto illumination on scroll
  ScrollTrigger.create({
    trigger: '#manifesto',
    start: 'top 72%',
    end: 'bottom 55%',
    scrub: true,
    onUpdate: (self) => {
      const litCount = Math.floor(self.progress * (manifestoWords.length + 1));
      manifestoWords.forEach((word, idx) => {
        word.classList.toggle('is-lit', idx < litCount);
      });
    },
  });

  // 3 Storytelling Beats + Illustration parallax glide inside Indigo section
  ScrollTrigger.create({
    trigger: storySection,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      const activeIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      beats.forEach((b, i) => b.classList.toggle('is-active', i === activeIdx));

      if (storyIllustration) {
        gsap.set(storyIllustration, {
          y: -p * 110,
          rotation: (p - 0.5) * 14,
        });
      }
    },
  });

  // Dynamic Header Color Inversion (light on red/indigo, red on cream)
  document.querySelectorAll('[data-header-theme]').forEach((section) => {
    const theme = section.dataset.headerTheme;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 90px',
      end: 'bottom 90px',
      onEnter: () => setHeaderTheme(header, theme),
      onEnterBack: () => setHeaderTheme(header, theme),
    });
  });

  // Product Cards subtle entrance
  gsap.from('.c-product-card', {
    y: 60,
    opacity: 0,
    duration: 0.85,
    stagger: 0.14,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.s-products__grid',
      start: 'top 80%',
      once: true,
    },
  });

  // Pinned Zooming Phone + 4 Opening Story Tabs ("MY PEOPLE")
  initPhoneStoriesAnimation();
}

function initPhoneStoriesAnimation() {
  const phoneSection = document.getElementById('people');
  const phoneDevice = document.getElementById('phoneDevice');
  const phoneScreen = document.getElementById('phoneScreen');
  const storySlides = document.querySelectorAll('[data-story-slide]');
  const storyFills = document.querySelectorAll('[data-story-fill]');
  const storyJumpBtns = document.querySelectorAll('[data-story-jump]');
  const storyTimeEl = document.getElementById('phoneStoryTime');

  if (!phoneSection || !phoneDevice) return;

  const storyLocations = ['2h · Mumbai', '4h · Old Delhi', '6h · Anjuna, Goa', 'Just now · Monsoon'];
  let manualOverrideIdx = null;

  function renderStoryTab(activeIdx, activeProgress = 1) {
    storySlides.forEach((s, i) => s.classList.toggle('is-active', i === activeIdx));
    storyJumpBtns.forEach((b, i) => b.classList.toggle('is-active', i === activeIdx));
    storyFills.forEach((fill, i) => {
      if (i < activeIdx) {
        fill.style.width = '100%';
      } else if (i === activeIdx) {
        fill.style.width = `${Math.max(8, Math.min(100, activeProgress * 100))}%`;
      } else {
        fill.style.width = '0%';
      }
    });
    if (storyTimeEl) {
      storyTimeEl.textContent = storyLocations[activeIdx] || 'Now · India';
    }
  }

  ScrollTrigger.create({
    trigger: phoneSection,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      // Phase 1 (0 -> 0.24): Phone zooms up from character's hand to hero tilt
      const zoomK = Math.min(1, p / 0.24);
      const easedZoom = 1 - Math.pow(1 - zoomK, 3);
      const scale = 0.36 + easedZoom * 0.64;
      const tx = -44 + easedZoom * 44;
      const ty = 30 - easedZoom * 30;
      const rot = 8 + easedZoom * 4;

      gsap.set(phoneDevice, {
        x: tx,
        y: ty,
        rotation: rot,
        scale,
      });

      // Wake up phone screen once zoomed halfway
      phoneScreen.classList.toggle('is-awake', zoomK > 0.45);

      // Phase 2 (0.24 -> 1.0): Scrub across the 4 Story Tabs inside the phone
      if (p >= 0.24) {
        manualOverrideIdx = null;
        const tabSpan = (p - 0.24) / 0.76; // 0..1 across 4 tabs
        const total = storySlides.length;
        const raw = tabSpan * total;
        const idx = Math.min(total - 1, Math.floor(raw));
        const within = raw - idx;
        renderStoryTab(idx, idx === total - 1 ? Math.min(1, within + 0.15) : within);
      } else if (manualOverrideIdx === null) {
        renderStoryTab(0, 0.12);
      }
    },
  });

  // Interactive click controls on tab buttons & left/right phone screen tap zones
  storyJumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.storyJump);
      manualOverrideIdx = idx;
      phoneScreen.classList.add('is-awake');
      renderStoryTab(idx, 1);
    });
  });

  document.getElementById('phonePrevBtn')?.addEventListener('click', () => {
    const current = Array.from(storySlides).findIndex((s) => s.classList.contains('is-active'));
    const next = (current - 1 + storySlides.length) % storySlides.length;
    manualOverrideIdx = next;
    phoneScreen.classList.add('is-awake');
    renderStoryTab(next, 1);
  });

  document.getElementById('phoneNextBtn')?.addEventListener('click', () => {
    const current = Array.from(storySlides).findIndex((s) => s.classList.contains('is-active'));
    const next = (current + 1) % storySlides.length;
    manualOverrideIdx = next;
    phoneScreen.classList.add('is-awake');
    renderStoryTab(next, 1);
  });
}

function setHeaderTheme(header, theme) {
  header.classList.remove('is-light', 'is-red', 'is-indigo');
  header.classList.add(`is-${theme}`);
  bubblesEngine.setTheme(theme);
}

// 4. Fullscreen Menu Drawer
const menuToggle = document.getElementById('menuToggle');
const menuClose = document.getElementById('menuClose');
const menuDrawer = document.getElementById('menuDrawer');

function openDrawer() {
  menuDrawer.classList.add('is-open');
  menuDrawer.setAttribute('aria-hidden', 'false');
  menuToggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('is-locked');
}

function closeDrawer() {
  menuDrawer.classList.remove('is-open');
  menuDrawer.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('is-locked');
}

menuToggle?.addEventListener('click', openDrawer);
menuClose?.addEventListener('click', closeDrawer);
document.querySelectorAll('[data-close-drawer]').forEach((link) => {
  link.addEventListener('click', closeDrawer);
});

// 5. Hero 3D Bottle Live Flavor Switcher
const flavorPills = document.querySelectorAll('[data-flavor-switch]');
flavorPills.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.flavorSwitch;
    bottleStage.setFlavor(key);
    flavorPills.forEach((b) => b.classList.toggle('is-active', b === btn));
  });
});

// 6. Flavor Detail Modal & "See All 6 Flavors" Modal
const flavorModal = document.getElementById('flavorModal');
const flavorModalContent = document.getElementById('flavorModalContent');

function openModal(html) {
  flavorModalContent.innerHTML = html;
  flavorModal.classList.add('is-open');
  flavorModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
}

function closeModal() {
  flavorModal.classList.remove('is-open');
  flavorModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
}

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', closeModal);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeDrawer();
  }
});

function renderDots(count) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="m-meter__dot ${i <= count ? 'is-filled' : ''}"></span>`;
  }
  return html;
}

function openFlavorDetail(flavorKey) {
  const f = FLAVORS[flavorKey];
  if (!f) return;

  openModal(`
    <span class="m-detail__kicker">${f.tagline}</span>
    <h3 class="m-detail__title">${f.name}</h3>
    <div class="m-detail__hindi">${f.hindi}</div>
    <p class="m-detail__notes">${f.notes}</p>
    <div class="m-detail__serve"><strong>HOW TO SERVE:</strong> ${f.serve}</div>
    <div class="m-detail__meters">
      <div>
        <div class="m-meter__label">CARBONATION / FIZZ</div>
        <div class="m-meter__dots">${renderDots(f.fizzLevel)}</div>
      </div>
      <div>
        <div class="m-meter__label">MASALA / ZING</div>
        <div class="m-meter__dots">${renderDots(f.spiceLevel)}</div>
      </div>
    </div>
    <button class="c-button c-button--solid-red" id="previewOn3DBtn">
      PREVIEW ${f.name} ON 3D BOTTLE ↑
    </button>
  `);

  document.getElementById('previewOn3DBtn')?.addEventListener('click', () => {
    bottleStage.setFlavor(flavorKey);
    flavorPills.forEach((b) =>
      b.classList.toggle('is-active', b.dataset.flavorSwitch === flavorKey)
    );
    closeModal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.querySelectorAll('[data-flavor-card]').forEach((card) => {
  card.addEventListener('click', () => openFlavorDetail(card.dataset.flavorCard));
});

document.getElementById('openAllFlavorsBtn')?.addEventListener('click', () => {
  const cardsHtml = Object.values(FLAVORS)
    .map(
      (f) => `
      <div class="m-mini-card" data-modal-flavor="${f.id}" style="--card-bg: ${f.cardBg}; --card-fg: ${f.cardText}">
        <h4>${f.name} · ${f.hindi}</h4>
        <p>${f.subtitle}</p>
      </div>
    `
    )
    .join('');

  openModal(`
    <span class="m-detail__kicker">FULL DESI LINEUP · 275 ML RETURNABLE GLASS</span>
    <h3 class="m-detail__title">ALL 6 FLAVORS</h3>
    <div class="m-all-grid">${cardsHtml}</div>
  `);

  flavorModalContent.querySelectorAll('[data-modal-flavor]').forEach((el) => {
    el.addEventListener('click', () => openFlavorDetail(el.dataset.modalFlavor));
  });
});

// 7. Multi-Step Contact Form
const contactForm = document.getElementById('contactForm');
const formSteps = document.querySelectorAll('[data-form-step]');

function showFormStep(stepNum) {
  formSteps.forEach((s) =>
    s.classList.toggle('is-active', Number(s.dataset.formStep) === stepNum)
  );
}

document.getElementById('formNextBtn')?.addEventListener('click', () => showFormStep(2));
document.getElementById('formBackBtn')?.addEventListener('click', () => showFormStep(1));
document.getElementById('formResetBtn')?.addEventListener('click', () => {
  contactForm.reset();
  showFormStep(1);
});

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  showFormStep(3);
});

bootstrap();
