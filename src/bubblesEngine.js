/**
 * La Revoltosa-inspired JS-driven fizz bubble engine (.b-bubbles / .b-bubbles__bubble).
 * Uses GPU-composited translate3d + shrinking scale curve as bubbles rise from bottom: -100px,
 * plus scroll-velocity effervescence bursts.
 */
export class BubblesEngine {
  constructor(container, options = {}) {
    this.container = container;
    this.poolSize = options.poolSize || 110;
    this.bubbles = [];
    this.scrollBoost = 0;
    this.lastScrollY = window.scrollY;
    this.lastTime = performance.now();
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;

    this.initPool();
    this.bindEvents();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  initPool() {
    const frag = document.createDocumentFragment();

    for (let i = 0; i < this.poolSize; i++) {
      const el = document.createElement('div');
      el.className = 'b-bubbles__bubble';
      frag.appendChild(el);

      const b = { el };
      this.resetBubble(b, true);
      this.bubbles.push(b);
    }

    this.container.appendChild(frag);
  }

  resetBubble(b, initialScatter = false) {
    // Varied sizes matching La Revoltosa's mix of tiny fizz + large 80–155px outline bubbles
    const roll = Math.random();
    let size;
    if (roll < 0.55) {
      size = 18 + Math.random() * 34; // 18..52px
    } else if (roll < 0.85) {
      size = 54 + Math.random() * 52; // 54..106px
    } else {
      size = 108 + Math.random() * 48; // 108..156px
    }

    const roundedSize = Math.round(size);
    b.size = roundedSize;
    b.el.style.width = `${roundedSize}px`;
    b.el.style.height = `${roundedSize}px`;

    // Spread across viewport width
    b.baseX = Math.random() * (this.vw - roundedSize);
    b.travelDist = this.vh + 220;

    // Initial scatter distributes bubbles evenly across the screen on load
    b.progress = initialScatter ? Math.random() : -Math.random() * 0.18;
    b.speed = (0.055 + Math.random() * 0.095) * (size > 95 ? 0.78 : 1.08);
    b.wobbleAmp = 14 + Math.random() * 32;
    b.wobbleFreq = 1.4 + Math.random() * 2.2;
    b.phase = Math.random() * Math.PI * 2;
    b.active = true;
  }

  bindEvents() {
    window.addEventListener(
      'scroll',
      () => {
        const nowY = window.scrollY;
        const delta = Math.abs(nowY - this.lastScrollY);
        this.lastScrollY = nowY;
        // Scrolling shakes up the soda -> temporary upward fizz boost
        this.scrollBoost = Math.min(3.8, this.scrollBoost + delta * 0.018);
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      this.vw = window.innerWidth;
      this.vh = window.innerHeight;
    });
  }

  setTheme(theme) {
    this.container.classList.remove('is-light', 'is-red', 'is-indigo');
    this.container.classList.add(`is-${theme}`);
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Decay scroll boost smoothly
    this.scrollBoost *= Math.pow(0.08, dt);
    const speedMult = 1 + this.scrollBoost;
    const t = now * 0.001;

    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      b.progress += b.speed * speedMult * dt;

      if (b.progress >= 1.02) {
        this.resetBubble(b, false);
      }

      if (b.progress < 0) {
        b.el.style.opacity = '0';
        continue;
      }

      const p = b.progress;
      // Rise from bottom: -100px upward (negative Y)
      const y = -p * b.travelDist;
      // Organic horizontal sinusoidal drift
      const x = b.baseX + Math.sin(t * b.wobbleFreq + b.phase) * b.wobbleAmp;

      // Signature La Revoltosa scale curve:
      // Smooth ease-in at bottom, then progressively shrinks toward 0 as it approaches the top
      // (matches observed y=-612 -> scale~0.45 and y=-1047 -> scale~0.06)
      const scaleIn = Math.min(1, p / 0.08);
      const shrinkOut = Math.max(0.02, 1 - Math.pow(p, 1.05));
      const scale = scaleIn * shrinkOut;

      b.el.style.opacity = p > 0.94 ? `${Math.max(0, (1 - p) / 0.06)}` : '1';
      b.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) scale(${scale.toFixed(4)}, ${scale.toFixed(4)})`;
    }

    requestAnimationFrame(this.loop);
  }
}
