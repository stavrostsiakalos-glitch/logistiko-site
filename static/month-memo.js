(() => {
  const sample = document.querySelector('.month-memo');
  if (!sample) return;

  const tablist = sample.querySelector('.memo-tabs');
  const tabs = Array.from(tablist.querySelectorAll('.memo-tab'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const stack = sample.querySelector('.memo-stack');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let frame = 0;
  let overlay;

  function stopTurn() {
    cancelAnimationFrame(frame);
    overlay?.remove();
    overlay = null;
  }

  // Clip the sheet to either side of the crease. Reflect the lifted corner
  // across the crease to project the visible, foreshortened back of the paper.
  function cut(points, distance, keepFront) {
    const clipped = [];
    points.forEach((point, i) => {
      const next = points[(i + 1) % points.length];
      const start = point.depth - distance;
      const end = next.depth - distance;
      if (keepFront ? start >= 0 : start <= 0) clipped.push(point);
      if (start * end < 0) {
        const t = start / (start - end);
        clipped.push({x:point.x + t * (next.x - point.x), y:point.y + t * (next.y - point.y), depth:distance});
      }
    });
    return clipped;
  }
  function polygon(points) {
    if (points.length < 3) return 'polygon(0 0,0 0,0 0)';
    return 'polygon(' + points.map(p => p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px').join(',') + ')';
  }
  function turnSheet(previous) {
    stopTurn();
    if (reduceMotion.matches || !CSS.supports('clip-path','polygon(0 0,0 1px,1px 0)')) return;
    const {width:w, height:h} = stack.getBoundingClientRect();
    if (!w || !h) return;
    overlay = document.createElement('div');
    overlay.className = 'memo-flip';
    overlay.setAttribute('aria-hidden','true');
    const face = document.createElement('div');
    face.className = 'memo-note memo-previous';
    for (const child of previous.children) face.append(child.cloneNode(true));
    const shadow = document.createElement('div');
    shadow.className = 'memo-flap-shadow';
    const back = document.createElement('div');
    back.className = 'memo-reverse';
    shadow.append(back);
    overlay.append(face,shadow);
    stack.append(overlay);

    const nx = 0.83, ny = Math.sqrt(1 - nx * nx);
    const sheet = [[0,0],[w,0],[w,h],[0,h]].map(([x,y]) => ({x,y,depth:nx * (w - x) + ny * y}));
    const diagonal = nx * w + ny * h;
    const start = performance.now();
    function draw(now) {
      const t = Math.min(1, Math.max(0,(now - start) / 620));
      const eased = t * t * (3 - 2 * t);
      const distance = 11 + eased * (diagonal * 1.48 - 11);
      face.style.clipPath = polygon(cut(sheet,distance,true));
      const backEdge = cut(sheet,distance,false).map(p => {
        const shift = 1.67 * (distance - p.depth);
        return {x:p.x - nx * shift, y:p.y + ny * shift};
      });
      back.style.clipPath = polygon(backEdge);
      if (t < 1) frame = requestAnimationFrame(draw);
      else stopTurn();
    }
    draw(start);
  }

  function select(index, animate = true) {
    if (animate && current !== index) turnSheet(panels[current]);
    current = index;
    tabs.forEach((tab,i) => {
      const selected = i === index;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected',String(selected));
      panels[i].setAttribute('aria-hidden',String(!selected));
      panels[i].tabIndex = selected ? 0 : -1;
    });
  }
  tablist.setAttribute('role','tablist');
  tablist.setAttribute('aria-orientation','vertical');
  tabs.forEach((tab,i) => {
    tab.setAttribute('role','tab');
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',() => select(i));
    tab.addEventListener('keydown',event => {
      let next;
      switch (event.key) {
        case 'ArrowDown': next = (i + 1) % tabs.length; break;
        case 'ArrowUp': next = (i + tabs.length - 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  select(0,false);
  tablist.hidden = false;
  sample.querySelector('.memo-hint').hidden = false;
  sample.classList.add('is-ready');
  reduceMotion.addEventListener('change',stopTurn);
  window.addEventListener('pagehide',stopTurn);
})();
