(() => {
  'use strict';
  const root = document.querySelector('.case-content.toon-rendering');
  if (!root) return;

  function switchSet(buttonSelector, viewSelectors) {
    const buttons = Array.from(root.querySelectorAll(buttonSelector));
    if (!buttons.length) return;
    const groups = viewSelectors.map(selector => Array.from(root.querySelectorAll(selector)));
    const select = n => {
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === n)));
      for (const group of groups) {
        group.forEach((view, index) => {
          view.hidden = index !== n;
          if (index === n) view.querySelectorAll('img').forEach(image => image.loading = 'eager');
        });
      }
    };
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        const n = buttons.length;
        const map = {ArrowLeft: (i+n-1) % n, ArrowRight: (i+1) % n, Home: 0, End: n-1};
        if (!Object.hasOwn(map, event.key)) return;
        event.preventDefault();
        select(map[event.key]);
        buttons[map[event.key]].focus({preventScroll:true});
      });
    });
    // Fetch the remaining stills only when a visitor approaches this comparison.
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        for (const view of groups[0]) view.querySelectorAll('img').forEach(image => image.loading = 'eager');
      }, {rootMargin:'240px 0px'});
      observer.observe(buttons[0].parentElement);
    }
  }
  switchSet('[data-angle]', ['[data-angle-view]']);
  switchSet('[data-ue]', ['[data-ue-view]']);
  switchSet('[data-pair]', ['[data-pair-view]', '[data-pair-note]']);

  const wipe = root.querySelector('.toon-wipe');
  const slider = wipe.querySelector('input');
  const split = () => {
    const n = slider.valueAsNumber;
    wipe.style.setProperty('--split', n + '%');
    wipe.dataset.edge = n < 20 ? 'left' : n > 80 ? 'right' : '';
  };
  slider.addEventListener('input', split);
  split();

  const main = root.querySelector('.bay-video video');
  const start = root.querySelector('.bay-start');
  main.controls = false;
  start.hidden = false;
  main.addEventListener('play', () => {
    start.hidden = true;
    main.controls = true;
  });
  function playBay() {
    main.play().catch(() => {
      start.hidden = true;
      main.controls = true;
    });
  }
  start.addEventListener('click', playBay);
  for (const cue of root.querySelectorAll('[data-jump-time]')) {
    cue.addEventListener('click', () => {
      main.currentTime = Number(cue.dataset.jumpTime);
      playBay();
      const box = main.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) main.scrollIntoView({block:'center'});
    });
  }
  const videos = root.querySelectorAll('video');
  videos.forEach(current => current.addEventListener('play', () => {
    for (const video of videos) if (current !== video) video.pause();
  }));
})();
