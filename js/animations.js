/* =====================================================
   ANIMATIONS — GSAP hero intro, scroll camera
   choreography, and section reveal animations.
   Depends on: three-scene.js (coreGroup, cameraTarget,
   scene, gMat, galaxy), smooth-scroll.js (lenis)
   ===================================================== */

gsap.registerPlugin(ScrollTrigger);

/* ---------- HERO INTRO (called by loader.js after boot) ---------- */
function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-meta',            { opacity: 0, y: 20, duration: 1 })
    .from('.hero h1',              { opacity: 0, y: 60, duration: 1.6, stagger: 0.05 }, '-=0.6')
    .from('.hero .lede',           { opacity: 0, y: 30, duration: 1.2 }, '-=1')
    .from('.hero-cta .btn',        { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, '-=0.8')
    .from('.hero-cards .hud-card', { opacity: 0, x: 60, duration: 1, stagger: 0.15 }, '-=1.2')
    .from('.hud-top, .hud-bottom, .hud-frame', { opacity: 0, duration: 1 }, '-=0.8');

  // One-shot glitch on entry
  setTimeout(() => {
    const g = document.querySelector('.hero h1 .glitch');
    if (!g) return;
    gsap.to(g, { x: -3, duration: 0.05, yoyo: true, repeat: 3,
      onComplete: () => gsap.set(g, { x: 0 }) });
  }, 2200);

  // Core entrance
  gsap.from(coreGroup.scale,    { x: 0, y: 0, z: 0, duration: 2, ease: 'expo.out' });
  gsap.from(coreGroup.rotation, { y: -Math.PI, duration: 2.4, ease: 'power3.out' });
}

/* ===================================================
   SCROLL-DRIVEN CAMERA & SCENE CHOREOGRAPHY
   =================================================== */
const sceneTL = gsap.timeline({
  scrollTrigger: {
    trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1.2
  }
});

// Stage 1: hero → ecosystem
sceneTL.to(cameraTarget,        { x: 4, y: 0, z: 16, duration: 1 }, 0)
       .to(coreGroup.position,  { x: -3, y: 0, z: -2, duration: 1 }, 0)
       .to(coreGroup.scale,     { x: 0.85, y: 0.85, z: 0.85, duration: 1 }, 0);

// Stage 2: ecosystem → timeline
sceneTL.to(cameraTarget,        { x: -3, y: -1, z: 18, duration: 1 }, 1)
       .to(coreGroup.position,  { x: 5, y: 1, z: -4, duration: 1 }, 1)
       .to(scene.fog,           { density: 0.014, duration: 1 }, 1);

// Stage 3: timeline → future
sceneTL.to(cameraTarget,        { x: 0, y: 1, z: 22, duration: 1 }, 2)
       .to(coreGroup.position,  { x: 0, y: 6, z: -10, duration: 1 }, 2)
       .to(coreGroup.scale,     { x: 0.5, y: 0.5, z: 0.5, duration: 1 }, 2);

// Stage 4: future → vs
sceneTL.to(cameraTarget,        { x: 0, y: 0, z: 14, duration: 1 }, 3)
       .to(coreGroup.position,  { x: 0, y: 0, z: -3, duration: 1 }, 3)
       .to(coreGroup.scale,     { x: 1.1, y: 1.1, z: 1.1, duration: 1 }, 3);

// Stage 5: vs → wow
sceneTL.to(cameraTarget,        { x: 0, y: 0, z: 6, duration: 1 }, 4)
       .to(coreGroup.position,  { x: 0, y: 0, z: 0, duration: 1 }, 4)
       .to(coreGroup.scale,     { x: 2.2, y: 2.2, z: 2.2, duration: 1 }, 4)
       .to(scene.fog,           { density: 0.004, duration: 1 }, 4)
       .to(gMat,                { opacity: 0.85, duration: 1 }, 4);

// Stage 6: wow → ending
sceneTL.to(cameraTarget,        { x: 0, y: 2, z: 28, duration: 1 }, 5)
       .to(coreGroup.position,  { x: 0, y: 0, z: -15, duration: 1 }, 5)
       .to(coreGroup.scale,     { x: 0.6, y: 0.6, z: 0.6, duration: 1 }, 5)
       .to(galaxy.rotation,     { y: '+=1.2', duration: 1 }, 5);

