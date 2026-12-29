(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const A = './assets/';

  /* ---------- covers ---------- */
  const C = {
    music: [['c00'],['c01'],['c02'],['c03','The Thief Next to Jesus'],['c04','Ironman'],['c05'],['c06'],['c07','Nina Hagen Band'],['c08']],
    games: [['c09'],['c10'],['c11','Mario Party 7'],['c12','Call of Duty: Advanced Warfare'],['c13','Castlevania Dominus Collection'],['c14','Super Bomberman 2'],['c15','Wii Sports Resort'],['c16','Devil Survivor 2'],['c17','Senran Kagura'],['c18','Dirt 5']],
    books: [['c42','Dune'],['c43','The Hero of Ages'],['c44'],['c45','The Grace of Kings'],['c46'],['c47','The Sword of Kaigen'],['c48','The Two Towers']],
    film: [['c19','Gone with the Wind'],['c20','The Trial of the Chicago 7'],['c21','Galaxy Quest'],['c22','Munich'],['c23','Scarface']],
    tv: [['c24','Louie'],['c25','Pride and Prejudice'],['c26',"Foyle's War"],['c27','Assassination Classroom'],['c28','Africa'],['c29','The Muppet Show'],['c30','Whose Line Is It Anyway?'],['c31','Still Game'],['c32','El Chavo del Ocho'],['c33','Inside Job'],['c34','Hannibal'],['c35','Yeh Meri Family'],['c36','Long Way Round'],['c38','Fleabag'],['c39','Lonesome Dove'],['c40','Beavis and Butt-Head'],['c41','Castlevania: Nocturne']]
  };
  const src = id => `${A}covers/${id}.webp`;

  /* ---------- nav ---------- */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const download = $('.download');
  document.addEventListener('click', event => {
    if (!download.contains(event.target) || event.target.closest('a')) download.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && download.open) {
      download.open = false;
      $('summary', download).focus();
    }
  });
  download.addEventListener('focusout', event => {
    if (event.relatedTarget && !download.contains(event.relatedTarget)) download.open = false;
  });

  /* Keep the image description with the capture, including theme-specific titles. */
  const root = document.documentElement;
  const screenshots = $$('img[data-shot]:not(#muralShot)');
  const descriptions = new Map(screenshots.map(img => [img.dataset.shot, img.alt]));
  descriptions.set('mural-games', 'Games queue with Elden Ring on deck and Hades II, The Legend of Zelda and Hollow Knight under Now playing');
  descriptions.set('mural-books', 'Books queue with James on deck and Middlemarch, Dune and The Brothers Karamazov under Now reading');
  descriptions.set('light/mural-books', 'Books queue with The Dispossessed on deck and Pachinko in Up next');
  descriptions.set('light/mural-film', 'Film queue with Chungking Express on deck and The Thing in Up next');
  const description = (shot, theme) => descriptions.get(`${theme}/${shot}`) || descriptions.get(shot);
  const themeButtons = $$('.theme-switch [data-theme]');
  const shotPath = img => `${A}app/${root.dataset.appTheme}/${img.dataset.shot}.webp`;

  async function showShot(img) {
    const path = shotPath(img);
    if (path === img.getAttribute('src')) return;

    // These fixed examples only change theme, never shelf.
    const next = new Image();
    next.src = path;
    try { await next.decode(); } catch { return; }
    if (path !== shotPath(img) || path === img.getAttribute('src')) return;

    const screen = img.parentElement;
    const previous = img.currentSrc;
    img.getAnimations().forEach(animation => animation.cancel());
    screen.style.removeProperty('background-image');
    img.src = path;
    img.alt = description(img.dataset.shot, root.dataset.appTheme);
    if (reducedMotion.matches || !previous) return;
    screen.style.backgroundImage = `url("${previous}")`;
    const fade = img.animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease-in-out' });
    fade.onfinish = () => screen.style.removeProperty('background-image');
  }

  function selectTheme(theme) {
    if (root.dataset.appTheme === theme) return;
    root.dataset.appTheme = theme;
    themeButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.theme === theme));
    screenshots.forEach(showShot);
    showMuralShot();
  }
  themeButtons.forEach(button => button.addEventListener('click', () => selectTheme(button.dataset.theme)));

  /* Run each entrance once. Counts start with the final value in the HTML. */
  function countUp(el) {
    const value = el.textContent;
    const decimals = value.includes('.') ? 1 : 0;
    const start = performance.now();
    const step = time => {
      const progress = Math.min(1, (time - start) / 900);
      el.textContent = (Number(value) * (1 - (1 - progress) ** 4)).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const entrance = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      entrance.unobserve(target);
      target.classList.add('is-in');
      if (!reducedMotion.matches) $$('.count', target).forEach(countUp);
    }
  }, { rootMargin: '60px' });
  $$('.reveal').forEach(el => entrance.observe(el));

  /* Shared artwork for the angled deck, the page edges and the marquee. */
  function cover(id) {
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.fetchPriority = 'low';
    img.src = src(id);
    return img;
  }

  function buildMural(container, shelves, columns = 10) {
    const plane = document.createElement('div');
    plane.className = 'art-plane';
    shelves.forEach((shelf, rowIndex) => {
      const row = document.createElement('div');
      row.className = 'art-row';
      const covers = C[shelf];
      const posters = !['games', 'music'].includes(shelf);
      if (posters) row.classList.add('art-row--posters');
      const count = posters ? Math.ceil(columns * 1.5) : columns;
      for (let i = 0; i < count; i++) {
        const [id] = covers[(i + rowIndex * 3) % covers.length];
        row.append(cover(id));
      }
      plane.append(row);
    });
    container.replaceChildren(plane);
  }
  buildMural($('.hero__mural'), ['film', 'music', 'tv', 'games', 'books']);
  buildMural($('.cta-mural'), ['books', 'tv', 'music', 'film']);
  buildMural($('.dev--pad'), Array(4).fill('tv'), 5);
  buildMural($('.dev--mac'), Array(4).fill('games'), 5);

  /* The tab, queue capture and all five rows share the same shelf key. */
  const shelves = {
    music: {
      title: 'Your albums, in motion.',
      text: 'See the records you’ve saved and press play on the one you’ve put on deck.'
    },
    games: {
      title: 'What will you play next?',
      text: 'Browse the box art for the games in your backlog, from your latest find to that one you still haven’t started.'
    },
    books: {
      title: 'A glimpse of your reading pile.',
      text: 'Flip through the covers on your shelf and put the book you want to open next on deck.'
    },
    film: {
      title: 'Your own cinema marquee.',
      text: 'Put a film on deck and let the posters from the rest of your watchlist drift behind it.'
    },
    tv: {
      title: 'Right where you left off.',
      text: 'Find the shows you’ve started just below the mural, with the next season and episode ready for you.'
    }
  };
  const wall = $('#muralWall');
  const mural = $('#mural');
  const muralShot = $('#muralShot');
  const retry = $('#muralRetry');
  let request = 0;
  async function showMuralShot() {
    const shelf = wall.dataset.shelf;
    const shot = `mural-${shelf}`;
    // The light Games capture has no box art. Use the real dark queue until recaptured.
    const theme = shelf === 'games' ? 'dark' : root.dataset.appTheme;
    const path = `${A}app/${theme}/${shot}.webp`;
    $('#muralPreview').textContent = theme === root.dataset.appTheme ? '' : 'Games preview shown in dark mode.';
    if (muralShot.getAttribute('src') === path && muralShot.complete && muralShot.naturalWidth) return;

    // Never leave a different shelf under the new tab, even on a slow connection.
    const current = ++request;
    retry.hidden = true;
    muralShot.getAnimations().forEach(animation => animation.cancel());
    muralShot.style.visibility = 'hidden';
    muralShot.dataset.shot = shot;
    muralShot.alt = description(shot, theme);
    muralShot.src = path;
    try {
      await muralShot.decode();
    } catch {
      if (current === request) retry.hidden = false;
      return;
    }
    if (current !== request) return;
    muralShot.style.visibility = '';
    if (!reducedMotion.matches) muralShot.animate({ opacity: [0, 1] }, { duration: 200 });
  }
  retry.addEventListener('click', showMuralShot);
  const mtabs = $$('.mural-tabs [role=tab]');
  const motionButton = $('.mural-motion');
  motionButton.addEventListener('click', () => {
    const paused = wall.classList.toggle('is-paused');
    motionButton.title = paused ? 'Resume mural' : 'Pause mural';
    motionButton.setAttribute('aria-label', motionButton.title);
  });

  function selectShelf(shelf) {
    if (wall.dataset.shelf === shelf) return;
    const { title, text } = shelves[shelf];
    const active = mtabs.find(tab => tab.dataset.shelf === shelf);
    selectTab(mtabs, active);
    mural.style.setProperty('--c', `var(--${shelf})`);
    $('#mural-panel').setAttribute('aria-labelledby', active.id);
    $('#muralShelf').textContent = active.textContent;
    $('#muralHeading').textContent = title;
    $('#muralDescription').textContent = text;
    const switching = !!wall.dataset.shelf;
    wall.dataset.shelf = shelf;
    showMuralShot();
    buildMural(wall, Array(5).fill(shelf));
    if (switching && !reducedMotion.matches) wall.animate({ opacity: [0.25, 1] }, { duration: 440 });
  }
  mtabs.forEach(tab => tab.addEventListener('click', () => selectShelf(tab.dataset.shelf)));
  arrowKeys(mtabs);
  $$('.shelf[data-cat]').forEach(link => link.addEventListener('click', () => selectShelf(link.dataset.cat)));
  selectShelf('music');

  function selectTab(tabs, active) {
    tabs.forEach(tab => {
      tab.setAttribute('aria-selected', tab === active);
      tab.tabIndex = tab === active ? 0 : -1;
    });
  }

  function arrowKeys(options, vertical = false) {
    options.forEach((option, index) => option.addEventListener('keydown', event => {
      const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: options.length - 1 };
      if (vertical) Object.assign(keys, { ArrowUp: index - 1, ArrowDown: index + 1 });
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const next = options[(keys[event.key] + options.length) % options.length];
      next.focus();
      next.click();
    }));
  }

  const all = Object.values(C).flat();
  $$('.marquee__track').forEach((track, index) => {
    const items = all.filter((_, i) => i % 2 === index);
    [...items, ...items].forEach(([id]) => track.append(cover(id)));
  });

  // Let the compositor drift the rows only while their section is on screen.
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => target.classList.toggle('is-moving', isIntersecting));
  });
  $$('.mural-wall, .hero__mural, .cta-mural, .marquee').forEach(el => visibility.observe(el));

  /* ---------- spin ---------- */
  const STYLE = { music: 'Record platter', games: 'Arcade carousel', books: 'Flipped stack', film: 'Film gate', tv: 'Channel surf' };
  const VERB = { music: 'album', games: 'game', books: 'book', film: 'film', tv: 'show' };
  const win = $('#spinWindow'), track = $('#spinTrack'), pickEl = $('#spinPick'), styleEl = $('#spinStyle'), btn = $('#spinBtn'), ssec = $('#spin');
  const stabs = $$('.spin-tabs [role=tab]');
  let shelf = 'music';
  let selected = 0;
  let spinning = false;

  function centerOn(index) {
    const card = track.children[index];
    return (win.clientWidth - card.offsetWidth) / 2 - card.offsetLeft;
  }

  function alignSpin() {
    track.style.transform = `translate3d(${centerOn(selected)}px,-50%,0)`;
  }

  function buildSpin() {
    const list = C[shelf];
    track.replaceChildren();
    // One complete copy on either side keeps the edges populated.
    for (let i = 0; i < list.length * 3; i++) {
      const card = document.createElement('div');
      card.className = 'spin-card';
      card.append(cover(list[i % list.length][0]));
      track.append(card);
    }
    win.dataset.shelf = shelf;
    win.setAttribute('aria-labelledby', `spin-${shelf}`);
    ssec.style.setProperty('--c', `var(--${shelf})`);
    styleEl.textContent = STYLE[shelf];
    pickEl.textContent = `Tap spin to pick tonight’s ${VERB[shelf]}`;
    selected = list.length + Math.floor(list.length / 2);
    alignSpin();
  }

  function spin() {
    if (spinning) return;
    const list = C[shelf];
    const choices = list.filter(([, title]) => title);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    const target = list.length + list.indexOf(pick);
    track.children[selected].classList.remove('is-pick');

    const finish = () => {
      selected = target;
      alignSpin();
      spinning = false;
      btn.disabled = false;
      win.classList.remove('is-spinning');
      track.children[selected].classList.add('is-pick');
      pickEl.textContent = `Tonight’s pick · ${pick[1]}`;
      if (!reducedMotion.matches) {
        pickEl.classList.remove('pop');
        win.classList.remove('is-static');
        void pickEl.offsetWidth;
        pickEl.classList.add('pop');
        if (shelf === 'tv') win.classList.add('is-static');
      }
    };
    if (reducedMotion.matches) { finish(); return; }

    spinning = true;
    btn.disabled = true;
    win.classList.add('is-spinning');
    const start = performance.now();
    const from = centerOn(selected);
    const loopStart = centerOn(list.length);
    const loopWidth = centerOn(0) - loopStart;
    const distance = loopWidth * 3 + from - centerOn(target);
    const frame = time => {
      const progress = Math.min(1, (time - start) / 3200);
      if (progress === 1) { finish(); return; }
      const travel = distance * (1 - (1 - progress) ** 4);
      const x = loopStart - ((loopStart - from + travel) % loopWidth);
      track.style.transform = `translate3d(${x}px,-50%,0)`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  stabs.forEach(tab => tab.addEventListener('click', () => {
    if (spinning || tab.dataset.spin === shelf) return;
    selectTab(stabs, tab);
    shelf = tab.dataset.spin;
    buildSpin();
  }));
  arrowKeys(stabs);
  btn.addEventListener('click', spin);
  buildSpin();
  addEventListener('resize', () => { if (!spinning) alignSpin(); });

  /* ---------- score picker ---------- */
  const score = $('#scoreValue');
  const badge = $('.score-badge');
  const ratings = $$('.score-picker button');
  ratings.forEach(button => {
    button.tabIndex = button.getAttribute('aria-checked') === 'true' ? 0 : -1;
    button.addEventListener('click', () => {
      ratings.forEach(option => {
        option.setAttribute('aria-checked', option === button);
        option.tabIndex = option === button ? 0 : -1;
      });
      score.textContent = button.textContent;
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    });
  });
  arrowKeys(ratings, true);

  /* ---------- tilt ---------- */
  if (fine) $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (reducedMotion.matches) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  });
})();
