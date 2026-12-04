(() => {
  const career = document.getElementById('flight-record');
  const track = career?.querySelector('.career-track');
  if (track) {
    const alignRail = () => {
      const y = track.getBoundingClientRect().top - career.getBoundingClientRect().top + 9;
      career.style.setProperty('--career-track-line', y + 'px');
    };
    track.querySelectorAll('details').forEach(entry => {
      entry.querySelector('summary').addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') entry.open = true;
      });
    });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(alignRail);
      observer.observe(career);
      observer.observe(track);
    } else {
      window.addEventListener('resize', alignRail);
    }
    alignRail();
  }
  const manifest = document.querySelector('.resume-manifest');
  if (manifest) {
    const rows = [...manifest.querySelectorAll('tbody tr')];
    const headings = [...manifest.querySelectorAll('thead th')].slice(1);
    const button = manifest.querySelector('[data-manifest-step]');
    const announcement = manifest.querySelector('[data-manifest-announcement]');
    const markers = rows.map(row => row.querySelector('[data-status-dot]'));
    let checkpoint = 0;
    if (button && headings.length && markers.every(Boolean)) {
      button.hidden = false;
      button.addEventListener('click', () => {
        checkpoint = (checkpoint + 1) % 4;
        rows.forEach((row, index) => {
          const phaseAtStart = Number(row.dataset.phase);
          const progress = row.dataset.health === 'Green' ? Math.floor((checkpoint + index % 2) / 2) : 0;
          const lastPhase = phaseAtStart === headings.length - 1 ? phaseAtStart : headings.length - 2;
          const phase = Math.min(lastPhase, phaseAtStart + progress);
          const marker = markers[index];
          const description = headings[phase].textContent + ' · ' + row.dataset.health;
          marker.setAttribute('aria-label', description);
          marker.querySelector('.mf-sr').textContent = description;
          row.cells[phase + 1].append(marker);
        });
        button.textContent = checkpoint === 3 ? 'Restore manifest' : 'Next checkpoint';
        announcement.textContent = checkpoint ? 'Manifest checkpoint ' + (checkpoint + 1) + ' of 4. Markers show each project’s current phase.' : 'Original manifest restored.';
      });
    }
  }

  const receipts = document.querySelector('#receipts .receipt-grid');
  if (!receipts || !('IntersectionObserver' in window)) return;
  const motionSetting = matchMedia('(prefers-reduced-motion:reduce)');
  const canAnimate = () => !motionSetting.matches && !document.documentElement.classList.contains('paused');
  const countOnce = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    countOnce.disconnect();
    if (!canAnimate()) return;
    const readings = [...receipts.querySelectorAll('.receipt strong')].map(display => {
      const label = display.textContent;
      const parts = label.match(/^(\D*)(\d+)(\D*)$/);
      if (!parts) return null;
      const source = document.createElement('span');
      source.className = 'count-original';
      source.textContent = label;
      const visual = document.createElement('span');
      visual.className = 'count-ink';
      visual.setAttribute('aria-hidden', 'true');
      display.replaceChildren(source, visual);
      return {visual, label, prefix:parts[1], value:Number(parts[2]), suffix:parts[3]};
    }).filter(Boolean);
    const start = performance.now();
    function step(now) {
      const fraction = canAnimate() ? Math.min(1,(now - start) / 480) : 1;
      const easing = 1 - (1 - fraction) ** 3;
      readings.forEach(({visual,label,prefix,value,suffix}) => {
        const visibleValue = Math.max(1, Math.round(value * easing));
        visual.textContent = fraction === 1 ? label : prefix + visibleValue + suffix;
        if (fraction === 1 && canAnimate()) visual.classList.add('count-settled');
      });
      if (fraction < 1) requestAnimationFrame(step);
    }
    step(start);
  }, {threshold:.2});
  countOnce.observe(receipts);
})();
