(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const opening=document.querySelector('.rally-opening');if(!opening)return;
 const stage=opening.querySelector('.rally-stage'),portrait=opening.querySelector('.rally-portrait'),photo=portrait.querySelector('img'),community=opening.querySelector('.rally-community'),title=[...opening.querySelectorAll('.rally-title>span')],clubTitle=opening.querySelector('.rally-club-title'),choices=opening.querySelector('.rally-choices');
 const clamp=x=>Math.min(1,Math.max(0,x)),ramp=(x,a,b)=>clamp((x-a)/(b-a)),smooth=x=>x*x*(3-2*x);
 let frame=0;
 function render(){frame=0;if(reduce.matches)return;
  const rect=opening.getBoundingClientRect(),distance=opening.offsetHeight-stage.offsetHeight;
  const p=clamp(-rect.top/Math.max(1,distance)),open=smooth(ramp(p,.03,.42)),wipe=smooth(ramp(p,.5,.82)),finish=smooth(ramp(p,.76,.94));
  const mobile=innerWidth<=650;
  portrait.style.clipPath=`inset(${(mobile?32:36)*(1-open)}% ${(mobile?0:6)*(1-open)}% ${(mobile?35:30)*(1-open)}% ${(mobile?0:6)*(1-open)}%)`;
  photo.style.transform=`translate3d(0,${(1-open)*innerHeight*(mobile?.23:.26)}px,0) scale(${1.04-.04*open})`;
  title[0].style.transform=`translate3d(0,${-open*innerHeight*.65}px,0)`;title[0].style.opacity=String(1-ramp(open,.75,1));
  title[1].style.transform=`translate3d(0,${open*innerHeight*.55}px,0)`;title[1].style.opacity=String(1-ramp(open,.75,1));
  choices.style.opacity=String(1-ramp(p,0,.2));choices.inert=p>.2;
  community.style.clipPath=`inset(0 0 0 ${100*(1-wipe)}%)`;
  clubTitle.style.opacity=String(finish);clubTitle.style.transform=`translate3d(0,${40*(1-finish)}px,0)`;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render);}
 function configure(){document.documentElement.classList.toggle('kinetic-ready',!reduce.matches);if(reduce.matches){[portrait,photo,community,...title,clubTitle,choices].forEach(el=>{el.style.transform='';el.style.opacity='';el.style.clipPath='';});choices.inert=false;}else schedule();}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduce.addEventListener('change',configure);
 opening.addEventListener('focusin',e=>{if(choices.contains(e.target)&&!reduce.matches){scrollTo({top:opening.offsetTop,behavior:'instant'});schedule();}});
 configure();document.fonts.ready.then(schedule);
})();
