/* =====================================================
   SMOOTH SCROLL — Lenis with inline fallback
   Exposes `lenis` as a global used by animations.js
   and nav click handlers.
   ===================================================== */

class SmoothScroll {
  constructor({ duration = 1.4 } = {}) {
    this.duration = duration * 1000;
    this.current  = window.scrollY;
    this.target   = window.scrollY;
    this.ease     = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));
    this.running  = false;
    this._callbacks = [];
    this._init();
  }

  _init() {
    window.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.target = Math.max(0, Math.min(
        this.target + e.deltaY * 1.2,
        document.body.scrollHeight - window.innerHeight
      ));
      if (!this.running) this._tick();
    }, { passive: false });
  }

  on(event, fn) { if (event === 'scroll') this._callbacks.push(fn); }

  scrollTo(target, { duration } = {}) {
    if (typeof target === 'number') this.target = target;
    else if (target instanceof Element)
      this.target = target.getBoundingClientRect().top + window.scrollY;
    if (!this.running) this._tick();
  }

  raf(time) { /* handled via _tick internally */ }

  _tick() {
    this.running = true;
    const step = () => {
      const diff = this.target - this.current;
      if (Math.abs(diff) < 0.5) {
        this.current = this.target;
        window.scrollTo(0, this.current);
        this._callbacks.forEach(fn => fn({ scroll: this.current }));
        ScrollTrigger.update();
        this.running = false;
        return;
      }
      this.current += diff * 0.085;
      window.scrollTo(0, this.current);
      this._callbacks.forEach(fn => fn({ scroll: this.current }));
      ScrollTrigger.update();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

let lenis;
try {
  lenis = new Lenis({ duration: 1.4, smoothWheel: true, smoothTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
} catch (e) {
  lenis = new SmoothScroll({ duration: 1.4 });
}
gsap.ticker.lagSmoothing(0);
