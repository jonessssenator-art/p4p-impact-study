// Axonometric planning symbols. Furniture and heights are illustrative, not specifications.
const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs = {}, text) => { const e = document.createElementNS(NS, tag); for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v); if(text !== undefined) e.textContent=text; return e; };
const project = (x,y,z=0) => [.866*(x-y), .5*(x+y)-z];
const points = a => a.map(p=>project(...p).join(',')).join(' ');
const poly = (p,fill,stroke='none',extra={}) => node('polygon',{points:points(p),fill,stroke,'stroke-width':.055,...extra});
const line = (a,b,color='#dfe8eb',width=.065) => { const p=project(...a),q=project(...b); return node('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':width,'stroke-linecap':'round'}); };
function box(g,x,y,w,h,z,color,base=.16) {
 g.append(poly([[x,y+h,base],[x+w,y+h,base],[x+w,y+h,z],[x,y+h,z]],color),poly([[x+w,y,base],[x+w,y+h,base],[x+w,y+h,z],[x+w,y,z]],color),poly([[x,y+h,base],[x+w,y+h,base],[x+w,y+h,z],[x,y+h,z]],'#172d3a22'),poly([[x+w,y,base],[x+w,y+h,base],[x+w,y+h,z],[x+w,y,z]],'#172d3a3b'),poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color,'#344b5933'));
}
function disc(g,x,y,rx,ry,z,color,stroke='none') { g.append(poly(Array.from({length:20},(_,n)=>{const a=n*Math.PI/10;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry,z]}),color,stroke)); }
function label(g,x,y,z,text,color,size=.7) {const p=project(x,y,z);g.append(node('text',{class:'scene-label',x:p[0],y:p[1],'text-anchor':'middle',fill:color,'font-size':size,'font-weight':650,stroke:color==='#fff'?'#143b65':'#f2f1e8','stroke-width':.18,'stroke-linejoin':'round','paint-order':'stroke','pointer-events':'none'},text));}

function court(g,i,color) {
 const {x,y,w,h}=i;
 const p=(u,v,z=.18)=>w<h?[x+u*w,y+v*h,z]:[x+v*w,y+u*h,z];
 g.append(poly([p(0,0),p(1,0),p(1,1),p(0,1)],color,'#244563',{class:'outline'}));
 // Broad mowing bands remain quiet at an overview scale.
 for(let k=0;k<10;k+=2)g.append(poly([p(0,k/10),p(1,k/10),p(1,(k+1)/10),p(0,(k+1)/10)],'#ffffff08'));
 // FIP 2026: service lines 6.95 m from the net within the 20 x 10 m playing field.
 for(const v of [.25/20.5,3.3/20.5,17.2/20.5,20.25/20.5])g.append(line(p(.25/10.5,v),p(10.25/10.5,v),'#edf3f1',.05));
 for(const u of [.25/10.5,10.25/10.5])g.append(line(p(u,.25/20.5),p(u,20.25/20.5),'#edf3f1',.05));
 g.append(line(p(.5,3.1/20.5),p(.5,17.4/20.5),'#edf3f1',.05));
 // Separate panels, frame caps, and side openings beside the net.
 const panel=(a,b,glass=true)=>{
   g.append(poly([[...a,.2],[...b,.2],[...b,2.8],[...a,2.8]],glass?'#c8e5eb20':'#b9d2d50e','#91aab666'));
   g.append(line([...a,.2],[...a,2.85],'#3d5667',.085),line([...b,.2],[...b,2.85],'#3d5667',.085),line([...a,2.85],[...b,2.85],'#506b7a',.08));
   if(glass)g.append(line([a[0]+(b[0]-a[0])*.18,a[1]+(b[1]-a[1])*.18,.65],[a[0]+(b[0]-a[0])*.42,a[1]+(b[1]-a[1])*.42,2.35],'#e8f6f54d',.06));
   else for(const z of [1,1.8])g.append(line([...a,z],[...b,z],'#708e9b66',.035));
 };
 for(const v of [0,1])for(let k=0;k<4;k++)panel(p(k/4,v).slice(0,2),p((k+1)/4,v).slice(0,2));
 for(const u of [0,1])for(const [a,b]of [[0,.15],[.15,.3],[.3,.45],[.55,.7],[.7,.85],[.85,1]])panel(p(u,a).slice(0,2),p(u,b).slice(0,2),a<.3||a>=.7);
 // Net mesh is bounded geometry, without SVG filters or repeated bitmap assets.
 g.append(poly([p(0,.5,.2),p(1,.5,.2),p(1,.5,1.1),p(0,.5,1.1)],'#18334765'));
 for(let k=0;k<=20;k++)g.append(line(p(k/20,.5,.2),p(k/20,.5,1.1),'#dce5de88',.025));
 for(const z of [.4,.65,.9])g.append(line(p(0,.5,z),p(1,.5,z),'#dce5de88',.025));
 for(const u of [0,1])g.append(line(p(u,.5,.15),p(u,.5,1.22),'#243f50',.13));
 g.append(line(p(0,.5,1.12),p(1,.5,1.12),'#f8f7e9',.11));
}

