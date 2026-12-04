(() => {
  const hero = document.querySelector('#top.hero');
  if (!hero || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const staticMotion = () => reduced.matches || root.classList.contains('paused');
  let inView = false;
  let frame = 0;
  function paint() {
    frame = 0;
    if (staticMotion()) return;
    const box = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -box.top / box.height));
    const eased = progress * progress * (3 - 2 * progress);
    hero.style.setProperty('--earth-opacity', (1 - eased).toFixed(3));
    hero.style.setProperty('--code-shift', (progress * 30).toFixed(1) + 'px');
  }
  function schedule() {
    if (!frame && inView && !staticMotion()) frame = requestAnimationFrame(paint);
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(hero);
  function syncMotion() {
    if (staticMotion()) {
      cancelAnimationFrame(frame);
      frame = 0;
      hero.style.removeProperty('--earth-opacity');
      hero.style.removeProperty('--code-shift');
    } else schedule();
  }
  reduced.addEventListener('change',syncMotion);
  new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['class']});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveals.unobserve(entry.target);
      if (!staticMotion()) {
        entry.target.classList.add('passage-just-in');
        setTimeout(() => entry.target.classList.remove('passage-just-in'),650);
      }
    }
  }, {threshold:.35});
  document.querySelectorAll('.passage').forEach(link => reveals.observe(link));
})();
