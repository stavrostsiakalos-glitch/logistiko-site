(() => {
  const frame = document.querySelector('.hero-photograph');
  if (!frame || typeof photographs === 'undefined' || !photographs.length) return;

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'pg-gallery-open';
  open.setAttribute('aria-label', 'Μεγέθυνση φωτογραφίας');
  open.setAttribute('aria-haspopup', 'dialog');
  open.setAttribute('aria-controls', 'pg-gallery');
  open.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/></svg>';
  frame.append(open);

  const viewer = document.createElement('dialog');
  viewer.id = 'pg-gallery';
  viewer.className = 'pg-gallery';
  viewer.setAttribute('aria-labelledby', 'pg-gallery-title');
  viewer.innerHTML = `
    <div class="pg-gallery-bar">
      <h2 id="pg-gallery-title">Φωτογραφίες</h2>
      <button class="pg-gallery-close" type="button" aria-label="Κλείσιμο φωτογραφιών" autofocus>×</button>
    </div>
    <figure class="pg-gallery-figure">
      <div class="pg-gallery-stage"><img alt=""></div>
      <figcaption class="pg-gallery-caption">
        <span class="pg-gallery-note" aria-live="polite" aria-atomic="true"></span>
        <span class="pg-gallery-nav">
          <button type="button" aria-label="Προηγούμενη φωτογραφία">←</button>
          <span class="pg-gallery-count" aria-hidden="true"></span>
          <button type="button" aria-label="Επόμενη φωτογραφία">→</button>
        </span>
      </figcaption>
    </figure>`;
  document.body.append(viewer);
  const stage = viewer.querySelector('.pg-gallery-stage');
  const note = viewer.querySelector('.pg-gallery-note');
  const count = viewer.querySelector('.pg-gallery-count');
  const [previous, next] = viewer.querySelectorAll('.pg-gallery-nav button');
  const close = viewer.querySelector('.pg-gallery-close');
  let displayed = 0;
  let requested = 0;
  let requestNumber = 0;
  let touchStart = null;

  function display(index) {
    requested = (index + photographs.length) % photographs.length;
    const target = requested;
    const revision = ++requestNumber;
    const [file, caption] = photographs[target];
    const picture = new Image();
    picture.alt = caption;
    picture.onload = () => {
      if (revision !== requestNumber || !viewer.open) return;
      stage.replaceChildren(picture);
      displayed = target;
      count.textContent = (target+1) + ' / ' + photographs.length;
      note.textContent = caption;
    };
    picture.onerror = () => {
      if (revision !== requestNumber || !viewer.open) return;
      requested = displayed;
      note.textContent = 'Η φωτογραφία δεν φορτώθηκε. Επιλέξτε άλλη εικόνα.';
    };
    picture.src = '/media/' + file + '.webp';
  }

  open.addEventListener('click', () => {
    if (viewer.open) return;
    displayed = shownPhoto;
    viewer.showModal();
    document.documentElement.classList.add('pg-gallery-active');
    display(shownPhoto);
  });
  viewer.addEventListener('close', () => {
    ++requestNumber;
    document.documentElement.classList.remove('pg-gallery-active');
    if (displayed !== shownPhoto) changePhoto(displayed - requestedPhoto);
    open.focus({preventScroll:true});
    touchStart = null;
  });
  close.addEventListener('click', () => viewer.close());
  previous.addEventListener('click', () => display(requested-1));
  next.addEventListener('click', () => display(requested+1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(requested + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('touchstart', e => {
    touchStart = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => {touchStart=null}, {passive:true});
  stage.addEventListener('touchend', e => {
    if (!touchStart || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-touchStart[0];
    const dy=e.changedTouches[0].clientY-touchStart[1];
    touchStart=null;
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5) display(requested+(dx<0?1:-1));
  }, {passive:true});
})();