function room(g,i,color) {
 const {x,y,w,h,type}=i;
 if(type==='column'){box(g,x,y,w,h,3,color);return;}
 g.append(poly([[x,y,.15],[x+w,y,.15],[x+w,y+h,.15],[x,y+h,.15]],color,'#71858d'));
 const s=Math.min(1,w/5,h/4),z=1.4*s;
 if(type!=='parking') {
  g.append(poly([[x,y,.15],[x+w,y,.15],[x+w,y,z],[x,y,z]],'#f6f3e9','#a8b0a8'),poly([[x,y,.15],[x,y+h,.15],[x,y+h,z],[x,y,z]],'#dcded4','#a8b0a8'));
  g.append(line([x,y,z],[x+w,y,z],'#fffdf4',.09),line([x,y,z],[x,y+h,z],'#f2f2e7',.09));
 }
 // Proportional symbols stay inside the room; tiny modules retain the floor only.
 if(w<2||h<2)return;
 const b=(u,v,a,c,top,fill,base=.18)=>box(g,x+w*u,y+h*v,w*a,h*c,.18+top*s,fill,base);
 const l=(u,v,a,c,z,color,width=.055)=>g.append(line([x+w*u,y+h*v,.18+z*s],[x+w*a,y+h*c,.18+z*s],color,width));
 const d=(u,v,a,c,z,color,stroke)=>disc(g,x+w*u,y+h*v,w*a,h*c,.18+z*s,color,stroke);
 const chair=(u,v)=>{b(u,v,.085,.09,.35,'#385956');b(u,v,.085,.018,.67,'#385956');};
 switch(type){
  case 'reception':
   b(.15,.23,.65,.18,.8,'#e8d7b8');b(.15,.23,.16,.36,.8,'#e8d7b8');
   b(.59,.26,.12,.04,1.13,'#233e4b',.18+.8*s);b(.59,.27,.12,.012,1.09,'#7ea8ac',.18+.86*s);
   chair(.42,.1);b(.84,.15,.09,.13,.45,'#dbddc9');d(.885,.215,.06,.075,.65,'#5f7e63');break;
  case 'cafe':
   for(const u of [.28,.7])for(const v of [.3,.68]){chair(u-.04,v-.22);chair(u-.04,v+.14);b(u-.025,v-.025,.05,.05,.65,'#7a8174');d(u,v,.13,.11,.7,'#f0e4cb','#b3a68e');d(u-.035,v,.022,.02,.72,'#fffaf0');}
   break;
  case 'changing':
   for(let k=0;k<5;k++){b(.1+k*.16,.1,.145,.18,1.15,'#ded5c0');l(.21+k*.16,.2,.21+k*.16,.24,.8,'#596d6c',.045);}
   b(.2,.48,.6,.12,.42,'#8e7357');for(const v of [.51,.55])l(.2,v,.8,v,.43,'#cbb697',.04);break;
  case 'gym':
   for(const u of [.12,.4,.68]){b(u,.18,.18,.34,.18,'#344958');b(u+.025,.21,.13,.25,.2,'#213340');b(u,.18,.18,.055,.85,'#8c9b9e');b(u+.04,.19,.1,.025,.98,'#2f4857',.18+.85*s);l(u,.23,u,.45,.65,'#c4cecd',.08);l(u+.18,.23,u+.18,.45,.65,'#c4cecd',.08);}
   b(.18,.72,.55,.08,.28,'#596c74');for(let k=0;k<5;k++){d(.22+k*.11,.75,.027,.035,.36,'#273f4e');}break;
  case 'wc':
   for(const u of [.08,.39,.7]){b(u,.08,.015,.44,1,'#eaece3');b(u+.04,.13,.13,.08,.5,'#f9fbf5');d(u+.105,.31,.075,.1,.36,'#f9fbf5','#bccac5');d(u+.105,.31,.037,.052,.37,'#9fbbb9');l(u+.02,.52,u+.23,.52,.9,'#f0f4ec',.07);}
   b(.18,.7,.62,.16,.65,'#e6e9df');for(const u of [.32,.66]){d(u,.78,.085,.055,.67,'#a8bfbc');l(u,.71,u,.74,.82,'#506d78',.065);}break;
  case 'pilates':
   for(const u of [.15,.55])for(const v of [.15,.53]){b(u,v,.26,.28,.035,'#d9c5de');l(u+.035,v+.03,u+.225,v+.03,.045,'#b49aba',.04);d(u+.2,v+.23,.035,.025,.12,'#8f809d');}break;
  case 'sauna':
   b(.08,.08,.83,.17,.75,'#ceaa78');b(.08,.27,.83,.16,.38,'#ddbb89');b(.08,.45,.18,.34,.38,'#ddbb89');
   for(const v of [.12,.17,.22])l(.1,v,.89,v,.76,'#a68154',.035);
   for(const v of [.3,.35,.4])l(.1,v,.89,v,.39,'#b18f64',.035);
   b(.72,.64,.17,.2,.65,'#59635f');for(const u of [.76,.83])for(const v of [.7,.78])d(u,v,.04,.035,.69,'#a0a69a');break;
  case 'storage':
   for(const v of [.13,.53]){b(.08,v,.83,.2,.85,'#727f7c');for(let k=0;k<4;k++){b(.12+k*.2,v+.02,.15,.15,1.08,'#d5b891',.18+.85*s);b(.12+k*.2,v+.025,.15,.02,1.09,'#e4d4af',.18+1.06*s);}}
   break;
  case 'prayer':
   for(const u of [.16,.57])for(const v of [.13,.49]){b(u,v,.27,.3,.015,'#e6e9d5');g.append(poly([[x+w*(u+.04),y+h*(v+.26),.21],[x+w*(u+.04),y+h*(v+.1),.21],[x+w*(u+.135),y+h*(v+.045),.21],[x+w*(u+.23),y+h*(v+.1),.21],[x+w*(u+.23),y+h*(v+.26),.21]],'none','#82977a',{'stroke-width':.045}));}break;
  case 'parking':
   for(const u of [.06,.36,.66]){l(u,.12,u,.86,.015,'#eceddd',.07);l(u,.12,u+.27,.12,.015,'#eceddd',.07);b(u+.06,.26,.16,.43,.34,'#d5dfe0');b(u+.07,.36,.14,.2,.54,'#526b79');b(u+.08,.39,.12,.12,.57,'#b8d0d5');for(const v of [.33,.62]){b(u+.045,v,.025,.07,.16,'#293c45');b(u+.21,v,.025,.07,.16,'#293c45');}}break;
 }
}

