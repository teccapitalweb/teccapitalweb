(() => {
  const library = document.querySelector('.brand-library');
  const bench = document.querySelector('.method-lab');
  const names = [...library.querySelectorAll('[data-brand]')];
  const sheets = [...library.querySelectorAll('.brand-sheet')];
  const displayName = library.querySelector('[data-brand-name]');
  const count = library.querySelector('[data-brand-count]');
  const directory = library.querySelector('.brand-directory');
  const drawer = library.querySelector('.brand-drawer');
  const preview = library.querySelector('.brand-preview');
  const photos = [...preview.querySelectorAll('.preview-frames img')];
  const details = [...preview.querySelectorAll('.preview-copy')];
  let current = -1;
  function revealPhoto(index) {
    if (index !== current) return;
    photos.forEach((image,i) => image.setAttribute('aria-hidden', String(i !== index)));
  }
  const drawerObserver = new IntersectionObserver(([entry]) => {
    drawer.classList.toggle('in-view', entry.isIntersecting);
  });
  drawerObserver.observe(drawer);

  function arrangeFolders() {
    const total = sheets.length;
    sheets.forEach((sheet, i) => {
      let slot = (i - current + total) % total;
      if (slot > total / 2) slot -= total;
      const visible = Math.abs(slot) <= 2;
      sheet.inert = !visible;
      const style = sheet.style;
      style.setProperty('--slot', String(Math.max(-2, Math.min(2, slot))));
      style.setProperty('--depth', String(Math.min(2,Math.abs(slot))));
      style.setProperty('--layer', String(4 - Math.abs(slot)));
      style.setProperty('--visible', visible ? '1' : '0');
      style.setProperty('--sheet-visibility', visible ? 'visible' : 'hidden');
    });
  }

  function selectBrand(index, keepFoldersStill = false) {
    index = (index + names.length) % names.length;
    if (index === current) return;
    current = index;
    const selected = names[index];
    const name = selected.querySelector('b').textContent;
    names.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (!keepFoldersStill) arrangeFolders();
    displayName.textContent = name;
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + names.length;
    sheets.forEach((sheet,i) => sheet.classList.toggle('is-selected', i === index));
    const photo = photos[index];
    if (photo.complete && photo.naturalWidth) revealPhoto(index);
    else photo.decode().then(() => revealPhoto(index)).catch(() => revealPhoto(index));
    details.forEach((detail,i) => { detail.inert = i !== index; });
    if (directory.scrollWidth > directory.clientWidth + 1) {
      const strip = directory.getBoundingClientRect();
      const button = selected.getBoundingClientRect();
      if (button.left < strip.left) directory.scrollLeft += button.left - strip.left;
      else if (button.right > strip.right) directory.scrollLeft += button.right - strip.right;
    }
  }

  function bindChoice(button, index, isFolder) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 0)) {
        selectBrand(index, isFolder);
      }
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) selectBrand(index, isFolder);
    });
    button.addEventListener('click', event => {
      if (index === current) arrangeFolders();
      else selectBrand(index);
      if (event.detail === 0) details[index].querySelector('a').focus({preventScroll:true});
    });
  }
  names.forEach((button,i) => bindChoice(button,i,false));
  sheets.forEach((sheet,i) => bindChoice(sheet,i,true));
  drawer.addEventListener('pointerleave', arrangeFolders);
  library.querySelector('[data-brand-prev]').addEventListener('click', () => selectBrand(current - 1));
  library.querySelector('[data-brand-next]').addEventListener('click', () => selectBrand(current + 1));
  selectBrand(0);
  library.querySelector('.brand-layout').hidden = false;
  library.querySelector('.brand-static').hidden = true;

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
