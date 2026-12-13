const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

function jutsuEnabled() {
  return !motionPreference.matches;
}

motionPreference.addEventListener('change', () => {
  if (!jutsuEnabled()) document.querySelectorAll('.casting').forEach(finishEntrance);
});

function finishEntrance(stage) {
  stage.classList.remove('casting');
  stage.style.removeProperty('--delay');
  stage.querySelector('.substitute')?.remove();
}

function addSubstitution(sample) {
  const veil = document.createElement('div');
  veil.className = 'substitute';
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<span class="log"></span><i class="poof left"></i><i class="poof right"></i>';
  sample.append(veil);
}

// Observe each entrance independently so mobile lists appear as they scroll into view.
if ('IntersectionObserver' in window) {
  const samples = document.querySelectorAll('.sample');
  const entrance = new IntersectionObserver(entries => {
    let milestone = 0;
    let column = 0;
    for (const {target, isIntersecting, intersectionRatio} of entries) {
      if (!isIntersecting || intersectionRatio < .28) continue;
      entrance.unobserve(target);
      // All project tabs share a single entrance.
      if (target.matches('.sample')) {
        samples.forEach(sample => entrance.unobserve(sample));
        if (jutsuEnabled()) addSubstitution(target);
      }
      if (!jutsuEnabled()) continue;
      if (target.matches('summary')) target.style.setProperty('--delay', milestone++ * 145 + 'ms');
      if (target.matches('.skill')) target.style.setProperty('--delay', column++ * 65 + 'ms');
      target.classList.add('casting');
      // Drop finished (or cancelled) effects so toggling motion can't restart them.
      const effects = target.getAnimations({subtree:true});
      Promise.allSettled(effects.map(effect => effect.finished)).then(() => finishEntrance(target));
    }
  }, {threshold: .28});
  document.querySelectorAll('.clones, .route, .timeline summary, .sample, .skill')
    .forEach(stage => entrance.observe(stage));
}
