(() => {
  const heading = document.querySelector('.service-counter');
  if (!heading) return;
  const reels = [...heading.querySelectorAll('.service-reel')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let visible = false;
  let timer;

  function settle() {
    heading.querySelectorAll('.is-entering,.is-leaving').forEach(word =>
      word.classList.remove('is-entering', 'is-leaving'));
  }

  function advance() {
    const next = (current + 1) % reels[0].children.length;
    for (const reel of reels) {
      reel.children[current].classList.replace('is-current', 'is-leaving');
      reel.children[next].classList.add('is-current', 'is-entering');
    }
    current = next;
    timer = setTimeout(advance, 3400);
  }

  function schedule() {
    clearTimeout(timer);
    settle();
    if (visible && !document.hidden && !reduced.matches && document.documentElement.dataset.motion !== 'paused')
      timer = setTimeout(advance, 3400);
  }

  heading.addEventListener('animationend', event => {
    if (event.animationName === 'service-roll-out') event.target.classList.remove('is-leaving');
    if (event.animationName === 'service-roll-in') event.target.classList.remove('is-entering');
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(heading);
  reduced.addEventListener('change', schedule);
  document.addEventListener('atelier-motion', schedule);
  document.addEventListener('visibilitychange', schedule);
})();