/* ===================================================
   SECTION REVEAL ANIMATIONS
   =================================================== */

function revealUp(selector, opts = {}) {
  gsap.utils.toArray(selector).forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 60, duration: 1.1, ease: 'expo.out',
      ...opts
    });
  });
}

revealUp('.section-tag');
revealUp('.section-title');
revealUp('.section-sub');

// Eco cards — staggered batch reveal
ScrollTrigger.batch('.eco-card', {
  start: 'top 88%',
  onEnter: batch => gsap.from(batch, {
    opacity: 0, y: 60, duration: 1, stagger: 0.08, ease: 'expo.out'
  })
});

// Eco card mouse glow tracking
document.querySelectorAll('.eco-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left) / r.width  * 100) + '%');
    card.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
  });
});

// Future cards — 3D tilt on hover
document.querySelectorAll('.f-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;
    const y = (e.clientY - r.top)  / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// Counter animations
gsap.utils.toArray('[data-count]').forEach(el => {
  const target   = parseFloat(el.dataset.count);
  const decimals = el.dataset.count.includes('.') ? 1 : 0;
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter: () => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 2.4, ease: 'power3.out',
        onUpdate: () => {
          const v = obj.val;
          let display;
          if (v >= 1000 && decimals === 0) display = Math.round(v).toLocaleString();
          else display = v.toFixed(decimals);
          const unit = el.querySelector('.unit');
          el.innerHTML = display + (unit ? unit.outerHTML : '');
        }
      });
    }
  });
});

// Future cards batch reveal
ScrollTrigger.batch('.f-card', {
  start: 'top 88%',
  onEnter: batch => gsap.from(batch, {
    opacity: 0, y: 80, scale: 0.96, duration: 1.1, stagger: 0.1, ease: 'expo.out'
  })
});

// Timeline items
const tlItems    = gsap.utils.toArray('.tl-item');
const tlProgress = document.getElementById('tlProgress');
tlItems.forEach((item, i) => {
  ScrollTrigger.create({
    trigger: item, start: 'top 70%', end: 'bottom 30%',
    onEnter:     () => item.classList.add('active'),
    onEnterBack: () => item.classList.add('active'),
    onLeaveBack: () => { if (i > 0) item.classList.remove('active'); }
  });
  gsap.from(item, {
    scrollTrigger: { trigger: item, start: 'top 80%', toggleActions: 'play none none reverse' },
    opacity: 0, x: -40, duration: 1, ease: 'expo.out'
  });
});

ScrollTrigger.create({
  trigger: '.timeline-track', start: 'top center', end: 'bottom center',
  onUpdate: self => { tlProgress.style.height = (self.progress * 100) + '%'; }
});

// VS section
gsap.from('.vs-side', {
  scrollTrigger: { trigger: '.vs-grid', start: 'top 80%' },
  opacity: 0, x: (i) => i === 0 ? -80 : 80,
  duration: 1.4, ease: 'expo.out', stagger: 0.15
});
gsap.from('.vs-divider', {
  scrollTrigger: { trigger: '.vs-grid', start: 'top 80%' },
  scaleY: 0, duration: 1.4, ease: 'expo.out', delay: 0.2
});

// WOW section
gsap.fromTo('.wow-title', { scale: 0.8, opacity: 0 }, {
  scrollTrigger: { trigger: '.wow', start: 'top center', end: 'bottom bottom', scrub: 1.2 },
  scale: 1.2, opacity: 1, ease: 'none'
});
gsap.fromTo('.wow-eyebrow, .wow-sub, .wow-readout', { opacity: 0, y: 30 }, {
  scrollTrigger: { trigger: '.wow-pin', start: 'top 60%' },
  opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'expo.out'
});

// Ending section
gsap.from('.ending-tag, .ending h2, .cta-massive, .ending .signature', {
  scrollTrigger: { trigger: '.ending', start: 'top 70%' },
  opacity: 0, y: 50, duration: 1.4, stagger: 0.2, ease: 'expo.out'
});

// Nav smooth scroll
document.querySelectorAll('.hud-top .nav a').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) lenis.scrollTo(target, { duration: 1.8 });
  });
});

document.querySelector('.cta-massive').addEventListener('click', () => {
  lenis.scrollTo(0, { duration: 2.4 });
});
