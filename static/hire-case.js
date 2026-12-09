(() => {
  const section = document.querySelector('.hire-case');
  if (!section || !window.IntersectionObserver) return;

  const panel = section.querySelector('.hire-visual');
  const steps = Array.from(section.querySelectorAll('.hire-step'));
  const documents = steps.map(step => step.querySelector('.hire-sheet'));
  const wide = matchMedia('(min-width:900px) and (min-height:570px) and (prefers-reduced-motion:no-preference)');
  const desk = document.createElement('div');
  desk.className = 'hire-desk';
  const sheets = documents.map(sheet => desk.appendChild(sheet.cloneNode(true)));

  let frame = 0;
  let inView = false;
  let current = -1;

  function updatePage() {
    frame = 0;
    if (!wide.matches) return;
    const drawing = panel.getBoundingClientRect();
    const center = drawing.top + drawing.height / 2;
    let selected = 0;
    for (let i = 1; i < steps.length; i++) {
      if (steps[i].getBoundingClientRect().top <= center) selected = i;
    }
    if (selected === current) return;
    current = selected;
    steps.forEach((step, i) => {
      step.classList.toggle('is-current', i === current);
      sheets[i].classList.toggle('is-current', i === current);
    });
  }

  function schedule() {
    if (wide.matches && inView && !frame) frame = requestAnimationFrame(updatePage);
  }

  function layout() {
    if (wide.matches) {
      panel.append(desk);
      section.setAttribute('data-scroll-desk', '');
      updatePage();
    } else {
      section.removeAttribute('data-scroll-desk');
      desk.remove();
    }
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(section);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  wide.addEventListener('change', layout);
  layout();
})();
