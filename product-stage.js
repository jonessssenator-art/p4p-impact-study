(() => {
  const scene = document.querySelector('.product-stage');
  if (!scene) return;
  const pin = scene.querySelector('.product-stage__pin');
  const racket = scene.querySelector('.product-stage__racket');
  const kit = scene.querySelector('.product-stage__kit');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lowScreen = matchMedia('(max-height: 620px)');
  let frame = 0;
  let enabled = false;
  const clamp = n => Math.max(0, Math.min(1,n));
  const setAvailable = (element, available) => {
    element.inert = !available;
    if (available) element.removeAttribute('aria-hidden');
    else element.setAttribute('aria-hidden', 'true');
  };
  function render() {
    frame = 0;
    if (!enabled) return;
    const progress = clamp(-scene.getBoundingClientRect().top / Math.max(1,scene.offsetHeight - pin.offsetHeight));
    // Hold the first still life, move one complete spread, then hold the second.
    const travel = clamp((progress - .25) / .46);
    racket.style.transform = `translate3d(${-20 * travel}%,0,0)`;
    kit.style.transform = `translate3d(${100 * (1-travel)}%,0,0)`;
    setAvailable(racket, travel < .5);
    setAvailable(kit, travel >= .5);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function configure() {
    enabled = !reduced.matches && !lowScreen.matches;
    scene.toggleAttribute('data-stage-motion', enabled);
    if (!enabled) {
      racket.style.transform = kit.style.transform = '';
      setAvailable(racket,true);setAvailable(kit,true);
    } else schedule();
  }
  // A keyboard user can browse both products without traversing a scroll scene.
  scene.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !enabled) return;
    enabled = false;
    scene.removeAttribute('data-stage-motion');
    racket.style.transform = kit.style.transform = '';
    setAvailable(racket,true);setAvailable(kit,true);
  });
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  reduced.addEventListener('change',configure);
  lowScreen.addEventListener('change',configure);
  configure();
})();
