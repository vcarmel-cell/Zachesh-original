(() => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  // The hero tag: fill the year row and punch this month + next year (the next inspection).
  const years = document.querySelectorAll('#years span');
  years.forEach((el, i) => { el.textContent = String(year + i); if (i === 1) el.classList.add('hole'); });
  const months = document.querySelectorAll('#months span');
  if (months[month - 1]) months[month - 1].classList.add('hole');

  const tag = document.getElementById('tag');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tag) {
    if (still) {
      tag.classList.add('punched');
    } else {
      // Play the swing + punch when the tag is actually on screen (below the fold on phones).
      const play = () => {
        tag.classList.add('swing');
        setTimeout(() => tag.classList.add('punched'), 1500);
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(); }
        }, { threshold: 0.45 });
        io.observe(tag);
      } else {
        play();
      }
    }
  }

  const y = document.getElementById('year');
  if (y) y.textContent = String(year);

  // Equipment tags: flip front <-> back; hide the face that is turned away.
  document.querySelectorAll('.ptag').forEach((btn) => {
    const front = btn.querySelector('.face--front');
    const back = btn.querySelector('.face--back');
    const sync = () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      front.setAttribute('aria-hidden', open ? 'true' : 'false');
      back.setAttribute('aria-hidden', open ? 'false' : 'true');
    };
    sync();
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
      sync();
    });
  });
  // Certificate gallery: snap-scrolling track, arrows, auto-advance with pause.
  const gal = document.querySelector('.gal');
  if (gal) {
    const track = gal.querySelector('.gal-track');
    const slides = [...track.children];
    const dots = [...gal.querySelectorAll('.gal-dots span')];
    const playBtn = gal.querySelector('.gal-play');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startEdge = (el) => getComputedStyle(track).direction === 'rtl' ? el.getBoundingClientRect().right : el.getBoundingClientRect().left;
    const current = () => {
      const t = startEdge(track);
      let best = 0, d = Infinity;
      slides.forEach((s, i) => { const x = Math.abs(startEdge(s) - t); if (x < d) { d = x; best = i; } });
      return best;
    };
    const perView = () => Math.max(1, Math.round(track.clientWidth / slides[0].getBoundingClientRect().width));
    const lastStart = () => slides.length - perView();
    const goTo = (i) => {
      const n = lastStart();
      i = i > n ? 0 : i < 0 ? n : i;
      track.scrollBy({ left: startEdge(slides[i]) - startEdge(track) });
    };
    const paint = () => {
      const i = current(), pv = perView();
      dots.forEach((d, k) => d.classList.toggle('on', k >= i && k < i + pv));
    };
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener('resize', paint);
    paint();

    gal.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goTo(current() + Number(b.dataset.go))));

    let stopped = reduce, hold = false, visible = false, timer = 0;
    const tick = () => { if (!stopped && !hold && visible && !document.hidden) goTo(current() + 1); };
    const arm = () => { clearInterval(timer); if (!stopped) timer = setInterval(tick, 4500); };
    playBtn.addEventListener('click', () => {
      stopped = !stopped;
      playBtn.setAttribute('aria-pressed', String(stopped));
      playBtn.setAttribute('aria-label', stopped ? 'הפעלת הגלילה האוטומטית' : 'עצירת הגלילה האוטומטית');
      arm();
    });
    gal.addEventListener('pointerenter', () => { hold = true; });
    gal.addEventListener('pointerleave', () => { hold = false; arm(); });
    gal.addEventListener('focusin', () => { hold = true; });
    gal.addEventListener('focusout', (e) => { if (!gal.contains(e.relatedTarget)) { hold = false; arm(); } });
    track.addEventListener('touchstart', () => { hold = true; }, { passive: true });
    track.addEventListener('touchend', () => { setTimeout(() => { hold = false; arm(); }, 2500); }, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(gal);
    arm();
  }
})();
