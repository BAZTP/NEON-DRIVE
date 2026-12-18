// Only offer a conversation to someone visible in front of the visitor.
function findNeighbor(){
  let pick=null,best=Infinity;
  if(flying||talking)return null;
  for(const p of villagers){
    if(p.area!==(room?.id||0))continue;
    const x=p.x-cam.x,z=p.z-cam.z,d=hypot(x,z);
    if(d<.4||d>(room?5.95:5.45)||abs(cam.y-floorUnder(p)-1.62)>1.14)continue;
    const ahead=x*sin(cam.yaw)-z*cos(cam.yaw),across=x*cos(cam.yaw)+z*sin(cam.yaw);
    const half=innerWidth<innerHeight?.741:.588;
    if(ahead<=0||abs(across)>ahead*half*innerWidth/innerHeight+.25)continue;
    if(!room&&!canCross(cam,p))continue;
    const cost=d+.74*abs(across);
    if(cost<best){best=cost;pick=p}
  }
  return pick;
}
function showNeighbor(){
  nearby=findNeighbor();
  $('speak').hidden=!nearby;
  if(nearby)$('speakName').textContent='Hablar con '+nearby.name;
}
function neighborDots(g){
  for(const p of villagers){
    if(p.area||hypot(p.x-cam.x,p.z-cam.z)>51)continue;
    g.beginPath();g.arc(p.x,p.z,p===nearby?2.15:1.29,0,TAU);
    g.fillStyle=p===nearby?'#db4323':'#156a7f';g.fill();
    g.lineWidth=.58;g.strokeStyle='#fff5cd';g.stroke();
  }
}
let savedLook,chatZoom=1;
function chat(){
  if(talking||$('ui').hidden)return;
  const p=findNeighbor();if(!p)return;
  clearInput();talking=p;savedLook={pitch:cam.pitch,yaw:cam.yaw};
  const distance=hypot(p.x-cam.x,p.z-cam.z);
  cam.yaw=Math.atan2(p.x-cam.x,cam.z-p.z);
  chatZoom=clamp(distance/1.64,1,4);
  cam.pitch=clamp(Math.atan2(floorUnder(p)+1.5*p.scale-cam.y,distance)-.208/chatZoom,-.95,.55);
  p.angle=Math.atan2(cam.x-p.x,cam.z-p.z);p.pace=0;
  $('speaker').textContent=p.name;
  $('job').textContent=p.trade;
  $('message').textContent=p.hint;
  $('ask').textContent=room?'Ver pista':'Guiarme · '+places[p.destination].name;
  $('dialogue').showModal();
}
function endChat(){
  if(!talking)return;
  Object.assign(cam,savedLook);talking=null;chatZoom=1;
  $('dialogue').close();clearInput();showNeighbor();
}
$('speak').onclick=chat;$('goodbye').onclick=endChat;
$('dialogue').oncancel=e=>{e.preventDefault();endChat()};
$('ask').onclick=()=>{
  const goalId=talking.destination;
  endChat();
  if(room){notice(memories.has(room.id)?'Ya guardaste este recuerdo.':room.clue);return}
  selectedPlace=goalId;planRoute(places[goalId]);locationUI();
};
