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
        <div class="pg-gallery-copy" aria-live="polite" aria-atomic="true">
          <strong class="pg-gallery-subject"></strong>
          <span class="pg-gallery-note"></span>
        </div>
        <div class="pg-gallery-strip" role="group" aria-label="Επιλογή φωτογραφίας"></div>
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
  const strip = viewer.querySelector('.pg-gallery-strip');
  const subject = viewer.querySelector('.pg-gallery-subject');
  const scenes = {
    '6899393':'Αίθουσα συναντήσεων',
    '6964119':'Στο τραπέζι εργασίας',
    '8297220':'Έλεγχος παραστατικών'
  };
  let displayed = 0;
  let requested = 0;
  let requestNumber = 0;
  let touchStart = null;

  const thumbnails = photographs.map(([file, caption], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pg-gallery-thumbnail';
    button.setAttribute('aria-label', 'Φωτογραφία '+(index+1)+' · '+(scenes[file] || caption));
    button.setAttribute('aria-pressed','false');
    const thumb = document.createElement('img');
    thumb.alt = '';
    thumb.decoding = 'async';
    thumb.addEventListener('error', () => {
      if (!thumb.isConnected) return;
      button.textContent = String(index+1);
    });
    button.append(thumb);
    strip.append(button);
    button.addEventListener('click', () => display(index));
    return button;
  });
  function updateSelection(index) {
    thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  function display(index) {
    requested = (index + photographs.length) % photographs.length;
    const target = requested;
    const revision = ++requestNumber;
    const [file, caption] = photographs[target];
    const picture = new Image();
    picture.alt = caption;
    stage.setAttribute('aria-busy','true');
    picture.onload = () => {
      if (revision !== requestNumber || !viewer.open) return;
      stage.setAttribute('aria-busy','false');
      stage.replaceChildren(picture);
      displayed = target;
      count.textContent = (target+1) + ' / ' + photographs.length;
      subject.textContent = scenes[file] || 'Φωτογραφία '+(target+1);
      note.textContent = caption;
      updateSelection(target);
    };
    picture.onerror = () => {
      if (revision !== requestNumber || !viewer.open) return;
      stage.setAttribute('aria-busy','false');
      requested = displayed;
      note.textContent = 'Η φωτογραφία δεν φορτώθηκε. Επιλέξτε άλλη εικόνα.';
    };
    picture.src = '/media/' + file + '.webp';
  }

  open.addEventListener('click', () => {
    if (viewer.open) return;
    displayed = shownPhoto;
    stage.replaceChildren();
    subject.textContent = '';
    note.textContent = '';
    count.textContent = '';
    updateSelection(-1);
    thumbnails.forEach((button, i) => {
      const thumb = button.querySelector('img');
      if (thumb && !thumb.hasAttribute('src')) thumb.src = '/media/'+photographs[i][0]+'.webp';
    });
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
      const index = (requested + (event.key === 'ArrowRight' ? 1 : -1) + photographs.length) % photographs.length;
      if (strip.contains(document.activeElement)) thumbnails[index].focus();
      display(index);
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
