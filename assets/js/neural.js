(() => {
  'use strict';
  const lab = document.querySelector('.nt-lab');
  if (!lab) return;
  const split = lab.querySelector('.nt-split');
  const slider = split.querySelector('input');
  const choices = [...lab.querySelectorAll('.nt-choice button')];
  const updateSplit = () => {
    split.style.setProperty('--split', slider.value + '%');
    split.querySelector('.nt-label:not([hidden]):not(.nt-right)').style.opacity = slider.value < 30 ? 0 : 1;
    split.querySelector('.nt-right').style.opacity = slider.value > 77 ? 0 : 1;
    split.querySelector('.nt-grip').style.opacity = (slider.value < 3 || slider.value > 97) ? 0 : 1;
  };
  function updateScene() {
    const active = choices.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.value);
    for (const node of lab.querySelectorAll('[data-show]')) {
      node.hidden = !node.dataset.show.split(' ').every(key => active.includes(key));
    }
    updateSplit();
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      for (const option of button.parentElement.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      updateScene();
    });
  }
  slider.addEventListener('input', updateSplit);
  updateScene();
  lab.classList.add('nt-ready');
})();
