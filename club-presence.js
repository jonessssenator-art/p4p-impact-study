(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.home-page .hero');
  const heroPhoto=hero?.querySelector('.hero-photo');
  const scenes=[...document.querySelectorAll('.club-main-photo,.club-editorial-gallery button,.home-women .teaser-photo,.women-lead')];
  let frame=0;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function paint(){
    frame=0;
    const still=reduce.matches||document.documentElement.dataset.input==='keyboard';
    if(heroPhoto){const r=hero.getBoundingClientRect();heroPhoto.style.transform=still?'':`scale(${1.035-.035*clamp(-r.top/(r.height*.7))})`;}
    scenes.forEach((scene,i)=>{
      if(still){scene.style.clipPath='';scene.style.transform='';return;}
      const r=scene.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight+80)return;
      const p=clamp((innerHeight-r.top)/(innerHeight*.58));
      const inset=(1-p)*(innerWidth>650?7:2);
      scene.style.clipPath=`inset(0 ${inset}% 0 ${inset}% round 4px)`;
    });
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
  reduce.addEventListener('change',schedule);document.addEventListener('keydown',schedule);
  document.fonts.ready.then(schedule);schedule();
})();
