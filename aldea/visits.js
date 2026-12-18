// Indoor positions are local to the room. Keep the street camera and active route
// separate so that a side visit never moves the route marker or restarts a walk.
const memoryKey='konoha.recuerdos.1',memories=new Set();
try{
  const saved=JSON.parse(localStorage.getItem(memoryKey));
  if(Array.isArray(saved))for(const id of saved)if(roomFor(id))memories.add(id);
}catch{}
let returnSpot=null;
const onStreet=()=>returnSpot||cam;
function nearEntrance(){
  if(flying||room)return null;
  for(const r of rooms){
    const p=places[r.id],dx=r.x-p.x,dz=r.z-p.z;
    const t=clamp(((cam.x-p.x)*dx+(cam.z-p.z)*dz)/(dx*dx+dz*dz),0,1);
    if(hypot(cam.x-p.x-t*dx,cam.z-p.z-t*dz)<(t===0?4.12:3.3))return r;
  }
  return null;
}
function toggleDoorButton(){
  $('fly').hidden=!!room;$('leave').hidden=!room;
  $('miniLabel').textContent=room?'PLANO':'MAPA';
  $('guideStop').hidden=!!room||!goal;
  $('notice').hidden=true;lastNotice=0;
}
function enterRoom(r){
  if(!r||room===r)return;
  clearInput();
  selectedPlace=r.id;
  returnSpot={...cam};
  room=r;
  Object.assign(cam,{x:0,z:r.d-.82,y:1.64,yaw:0,pitch:r.id===1?.006:-.054});
  toggleDoorButton();locationUI();
}
function leaveRoom(){
  if(!room)return;
  clearInput();
  Object.assign(cam,returnSpot);room=null;returnSpot=null;
  toggleDoorButton();locationUI();
}
function canCollect(){
  return room&&!memories.has(room.id)&&hypot(cam.x-room.tx,cam.z-room.tz)<1.83;
}
function useAction(){
  if(!room){
    const r=nearEntrance();
    if(r)enterRoom(r);
    return;
  }
  if(!canCollect()){
    if(!memories.has(room.id))notice(room.clue);
    else showAlbum();
    return;
  }
  memories.add(room.id);
  try{localStorage.setItem(memoryKey,JSON.stringify([...memories]))}catch{}
  locationUI();
  notice(memories.size===rooms.length?'¡Colección completa! 5 de 5':room.item+' · '+memories.size+' de 5');
}
$('action').onclick=useAction;$('leave').onclick=leaveRoom;
$('enterMap').onclick=()=>{
  const r=roomFor(selectedPlace);
  $('atlas').close();
  if(!r||r===room)return;
  if(nearEntrance()!==r)travel(r.id);
  enterRoom(r);
};
function visitHud(){
  const r=room||nearEntrance();
  const btn=$('action');
  btn.hidden=!r;
  if(!r)return;
  btn.classList.toggle('hint',!!room&&!canCollect());
  const label=!room?'Entrar · '+places[r.id].name:memories.has(r.id)?'Ver colección':
    canCollect()?'Recoger recuerdo':'Ver pista';
  if($('actionText').textContent!==label)$('actionText').textContent=label;
  if(!room)return;
  $('address').textContent=r.title;
  $('stamps').textContent=memories.size+' / 5 recuerdos';
  drawFloorPlan(r);
}
function drawFloorPlan(r){
  const g=$('mini').getContext('2d');
  g.fillStyle='#224749';g.fillRect(0,0,300,300);
  g.save();g.translate(150,150);
  const k=101/max(r.w,r.d);
  g.scale(k,k);g.lineWidth=.16;g.strokeStyle='#ffe8ae';g.fillStyle='#f2daa8';
  g.fillRect(-r.w,-r.d,2*r.w,2*r.d);g.strokeRect(-r.w,-r.d,2*r.w,2*r.d);
  for(const {x,z,a,b} of r.obstacles){
    g.fillStyle=r.id===6&&a>7?'#57a6af':'#b88152';g.fillRect(x-a/2,z-b/2,a,b);
  }
  g.fillStyle='#c63e26';g.fillRect(-1.1,r.d-.19,2.2,.46);
  g.restore();
  marker(g,150+cam.x*k,150+cam.z*k,cam.yaw,19);
  if(!memories.has(r.id)){
    g.save();g.translate(150+r.tx*k,150+r.tz*k);g.rotate(PI/4);
    g.fillStyle='#ffc745';g.strokeStyle='#7e391f';g.lineWidth=4;
    g.fillRect(-8,-8,16,16);g.strokeRect(-8,-8,16,16);g.restore();
  }
}
// A small glint above the actual 3D charm. Use the same lens as the main camera.
function gleam(g,w,h){
  if(memories.has(room.id)||$('ui').hidden)return;
  const x=room.tx-cam.x,y=room.ty+.91-cam.y,z=room.tz-cam.z;
  const f=x*sin(cam.yaw)-z*cos(cam.yaw),depth=f*cos(cam.pitch)+y*sin(cam.pitch);
  if(depth<.27)return;
  const k=h*.5/(depth*Math.tan((w<h?73:61)*PI/360));
  const u=w*.5+(x*cos(cam.yaw)+z*sin(cam.yaw))*k;
  const v=h*.5-(y*cos(cam.pitch)-f*sin(cam.pitch))*k+sin(seconds*2.8)*3;
  g.save();g.translate(u,v);g.rotate(PI/4);
  g.fillStyle='#ffd368';g.strokeStyle='#743119';g.lineWidth=1.5;
  g.shadowBlur=14;g.shadowColor='#fff1a4';
  g.fillRect(-6,-6,12,12);g.strokeRect(-6,-6,12,12);
  g.fillStyle='white';g.fillRect(-2,-2,4,4);g.restore();
}
const keepsakeDescription={
  1:['茶','Una taza de té para acompañar el primer ramen del día.'],
  2:['火','La marca que cierra los pergaminos antes de partir de misión.'],
  4:['忍','Un mapa de la aldea dibujado desde el pupitre de la Academia.'],
  5:['葉','Una pequeña hoja que recuerda el sonido de la campana entre los cedros.'],
  6:['湯','Una flor que se abre con el vapor del agua de la montaña.']
};
function showAlbum(){
  $('albumScore').textContent=memories.size===rooms.length?'COLECCIÓN COMPLETA':memories.size+' DE '+rooms.length+' ENCONTRADOS';
  $('keepsakes').replaceChildren();
  for(const r of rooms){
    const [symbol,detail]=keepsakeDescription[r.id],found=memories.has(r.id);
    const card=document.createElement('button');
    card.className='gift'+(found?' collected':'');
    const title=found?r.item:places[r.id].name;
    card.innerHTML='<span class="stamp" aria-hidden="true">'+(found?symbol:'?')+'</span><span><b>'+title+'</b><small>'+(found?detail:r.clue)+'</small></span><span>Mapa →</span>';
    card.setAttribute('aria-label',title+' · '+(found?'Recogido':'Pendiente')+' · Ver en el mapa');
    card.onclick=()=>{
      $('album').close();
      selectedPlace=r.id;
      if($('atlas').open)selectPlace(r.id);else showDialog('atlas');
      $('list').children[r.id].scrollIntoView({block:'nearest'});
    };
    $('keepsakes').append(card);
  }
  showDialog('album');
}
$('openAlbum').onclick=showAlbum;
init().catch(e=>{console.error(e);$('status').textContent='No se pudo abrir la aldea. '+e.message});