export function renderVolume(svg,state,{selected,invalid,definition,name,onSelect,zoom=1}) {
 svg.replaceChildren();svg.classList.add('volume');const pad=6,minX=-state.depth*.866-pad,maxX=state.width*.866+pad,totalY=(state.width+state.depth)*.5;
 const vw=(maxX-minX)/zoom,vh=(totalY+pad*2)/zoom;svg.setAttribute('viewBox',`${(minX+maxX)/2-vw/2} ${totalY/2-vh/2-2} ${vw} ${vh}`);
 box(svg,0,0,state.width,state.depth,.12,'#f4f3ed',-.5);
 for(let x=5;x<state.width;x+=5)svg.append(line([x,0,.13],[x,state.depth,.13],'#d6ded7',.035));
 for(let y=5;y<state.depth;y+=5)svg.append(line([0,y,.13],[state.width,y,.13],'#d6ded7',.035));
 const items=[...state.items].sort((a,b)=>(a.x+a.y+a.w+a.h)-(b.x+b.y+b.w+b.h));
 for(const i of items){const d=definition(i.type),g=node('g',{class:`item ${selected===i.id?'selected':''} ${invalid.has(i.id)?'invalid':''}`,'data-id':i.id,tabindex:0,role:'button','aria-label':name(i),'aria-pressed':selected===i.id});
  g.append(node('title',{},name(i)));
  if(i.type==='court')court(g,i,d.color);else room(g,i,d.color);
  if(i.type!=='court'){const z=i.type==='column'?3:.18;g.append(poly([[i.x,i.y,z],[i.x+i.w,i.y,z],[i.x+i.w,i.y+i.h,z],[i.x,i.y+i.h,z]],'none','#627b83',{class:'outline','pointer-events':'none'}));}
  if(i.w>=3&&i.h>=3)label(g,i.x+i.w/2,i.y+i.h*.88,.25,name(i),i.type==='court'?'#fff':'#203442',i.type==='court'?.8:.65);
  g.onclick=()=>onSelect(i.id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(i.id)}};svg.append(g);
 }
 const dim=project(state.width/2,state.depth+3);svg.append(node('text',{x:dim[0],y:dim[1],'text-anchor':'middle',fill:'#566f78','font-size':.9},`${state.width.toLocaleString('ru-RU',{maximumFractionDigits:1})} м`));
 if(!items.length){const p=project(state.width/2,state.depth/2);svg.append(node('text',{x:p[0],y:p[1],'text-anchor':'middle',fill:'#365361','font-size':1},'Добавьте первый корт'));}
}
export function moduleIcon(type) {
 const svg=node('svg',{viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':1.3,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});
 const paths={
 court:['M7 3H25V29H7Z','M7 16H25M7 9H25M7 23H25M16 9V23'],
 prayer:['M7 3H25V29H7Z','M11 24V14Q11 9 16 7Q21 9 21 14V24M7 6H25M7 26H25'],
 cafe:['M8 8H23V19Q23 25 16 25Q8 25 8 19Z','M23 10H25Q30 14 24 18M5 28H27M12 3V5M19 3V5'],
 changing:['M5 4H27V28H5ZM16 4V28M12 13V18M20 13V18M9 8H12M20 8H23'],
 gym:['M3 11V21M7 7V25M7 16H25M25 7V25M29 11V21'],
 reception:['M4 14H28V27H4ZM7 10H18V14M22 6V14M19 6H25'],
 wc:['M9 4H23V12H9ZM9 12H23V17Q23 24 16 24Q9 24 9 17ZM12 24V28H20V24','M12 16Q16 20 20 16'],
 storage:['M5 4V28M27 4V28M5 13H27M5 26H27M8 6H15V13H8ZM18 5H24V13H18ZM9 18H22V26H9ZM14 18V21H18V18'],
 sauna:['M5 16H27V21H5ZM8 21V28M24 21V28M8 7Q5 10 8 13M16 3Q12 7 16 11M24 7Q21 10 24 13'],
 pilates:['M5 7H24Q29 7 29 12V25H9Q4 25 4 20V10Q4 7 8 7','M9 25V12Q9 7 5 7M13 11H24M13 16H24M13 21H24'],
 parking:['M5 12L8 5H24L27 12V24H5ZM5 12H27M8 17H12M20 17H24M8 24V28M24 24V28'],
 column:['M10 5L17 2L24 6V26L17 30L10 26ZM10 5L17 9L24 6M17 9V30']
 };
 for(const d of paths[type]||paths.storage)svg.append(node('path',{d}));return svg;
}
