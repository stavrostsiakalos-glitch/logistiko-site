(() => {
  const story = document.querySelector('.office-story');
  if (!story || !window.IntersectionObserver) return;

  const chapters = [...story.querySelectorAll('.office-chapters section')];
  const medium = window.matchMedia('(min-width:850px) and (min-height:620px) and (prefers-reduced-motion:no-preference)');
  let observer;

  function updateChapter() {
    const centre = window.innerHeight * 0.52;
    story.dataset.chapter = chapters[1].getBoundingClientRect().top <= centre ? '2' : '1';
  }
  function configure() {
    if (observer) observer.disconnect();
    story.classList.toggle('is-sequenced', medium.matches);
    if (!medium.matches) return;
    updateChapter();
    observer = new IntersectionObserver(updateChapter, {rootMargin: '-50% 0px -47% 0px'});
    chapters.forEach(chapter => observer.observe(chapter));
  }

  configure();
  medium.addEventListener('change', configure);
})();
