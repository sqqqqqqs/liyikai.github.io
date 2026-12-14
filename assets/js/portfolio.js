(() => {
  'use strict';
  const one = (selector, context = document) => context.querySelector(selector);
  const all = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const root = document.documentElement;
  const title = one('title');
  const englishTitle = title.textContent;
  const text = node => node.innerText.trim();

  function localize() {
    const chinese = root.lang === 'zh-CN';
    title.textContent = chinese ? title.dataset.zh : englishTitle;
    for (const attr of ['aria-label', 'alt']) {
      for (const node of all('[data-zh-' + attr + ']')) {
        if (!node.hasAttribute('data-en-' + attr)) node.setAttribute('data-en-' + attr, node.getAttribute(attr));
        node.setAttribute(attr, node.getAttribute('data-' + (chinese ? 'zh' : 'en') + '-' + attr));
      }
    }
  }
  localize();
  one('.language').addEventListener('click', () => {
    root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
    try { localStorage.setItem('yl-lang', root.lang); } catch {}
    localize();
  });

  const menu = one('.menu-toggle');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    one('.bar').classList.toggle('expanded', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu-toggle')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.bar')) setMenu(false);
  });

  const skies = all('[data-sky]');
  let index = 0;
  for (const button of all('[data-step]')) {
    button.addEventListener('click', () => {
      index = (index + Number(button.dataset.step) + skies.length) % skies.length;
      skies.forEach((sky, i) => { sky.hidden = i !== index; });
      one('.sky').src = skies[index].dataset.sky;
    });
  }
  for (const filter of all('[data-filter]')) {
    filter.addEventListener('click', () => {
      all('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', String(btn === filter)));
      const key = filter.dataset.filter;
      for (const card of all('#rendering .project')) {
        card.hidden = key !== 'all' && !card.dataset.groups.split(' ').includes(key);
      }
    });
  }
  function openArchive() {
    const target = document.getElementById(location.hash.slice(1));
    const group = target?.closest('details');
    if (group) {
      group.open = true;
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openArchive);
  openArchive();

  // W2 captures share the same camera and pose. Only swap the visible layer.
  const layerButtons = all('.bay-options button');
  function showLayer(i) {
    layerButtons.forEach((button, j) => button.setAttribute('aria-pressed', String(j === i)));
    all('.bay-panels figure').forEach((panel, j) => {
      panel.hidden = j !== i;
      one('img', panel).loading = 'eager';
    });
  }
  layerButtons.forEach((button, i) => {
    button.addEventListener('click', () => showLayer(i));
    button.addEventListener('keydown', e => {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const next = (i+(e.key==='ArrowRight'?1:-1)+layerButtons.length)%layerButtons.length;
      showLayer(next);
      layerButtons[next].focus();
    });
  });

  // Keep direct media links available when native dialogs are unavailable.
  const viewer = one('#viewer');
  if (!viewer?.showModal) return;
  const stage = one('.stage', viewer);
  const heading = one('#viewer-title');
  const controls = one('.viewer-nav', viewer);
  const close = one('.viewer-bar button', viewer);
  function clearStage() {
    const video = one('video', stage);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    stage.replaceChildren();
  }
  function show() {
    if (!viewer.open) {
      all('main video').forEach(v => v.pause());
      viewer.showModal();
      close.focus({ preventScroll:true });
    }
  }
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    clearStage();
    controls.replaceChildren();
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  function loadDemo(clip, pos) {
    clearStage();
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.poster = clip.dataset.poster;
    video.src = clip.href;
    heading.innerHTML = clip.innerHTML;
    video.setAttribute('aria-label', text(heading));
    all('button', controls).forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === pos)));
    stage.append(video);
    show();
    video.play().catch(() => {});
  }
  for (const link of all('a[data-demo]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const clips = all('a', document.getElementById(link.dataset.demo).content);
      event.preventDefault();
      controls.replaceChildren();
      if (clips.length > 1) clips.forEach((clip,i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.innerHTML = clip.innerHTML;
        btn.addEventListener('click', () => loadDemo(clip,i));
        controls.append(btn);
      });
      loadDemo(clips[0],0);
    });
  }
  function showImage(link) {
    const image = new Image();
    image.src = link.href;
    image.alt = one('img', link)?.alt || link.dataset.caption;
    stage.replaceChildren(image);
    heading.textContent = image.alt;
    show();
  }
  function openGallery(link) {
    const group = link.closest('.shots');
    const pictures = group ? all('.zoom-in', group) : [link];
    controls.replaceChildren();
    if (pictures.length === 1) return showImage(link);
    let position = pictures.indexOf(link);
    const previous = document.createElement('button');
    const next = document.createElement('button');
    const count = document.createElement('span');
    const chinese = root.lang === 'zh-CN';
    previous.textContent = chinese ? '← 上一张' : '← Previous';
    next.textContent = chinese ? '下一张 →' : 'Next →';
    const step = delta => {
      position = (position + pictures.length + delta) % pictures.length;
      count.textContent = (position + 1) + ' / ' + pictures.length;
      showImage(pictures[position]);
    };
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    controls.append(previous, count, next);
    step(0);
  }
  viewer.addEventListener('keydown', event => {
    if (!one('img', stage)) return;
    if (event.key === 'ArrowLeft') one('button:first-child', controls)?.click();
    if (event.key === 'ArrowRight') one('button:last-child', controls)?.click();
  });
  for (const link of all('a.zoom-in')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openGallery(link);
    });
  }
})();
