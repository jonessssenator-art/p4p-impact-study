(() => {
  const root = document.documentElement;
  const sequence = document.querySelector('.sequence');
  const moment = document.querySelector('.moment');
  const panels = moment.querySelectorAll('.moment-panel');
  const momentCopy = moment.querySelectorAll('h2, p');
  const title = document.querySelector('.opening h1');
  const intro = document.querySelector('.intro');
  const film = document.querySelector('.film');
  const pause = document.querySelector('.pause');
  const cue = document.querySelector('.scroll-cue');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let userPaused = false;
  let inView = true;
  let finished = false;
  const clamp = value => Math.max(0, Math.min(1, value));
  function update() {
    frame = 0;
    if (reduce.matches) return;
    const bounds = sequence.getBoundingClientRect();
    const distance = Math.max(1, sequence.offsetHeight - document.querySelector('.stage').offsetHeight);
    const progress = clamp(-bounds.top / distance);
    const enter = clamp((progress - .04) / .78);
    const second = clamp((progress - .10) / .78);
    panels[0].style.transform = `translate3d(0,${100 * (1 - enter)}%,0)`;
    panels[1].style.transform = `translate3d(0,${100 * (1 - second)}%,0)`;
    momentCopy.forEach(node => { node.style.transform = `translate3d(0,${moment.offsetHeight * (1 - enter)}px,0)`; });
    const fade = clamp(1 - progress * 2.3);
    title.style.opacity = fade;
    intro.style.opacity = fade;
    title.style.transform = `translate3d(0,${-progress * 80}px,0)`;
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function play() {
    if (reduce.matches || userPaused || finished || document.hidden || !inView) return;
    if (!film.querySelector('source').src) {
      film.querySelector('source').src = film.querySelector('source').dataset.src;
      film.load();
    }
    film.play().catch(() => { pause.hidden = false; pause.textContent = 'Смотреть'; });
  }
  function configure() {
    root.classList.toggle('motion-ready', !reduce.matches);
    if (reduce.matches) { film.pause(); pause.hidden = true; }
    else { pause.hidden = false; play(); schedule(); }
  }
  pause.addEventListener('click', () => {
    if (finished) { finished = false; film.currentTime = 0; userPaused = false; play(); return; }
    userPaused = !film.paused;
    if (userPaused) film.pause(); else play();
  });
  film.addEventListener('play', () => { pause.textContent = 'Пауза'; pause.setAttribute('aria-label', 'Приостановить видео'); });
  film.addEventListener('pause', () => { pause.textContent = 'Продолжить'; pause.setAttribute('aria-label', 'Продолжить видео'); });
  film.addEventListener('ended', () => { finished = true; pause.textContent = 'Повторить'; pause.setAttribute('aria-label', 'Повторить видео'); });
  film.addEventListener('error', () => { pause.hidden = true; });
  film.querySelector('source').addEventListener('error', () => { pause.hidden = true; });
  cue.addEventListener('click', event => {
    if (reduce.matches) return;
    event.preventDefault();
    const stage = document.querySelector('.stage');
    scrollTo({top: scrollY + sequence.getBoundingClientRect().top + sequence.offsetHeight - stage.offsetHeight, behavior:'smooth'});
  });
  document.addEventListener('visibilitychange', () => { if(document.hidden) film.pause(); else play(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView) play(); else film.pause();
    }).observe(document.querySelector('.stage'));
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  reduce.addEventListener('change', configure);
  configure();
})();
