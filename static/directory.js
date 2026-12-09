(() => {
  const wrap = document.querySelector('.suite-list');
  if (!wrap) return;
  const figure = wrap.querySelector('figure'), caption = figure.querySelector('figcaption');
  const entries = [...wrap.querySelectorAll('.directory-entry')];
  const desktop = matchMedia('(min-width:860px)');
  let request = 0;
  function preview(entry) {
    if (!desktop.matches) return;
    const revision = ++request;
    if (entry.hasAttribute('data-shown')) return;
    const photo = new Image();
    photo.alt = ''; photo.className = 'fresh';
    photo.onload = () => {
      if (revision !== request || !desktop.matches) return;
      figure.querySelector('img').replaceWith(photo);
      caption.textContent = entry.querySelector('a').textContent;
      entries.forEach(item => item.toggleAttribute('data-shown', item === entry));
    };
    photo.src = '/media/' + entry.dataset.photo + '.webp';
  }
  for (const entry of entries) {
    entry.addEventListener('pointerenter',event => { if (event.pointerType !== 'touch') preview(entry) });
    entry.addEventListener('focusin',()=>preview(entry));
  }
})();
