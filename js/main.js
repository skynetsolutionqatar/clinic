/* Menu, Lenis smooth scrolling and GSAP motion.
   Content is visible by default: GSAP only animates *from* a hidden state, and only
   when the visitor has not asked for reduced motion. */
(() => {
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.querySelector('#menu');
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lenis = null;
  const tick = (time) => lenis && lenis.raf(time * 1000);

  const startScroll = () => {
    if (reduced.matches || lenis || !window.Lenis) return;
    lenis = new Lenis({ anchors: true, lerp: 0.1 });
    if (window.gsap) {
      lenis.on('scroll', () => window.ScrollTrigger && ScrollTrigger.update());
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { if (lenis) { lenis.raf(t); requestAnimationFrame(loop); } };
      requestAnimationFrame(loop);
    }
  };
  const stopScroll = () => {
    if (!lenis) return;
    if (window.gsap) gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
  };
  startScroll();
  reduced.addEventListener('change', () => (reduced.matches ? stopScroll() : startScroll()));

  document.addEventListener('ovela:goto', (e) => {
    const target = document.querySelector(e.detail);
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView();
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    /* Hero entrance */
    gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } })
      .from('.nav', { y: -20, opacity: 0, duration: 0.6 })
      .from('.words span', { y: 80, opacity: 0, stagger: 0.12 }, '-=0.3')
      .from('.stage__doc', { y: 90, opacity: 0, duration: 1.1 }, '-=0.7')
      .from('.stage__side', { y: 24, opacity: 0, stagger: 0.1 }, '-=0.6')
      .from('.quick', { y: 40, opacity: 0 }, '-=0.7');

    /* Single blocks and staggered groups */
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
    gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
      gsap.set(group.children, { y: 48, opacity: 0 });
      ScrollTrigger.batch(group.children, {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.1, overwrite: true }),
      });
    });

    /* Parallax */
    const scrub = (trigger) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true });
    gsap.fromTo('.visit__snap', { y: 60 }, { y: -40, ease: 'none', scrollTrigger: scrub('.visit__art') });
    gsap.fromTo('.visit__plaster', { x: -18, y: -12 }, { x: 8, y: 6, ease: 'none', scrollTrigger: scrub('.visit__art') });
    gsap.fromTo('.feature__photo img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: scrub('.feature') });

    /* Footer sign-off */
    gsap.from('[data-footer-words]', {
      xPercent: -8, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.footer', start: 'top 85%', once: true },
    });
  });

  /* Keyboard users must not focus something still hidden by a reveal */
  document.addEventListener('focusin', (e) => {
    const item = e.target.closest('[data-reveal-group] > *, [data-reveal]');
    if (item) gsap.set(item, { opacity: 1, y: 0 });
  });

  /* Page height changes when an answer opens or fonts and images arrive */
  document.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
