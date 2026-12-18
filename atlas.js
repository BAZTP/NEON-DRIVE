// Map is north-up. The chase minimap uses the same street data but rotates.
const mapOrigin=[380,586];
function mapDestination(event){
  const canvas=event.currentTarget, bounds=canvas.getBoundingClientRect();
  const x=mapOrigin[0]-(event.clientX-bounds.left)*canvas.width/bounds.width;
  const z=mapOrigin[1]-(event.clientY-bounds.top)*canvas.height/bounds.height;
  return NightCity.destination(x,z);
}
function drawGuidance(ctx,car,plan,width){
  ctx.strokeStyle='#ffda75';ctx.lineWidth=width;
  ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(car.x,car.z);
  for(const p of plan.points)ctx.lineTo(...p);
  ctx.stroke();
}
function drawAtlas(canvas,car,path,point,plan) {
  const ctx=canvas.getContext('2d'), world=NightCity;
  const [x0,z0]=mapOrigin;
  const xy=(x,z)=>[x0-x,z0-z];
  ctx.fillStyle='#06101c';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.translate(x0,z0);ctx.scale(-1,-1);
  world.drawWater(ctx);
  world.drawStreets(ctx,17,'#426072');
  world.drawStreets(ctx,13,'#1d3547');
  for(const x of world.bridges){
    ctx.fillStyle='#479fb4';
    ctx.fillRect(x-3,world.shore,6,world.quay-world.shore);
  }
  if(path && point<path.length){
    ctx.beginPath();ctx.moveTo(...path[point]);
    for(let i=point+1;i<path.length;i++)ctx.lineTo(...path[i]);
    ctx.strokeStyle='#ffcb55aa';ctx.lineWidth=5;ctx.stroke();
  }
  if(plan)drawGuidance(ctx,car,plan,7);
  ctx.restore();
  ctx.textAlign='center';ctx.textBaseline='middle';
  function label(text,x,z,color='#bdd3df',size=20) {
    ctx.font='italic 900 '+size+'px system-ui';
    ctx.strokeStyle='#06101c';ctx.lineWidth=7;ctx.lineJoin='round';
    ctx.strokeText(text,...xy(x,z));
    ctx.fillStyle=color;ctx.fillText(text,...xy(x,z));
  }
  label('BAHÍA AURORA',0,481,'#68fae7',26);
  label('SKYLINE',0,188);
  label('INDUSTRIAL',211,36);
  label('CENTRO',0,36);
  label('PUERTO',-211,36);
  label('DISTRITO NEÓN',0,-185);
  label('▲  N',-320,553,'white',19);
  for(const [x,z] of world.repairs) {
    const [u,v]=xy(x,z);
    ctx.fillStyle='#031c28';ctx.fillRect(u-13,v-13,26,26);
    ctx.fillStyle='#66fcbc';ctx.fillRect(u-10,v-3,20,6);ctx.fillRect(u-3,v-10,6,20);
  }
  if(path)for(let i=path.length-1;i>=point;i--){
    const [u,v]=xy(...path[i]);
    // On a loop the finish shares a junction with the first gate.
    if(i>point && path.slice(point,i).some(([x,z])=>x===path[i][0]&&z===path[i][1])){
      label('META',path[i][0]+45,path[i][1]-29,'#ffdd72',16);
      continue;
    }
    ctx.beginPath();ctx.arc(u,v,i===point?18:14,0,Math.PI*2);
    ctx.fillStyle=i===point?'#ffdd72':'#221f18';ctx.fill();
    ctx.strokeStyle='#ffdd72';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=i===point?'#141b21':'#ffdd72';ctx.font='bold 19px system-ui';ctx.fillText(i+1,u,v);
  }
  if(!path&&plan){
    const [u,v]=xy(...plan.points.at(-1));
    ctx.beginPath();ctx.arc(u,v,18,0,Math.PI*2);
    ctx.strokeStyle='#ffda75';ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(u,v,5,0,Math.PI*2);ctx.fillStyle='#ffda75';ctx.fill();
  }
  ctx.save();ctx.translate(...xy(car.x,car.z));ctx.rotate(-car.a);
  ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(14,15);ctx.lineTo(0,9);ctx.lineTo(-14,15);ctx.closePath();
  ctx.strokeStyle='#00151b';ctx.lineWidth=6;ctx.stroke();ctx.fillStyle='#52fcff';ctx.fill();ctx.restore();
}
