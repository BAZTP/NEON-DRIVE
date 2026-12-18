const initial={x:0,z:46,y:15.4,yaw:0,pitch:-.098};
const cam={...initial}, input=new Set(), stick={x:0,y:0};
let flying=true,altitude=initial.y,night=0,evening=false,drag=null,thumb=null;
let selectedPlace=1,lastNotice=0,steps=0,moving=false,ready=false;
const stampKey='konoha.paseos.1',visited=new Set();
try{
  const ids=JSON.parse(localStorage.getItem(stampKey));
  if(Array.isArray(ids))for(const id of ids)if(Number.isInteger(id)&&places[id])visited.add(id);
}catch{}
const streetMap=document.createElement('canvas');
streetMap.width=streetMap.height=1000;
function cartography(){
  const g=streetMap.getContext('2d');
  g.save();g.translate(500,500);g.scale(5,5);
  g.fillStyle='#ecd9ab';g.fillRect(-100,-100,200,200);
  g.fillStyle='#b9c681';for(const {x,z,w,d} of parks)g.fillRect(x-w/2,z-d/2,w,d);
  g.fillStyle='#7fb6b3';g.fillRect(-100,15,200,12);
  for(let i=17;i<27;i+=3){
    g.strokeStyle='#a9d3c9';g.lineWidth=.35;g.beginPath();
    for(let x=-100;x<=100;x++)g.lineTo(x,i+sin(x*1.25)*.52);
    g.stroke();
  }
  for(const x of bridges){
    g.fillStyle='#ad5638';const r=x===0?6:3.8;g.fillRect(x-r,14,r*2,14);
    g.fillStyle='#d49053';g.fillRect(x-r+1,14,r*2-2,14);
  }
  g.fillStyle='#bf714a';g.fillRect(lookout.x-lookout.half,lookout.back,2*lookout.half,lookout.foot-lookout.back);
  g.fillStyle='#f7ce96';
  for(let z=lookout.foot;z>lookout.top;z-=2)g.fillRect(lookout.x-3,z,6,.75);
  for(const {x,z,h,pink} of treeDots){
    g.beginPath();g.arc(x,z,h*.32,0,TAU);g.fillStyle=pink?'#db9691':'#78935c';g.fill();
  }
  for(const {x,z,w,d,r} of footprints){
    g.fillStyle=r?'#b96b47':'#c59f73';g.strokeStyle='#84654c';g.lineWidth=.39;g.beginPath();
    if(r)g.arc(x,z,r,0,TAU);else g.rect(x-w/2,z-d/2,w,d);
    g.fill();g.stroke();
  }
  g.strokeStyle='#705133';g.lineWidth=1.2;g.strokeRect(-96,-96,192,192);g.restore();
}
function marker(g,x,z,a,size){
  g.save();g.translate(x,z);g.rotate(a);
  g.beginPath();g.moveTo(0,-size);g.lineTo(.65*size,.75*size);g.lineTo(0,.46*size);g.lineTo(-.65*size,.75*size);
  g.closePath();g.strokeStyle='#fff3cd';g.lineWidth=size*.33;g.stroke();g.fillStyle='#0e4254';g.fill();g.restore();
}
// Distances are measured on the same collision map as the walking camera.
// Build a reverse path tree once per destination, so taking a detour is cheap.
const stride=193, cells=stride*185, toCell=(x,z)=>Math.round(x)+96+(Math.round(z)+92)*stride;
const toPoint=k=>({x:k%stride-96,z:Math.floor(k/stride)-92});
let paths,goal=null,route=[],lastCell=-1;
const parent=new Int32Array(cells);
function planRoute(p){
  const offsets=[-stride,1,stride,-1];
  if(!paths){
    // Give the grid a safety margin around trunks, bridge railings and corners.
    const open=(x,z)=>walkable(x,z,.25);
    paths=new Uint8Array(cells);
    for(let z=-90;z<=91;z++)for(let x=-94;x<=94;x++){
      if(!open(x,z))continue;
      const k=toCell(x,z);
      if(open(x-1,z)&&open(x-.5,z)){paths[k]|=8;paths[k-1]|=2}
      if(open(x,z-1)&&open(x,z-.5)){paths[k]|=1;paths[k-stride]|=4}
    }
  }
  const end=toCell(p.x,p.z),queue=[end];
  parent.fill(-1);parent[end]=end;
  for(let i=0;i<queue.length;i++){
    const k=queue[i];
    for(let j=0;j<4;j++){
      if(!(paths[k]&(1<<j)))continue;
      const next=k+offsets[j];
      if(parent[next]===-1){parent[next]=k;queue.push(next)}
    }
  }
  goal=p;lastCell=-1;
}
function canCross(a,b){
  const n=Math.ceil(hypot(a.x-b.x,a.z-b.z)*4);
  for(let i=1;i<n;i++)if(!walkable(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n),min(.225,i*.069)))return false;
  return true;
}
function stopGuide(){
  goal=null;route=[];$('guideStop').hidden=true;
}
function updateGuide(){
  if(!goal)return;
  if(flying){route=[goal];lastCell=-1}
  else{
    let k=toCell(cam.x,cam.z);
    if(parent[k]===-1||!canCross(cam,toPoint(k))){
      // Find the closest accessible cell along a curved wall.
      let best=Infinity;
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
        const v=toCell(cam.x+i,cam.z+j),q=toPoint(v);
        const d=hypot(cam.x-q.x,cam.z-q.z);
        if(parent[v]>=0&&d<best&&canCross(cam,q)){best=d;k=v}
      }
    }
    if(k!==lastCell||route.length>1&&hypot(route[0].x-cam.x,route[0].z-cam.z)<1){
      lastCell=k;
      const points=[];
      let previousDirection=0;
      while(parent[k]>=0&&parent[k]!==k){
        const direction=parent[k]-k;
        if(direction!==previousDirection)points.push(toPoint(k));
        previousDirection=direction;k=parent[k];
      }
      points.push(goal);
      // A corner can fall between two steps. Aim into the new lane as soon as
      // the first metre is clear, even if the far end is still hidden by a bench.
      if(points.length>1&&hypot(points[0].x-cam.x,points[0].z-cam.z)<.85){
        const a=points[0],b=points[1];
        const fraction=min(1,1.22/hypot(b.x-a.x,b.z-a.z));
        const exit={x:lerp(a.x,b.x,fraction),z:lerp(a.z,b.z,fraction)};
        if(canCross(cam,exit))points[0]=exit;
      }
      route=[];
      let a=cam;
      for(let j=0;j<points.length;j++){
        while(j+1<points.length&&canCross(a,points[j+1]))j++;
        a=points[j];route.push(a);
      }
    }
    if(hypot(cam.x-goal.x,cam.z-goal.z)<3.8){
      const message='Llegaste a '+goal.name;
      stopGuide();notice(message);return;
    }
  }
  let total=0,a=cam;
  for(const b of route){total+=hypot(a.x-b.x,a.z-b.z);a=b}
  const next=route[0];
  $('guideStop').hidden=false;
  $('guideArrow').style.transform='rotate('+(Math.atan2(next.x-cam.x,cam.z-next.z)-cam.yaw)+'rad)';
  $('guideText').textContent=goal.name+' · '+Math.ceil(total)+' m';
}
function tracePath(g){
  if(!goal)return;
  g.save();g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(onStreet().x,onStreet().z);
  for(const p of route)g.lineTo(p.x,p.z);
  g.lineWidth=2.35;g.strokeStyle='#fff3c6';g.stroke();
  g.lineWidth=1.25;g.strokeStyle='#086776';g.stroke();g.restore();
}
$('guide').onclick=()=>{
  $('atlas').close();leaveRoom();
  if(flying)toggleView();
  if(flying)return;
  planRoute(places[selectedPlace]);locationUI();
};
$('guideStop').onclick=()=>{stopGuide();drawMini()};

