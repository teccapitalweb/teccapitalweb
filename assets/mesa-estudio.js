(() => {
  const bench = document.querySelector('.method-lab');
  const steps = [...bench.querySelectorAll('[data-phase]')];
  const panels = [...bench.querySelectorAll('.phase-panel')];
  steps.forEach((step, i) => step.addEventListener('click', () => {
    steps.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[index].hidden = i !== index;
    });
  }));
  const action = bench.querySelector('[data-demo-action]');
  const status = bench.querySelector('[data-demo-status]');
  action.addEventListener('click', () => {
    const done = status.classList.toggle('done');
    status.textContent = done ? 'Resuelta' : 'En revisión';
    action.textContent = done ? 'Reabrir solicitud' : 'Marcar como resuelta';
  });
  bench.querySelector('.lab-layout').hidden = false;
  bench.querySelector('.method-static').hidden = true;
})();
