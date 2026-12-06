(() => {
 const dialog=document.querySelector('.game-choice');if(!dialog||!dialog.showModal)return;
 const tabs=[...dialog.querySelectorAll('[data-game-tab]')],panels=[...dialog.querySelectorAll('[role=tabpanel]')];
 let trigger=null,previousOverflow='';
 function select(mode){tabs.forEach(t=>{const active=t.dataset.gameTab===mode;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;});panels.forEach(p=>p.hidden=p.id!=='choice-'+mode);}
 document.querySelectorAll('[data-game-choice]').forEach(link=>link.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();trigger=link;select(link.dataset.gameChoice);previousOverflow=document.body.style.overflow;dialog.showModal();dialog.scrollTop=0;document.body.style.overflow='hidden';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dialog.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'});
 }));
 tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>select(tab.dataset.gameTab));tab.addEventListener('keydown',e=>{let i;if(e.key==='ArrowRight')i=(index+1)%tabs.length;if(e.key==='ArrowLeft')i=(index+tabs.length-1)%tabs.length;if(e.key==='Home')i=0;if(e.key==='End')i=tabs.length-1;if(i!==undefined){e.preventDefault();select(tabs[i].dataset.gameTab);tabs[i].focus();}});});
 dialog.querySelector('.game-choice__close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
 dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;trigger?.focus({preventScroll:true});});
 const party={
  1:['Можно прийти одному.','Позвоните в клуб и уточните варианты участия без компании. Подбор партнёров и время нужно согласовать заранее.','Обсудить участие без компании'],
  2:['Для парного матча нужна ещё пара.','Падел обычно играют вчетвером. Позовите ещё двоих или уточните у клуба, как организовать игру вашим составом.','Обсудить игру вдвоём'],
  3:['До двух пар - ещё один игрок.','Позовите четвёртого участника или позвоните в клуб, чтобы обсудить подходящий формат.','Обсудить состав компании'],
  4:['Компания в сборе.','Четыре человека - две пары для матча. Выберите удобное время в приложении бронирования. Ракетки и мячи входят в аренду.','Забронировать корт на компанию']
 };
 dialog.querySelectorAll('[name=party-size]').forEach(input=>input.addEventListener('change',()=>{const [title,copy,label]=party[input.value],r=dialog.querySelector('.game-choice__recommendation'),a=dialog.querySelector('[data-party-action]');r.querySelector('h4').textContent=title;r.querySelector('p').textContent=copy;a.textContent=label;a.href=input.value==='4'?'https://app.pound4padel.pro/':'tel:+79628988884';}));
})();