function drawMini(){
  const g=$('mini').getContext('2d');g.fillStyle='#628555';g.fillRect(0,0,300,300);
  g.save();g.translate(150,150);g.rotate(-cam.yaw);
  g.scale(2.95,2.95);g.translate(-cam.x,-cam.z);g.drawImage(streetMap,-100,-100,200,200);tracePath(g);
  for(const p of places){
    g.fillStyle=visited.has(p.i)?'#276b49':'#c43924';g.beginPath();g.arc(p.x,p.z,3.05,0,TAU);g.fill();
    g.strokeStyle='#ffefd0';g.lineWidth=.77;g.stroke();
  }
  neighborDots(g);g.restore();marker(g,150,150,0,24);
  g.fillStyle='#183b3a';g.font='bold 24px system-ui';g.textAlign='center';g.textBaseline='middle';
  const x=150-sin(cam.yaw)*126,y=150-cos(cam.yaw)*126;
  g.lineWidth=4;g.strokeStyle='#fff4d8';g.strokeText('N',x,y);g.fillText('N',x,y);
}
function drawMap(){
  const g=$('plan').getContext('2d');g.drawImage(streetMap,0,0,760,760);
  g.save();g.translate(380,380);g.scale(3.8,3.8);tracePath(g);g.restore();
  g.textAlign='center';g.textBaseline='middle';
  for(const p of places){
    const X=380+p.x*3.8,Y=380+p.z*3.8, active=p.i===selectedPlace;
    g.beginPath();g.arc(X,Y,active?28:20,0,TAU);
    g.fillStyle=active?'#c73e24':visited.has(p.i)?'#317056':'#443d33';g.fill();
    g.strokeStyle='#fff3d3';g.lineWidth=3;g.stroke();
    g.fillStyle='white';g.font='bold 22px system-ui';g.fillText(p.i+1,X,Y);
  }
  const pos=onStreet();
  const near=places.some(p=>hypot(pos.x-p.x,pos.z-p.z)<8);
  const X=380+pos.x*3.8,Y=380+pos.z*3.8;
  if(near){
    const dy=pos.z>0?-39:39;
    g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y+dy);g.lineWidth=3;g.strokeStyle='#fff1c6';g.stroke();
    marker(g,X,Y+dy,pos.yaw,16);
  }else marker(g,X,Y,pos.yaw,21);
  $('score').textContent='CUADERNO DE VIAJE  /  '+visited.size+' DE '+places.length;
  $('albumCount').textContent='Recuerdos '+memories.size+'/5';
}
function selectPlace(i){
  selectedPlace=i;
  const p=places[i];$('destTitle').textContent=p.name;$('note').textContent=p.note;
  for(const [j,b] of [...$('list').children].entries()){
    b.classList.toggle('visited',visited.has(j));
    b.classList.toggle('found',memories.has(j));
    b.classList.toggle('active',j===i);
    b.setAttribute('aria-pressed',String(j===i));
  }
  const r=roomFor(i);
  $('enterMap').hidden=!r;
  $('enterMap').textContent=r&&r===room?'Volver':'Entrar';
  $('visit').textContent=r?'Viajar':'Viajar aquí →';
  drawMap();
}
for(const p of places){
  const b=document.createElement('button');b.className='indexItem';b.innerHTML='<span>'+(p.i+1)+'</span>'+p.name;
  if(roomFor(p.i)){
    b.classList.add('indoor');
    b.setAttribute('aria-label',p.name+' · Interior visitable');
  }
  b.onclick=()=>selectPlace(p.i);$('list').append(b);
}
function showDialog(id){
  clearInput();
  if(id==='atlas')selectPlace(selectedPlace);
  $(id).showModal();
}
function closestPlace(){
  return places.reduce((best,p)=>hypot(cam.x-p.x,cam.z-p.z)<hypot(cam.x-best.x,cam.z-best.z)?p:best);
}
function locationUI(){
  showNeighbor();visitHud();
  if(room)return;
  updateGuide();
  const p=closestPlace(),d=hypot(cam.x-p.x,cam.z-p.z);
  $('address').textContent=d<10?p.name:cam.z< -52?'Distrito norte':abs(cam.z-21)<7?'Ribera del río':
    cam.z>68?'Muralla sur':abs(cam.x)<18?'Avenida central':cam.x>0?'Barrio oriental':'Barrio occidental';
  if(!flying&&cam.y-floorAt(p.x,p.z)<2.7&&d<5.8&&!visited.has(p.i)){
    visited.add(p.i);
    try{localStorage.setItem(stampKey,JSON.stringify([...visited]))}catch{}
    notice(visited.size===places.length?'¡Cuaderno completo! 10 de 10':p.name+' · Sello '+visited.size+' / 10');
  }
  $('stamps').textContent=visited.size+' / 10 sellos';
  drawMini();
}
function notice(text){
  $('notice').hidden=false;$('notice').textContent=text;lastNotice=performance.now()+2400;
}
function setView(air){
  flying=air;
  $('cameraName').textContent=air?'A pie':'Vista aérea';
  $('fly').setAttribute('aria-label',air?'Bajar a la calle':'Vista aérea');
}
function toggleView(){
  if(room){leaveRoom();return}
  if(flying){
    // When above a building, descend at the closest available patch of street.
    if(!walkable(cam.x,cam.z)){
      let found=false;
      for(let r=1;r<30&&!found;r++)for(let j=0;j<36;j++){
        const x=cam.x+r*sin(j*TAU/36),z=cam.z-r*cos(j*TAU/36);
        if(walkable(x,z)){cam.x=x;cam.z=z;found=true;break}
      }
      if(!found){notice('Acércate a una calle para bajar');return}
    }
    setView(false);cam.y=1.78+floorAt(cam.x,cam.z);cam.pitch=-.035;notice('A pie');
  }else{
    setView(true);altitude=27;cam.pitch=-.51;notice('Vista aérea');
  }
  showNeighbor();
}
function travel(i){
  leaveRoom();
  const p=places[i];
  if(!walkable(p.x,p.z)){notice('El acceso está cerrado');return}
  clearInput();stopGuide();
  Object.assign(cam,{x:p.x,y:1.78+floorAt(p.x,p.z),z:p.z,yaw:p.yaw,pitch:p.pitch});
  setView(false);locationUI();
}
function toggleLight(){
  evening=!evening;$('sun').setAttribute('aria-pressed',String(evening));
  notice(evening?'Atardecer':'Día');
}
function hideUI(){
  $('ui').hidden=!$('ui').hidden;$('restore').hidden=!$('ui').hidden;
  if($('ui').hidden)clearInput();
}
function toggleMap(){
  if($('atlas').open)$('atlas').close();else showDialog('atlas');
}
$('fly').onclick=toggleView;$('sun').onclick=toggleLight;$('miniBtn').onclick=toggleMap;
$('stamps').onclick=()=>room?showAlbum():toggleMap();$('current').onclick=()=>{selectedPlace=room?room.id:closestPlace().i;toggleMap()};
$('helpBtn').onclick=()=>showDialog('help');
$('hide').onclick=$('restore').onclick=hideUI;
$('visit').onclick=()=>{$('atlas').close();travel(selectedPlace)};
$('plan').onclick=e=>{
  const rect=$('plan').getBoundingClientRect();
  for(const p of places){
    const d=hypot((e.clientX-rect.left)*760/rect.width-380-p.x*3.8,(e.clientY-rect.top)*760/rect.height-380-p.z*3.8);
    if(d<32){
      selectPlace(p.i);$('list').children[p.i].scrollIntoView({block:'nearest'});break;
    }
  }
};
for(const b of document.querySelectorAll('.close'))b.onclick=()=>b.closest('dialog').close();
function resetStick(){thumb=null;stick.x=stick.y=0;$('knob').style.transform='none'}
function clearInput(){input.clear();drag=null;resetStick()}
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',clearInput);
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!ready)return;
  const k=e.key.toLowerCase();
  if(talking){
    if(k==='t'&&!e.repeat){e.preventDefault();endChat()}
    return;
  }
  if($('album').open)return;
  if(k==='m'&&!$('help').open){if(!e.repeat)toggleMap();return}
  if($('help').open||$('atlas').open)return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  input.add(k);
  if(e.repeat)return;
  if(k==='t')chat();
  if(k==='f')useAction();
  if(k==='escape'&&room&&!$('ui').hidden){leaveRoom();return}
  if(k==='v')toggleView();
  if(k==='l')toggleLight();
  if(k==='h'||k==='escape'&&$('ui').hidden)hideUI();
  if(k==='r'){leaveRoom();stopGuide();Object.assign(cam,initial);setView(true);altitude=initial.y}
  if(k==='?')showDialog('help');
});
addEventListener('keyup',e=>input.delete(e.key.toLowerCase()));
view.onpointerdown=e=>{
  if(!ready||drag||talking)return;
  view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
};
view.onpointermove=e=>{
  if(drag&&drag.id===e.pointerId){
    const k=e.pointerType==='touch'?.006:.004;
    cam.yaw-=(e.clientX-drag.x)*k;
    cam.pitch=clamp(cam.pitch+(e.clientY-drag.y)*k,-1.42,1.12);
    drag.x=e.clientX;drag.y=e.clientY;
  }
};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
view.onwheel=e=>{
  if(flying&&!room){e.preventDefault();altitude=clamp(altitude+e.deltaY*.043,14,58)}
};
function joystick(e){
  if(thumb!==e.pointerId)return;
  const rect=$('stick').getBoundingClientRect(),r=rect.width*.36;
  const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2,l=max(r,hypot(dx,dy));
  stick.x=dx/l;stick.y=-dy/l;
  $('knob').style.transform='translate('+stick.x*r+'px,'+(-stick.y*r)+'px)';
}
$('stick').onpointerdown=e=>{
  thumb=e.pointerId;$('stick').setPointerCapture(thumb);joystick(e);
};
$('stick').onpointermove=joystick;
$('stick').onlostpointercapture=$('stick').onpointerup=$('stick').onpointercancel=e=>{if(thumb===e.pointerId)resetStick()};
function walk(dt){
  const key=(k,alt)=>Number(input.has(k)||input.has(alt));
  const front=key('w','arrowup')-key('s','arrowdown')+stick.y;
  const side=key('d','arrowright')-key('a','arrowleft')+stick.x;
  cam.yaw+=(key('e')-key('q'))*dt*1.84;
  const speed=(room?2.9:flying?16:5.5)*(input.has('shift')?1.95:1);
  const length=hypot(side,front),k=dt*speed/max(1,length);
  moving=length>.04;
  if(moving){
    const dx=(front*sin(cam.yaw)+side*cos(cam.yaw))*k;
    const dz=(side*sin(cam.yaw)-front*cos(cam.yaw))*k;
    const x=clamp(cam.x+dx,-94,94),z=clamp(cam.z+dz,-90,91);
    if(room){
      if(clearFloor(room,x,cam.z))cam.x=x;
      if(clearFloor(room,cam.x,z))cam.z=z;
      if(abs(cam.x)<.94&&z>=room.d-.42&&dz>0){leaveRoom();return}
    }else{
      if(flying||walkable(x,cam.z))cam.x=x;
      if(flying||walkable(cam.x,z))cam.z=z;
    }
    steps+=k*length*1.8;
  }
  // Above roof level raise the camera enough to clear taller structures.
  let y=room?1.64+(moving?.029*sin(steps):0):flying?altitude:floorAt(cam.x,cam.z)+1.78+(moving?.043*sin(steps):0);
  if(flying&&!room){
    if(abs(cam.x-lookout.x)<lookout.half+4&&cam.z<lookout.foot&&cam.z>lookout.back-5)y=max(y,25);
    if(hypot(cam.x,cam.z+59)<17)y=max(y,31.4);
    for(const b of footprints)if(b.r&&hypot(cam.x-b.x,cam.z-b.z)<b.r+2)y=max(y,24);
  }
  cam.y=lerp(cam.y,y,1-Math.exp(-dt*9));
  night=lerp(night,evening?1:0,1-Math.exp(-dt*3));
}
const petals=Array.from({length:58},()=>[random(),random(),1+random()*3,random()*TAU]);
function drawPetals(){
  const c=$('particles'),g=c.getContext('2d'),w=c.width,h=c.height;
  g.clearRect(0,0,w,h);
  if(room){if(!talking)gleam(g,w,h);return}
  for(const [x,y,size,theta] of petals){
    const a=seconds*(.55+size*.42)+theta;
    const u=((x+seconds*.020*size+.033*sin(a)+cam.yaw*.11)%1+1)%1;
    const v=((y+seconds*.036*size+cam.pitch*.3)%1+1)%1;
    g.beginPath();g.ellipse(u*w,v*h,size*1.44,size*(.16+.44*abs(cos(a))),a,0,TAU);
    g.fillStyle=size>3?'#ffc6d8dc':'#fff5dedb';g.fill();
  }
}
let then=0,lastMap=-200;
function frame(t){
  const elapsed=min(.1,max(0,(t-then)/1000));then=t;
  if(!document.hidden&&!$('atlas').open&&!$('help').open&&!$('album').open){
    seconds+=elapsed;
    if(!talking)for(let dt=elapsed;dt>.000001;dt-=.025)walk(min(.025,dt));
    moveNeighbors(elapsed);
    if(!talking&&t-lastMap>100){locationUI();lastMap=t}
    if(t>=lastNotice)$('notice').hidden=true;
    draw3D(cam,night);drawPetals();
  }
  requestAnimationFrame(frame);
}
function resize(){
  const w=innerWidth,h=innerHeight,k=min(devicePixelRatio||1,1.75,Math.sqrt(2250000/max(1,w*h)));
  const width=Math.round(w*k),height=Math.round(h*k);
  if(view.width===width&&view.height===height&&$('particles').width===w&&$('particles').height===h)return;
  view.width=width;view.height=height;
  $('particles').width=w;$('particles').height=h;
  // Resizing clears the drawing buffer, including while a map or help dialog pauses the loop.
  if(ready){draw3D(cam,night);drawPetals()}
}
addEventListener('resize',resize);
view.addEventListener('webglcontextlost',e=>{e.preventDefault();$('loading').hidden=false;$('status').textContent='Se perdió el contexto gráfico. Recarga el archivo.'});
async function init(){
  resize();
  if(!gl)throw Error('Activa la aceleración gráfica de tu navegador para recorrer la aldea en 3D.');
  village();cartography();buildInteriors();settle();moveNeighbors(0);
  await setupGL();
  locationUI();setView(true);draw3D(cam,night);ready=true;$('loading').hidden=true;
  requestAnimationFrame(frame);
}
