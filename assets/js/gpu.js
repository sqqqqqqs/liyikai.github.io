/* Each result has its own heading, illustration and timings without JavaScript. */
for (const group of document.querySelectorAll('.study-select')) {
  const panels = [...group.querySelectorAll('.study-result')];
  const menu = document.createElement('div');
  menu.className = 'study-options';
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-labelledby', group.getAttribute('aria-labelledby'));
  function show(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      menu.children[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  panels.forEach((panel, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', panel.id);
    button.append(...panel.querySelector('h3').cloneNode(true).childNodes);
    button.addEventListener('click', () => show(i));
    button.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? panels.length - 1
        : (i + (e.key === 'ArrowLeft' ? -1 : 1) + panels.length) % panels.length;
      show(next);
      menu.children[next].focus();
    });
    menu.append(button);
  });
  group.prepend(menu);
  group.classList.add('enhanced');
  show(Number(group.dataset.start || 0));
}
