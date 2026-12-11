(() => {
  const directory = document.querySelector('.suite-list');
  if (!directory) return;
  const wide = matchMedia('(min-width: 860px)');
  const entries = Array.from(directory.querySelectorAll('.directory-entry'));
  const samples = directory.querySelectorAll('[data-sample]');
  const source = directory.querySelector('.directory-photo source');
  let selected = directory.querySelector('[data-shown]');

  function show(entry) {
    if (!wide.matches || selected === entry) return;
    selected.removeAttribute('data-shown');
    selected = entry;
    selected.setAttribute('data-shown', '');
    source.srcset = '/media/' + entry.dataset.photo + '.webp';
    for (const sample of samples) {
      sample.hidden = sample.dataset.sample !== entry.dataset.service;
    }
  }

  for (const entry of entries) {
    entry.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(entry);
    });
    entry.addEventListener('focusin', () => show(entry));
  }
})();
