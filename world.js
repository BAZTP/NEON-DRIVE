// Coordinates are in metres. Positive Z runs north, positive X runs west.
const NightCity = (() => {
  const step=74, radius=4, shore=step*radius, quay=shore+2*step, north=quay+step;
  const bridges=[-3*step,0,3*step];
  const repairs=[[0,0],[222,0],[-222,0],[0,222],[0,-222],[-74,north]];
  const streets=[];
  for(let x=-shore;x<=shore;x+=step){
    streets.push([x,-shore,x,shore],[-shore,x,shore,x],[x,quay,x,north]);
  }
  for(const x of bridges)streets.push([x,shore,x,quay]);
  for(const z of [quay,north])streets.push([-shore,z,shore,z]);

  // Split both banks into one-block links. The three longer bridge links
  // have no junction in the middle of the water.
  const junctions=new Map(), links=[];
  function junction(x,z){
    const id=x+','+z;
    if(!junctions.has(id))junctions.set(id,{x,z,neighbors:[]});
    return junctions.get(id);
  }
  for(const [x,z,u,v] of streets){
    const sections=z===shore&&v===quay ? 1 : (Math.abs(x-u)+Math.abs(z-v))/step;
    let a=junction(x,z);
    for(let i=1;i<=sections;i++){
      const b=junction(x+(u-x)*i/sections,z+(v-z)*i/sections);
      const length=Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
      links.push({a,b,length});
      a.neighbors.push({node:b,length});
      b.neighbors.push({node:a,length});
      a=b;
    }
  }
  function destination(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>shore+12||
       z< -shore-12||z>north+12||(z>shore+12&&z<quay-12))return null;
    const node=junctions.get(Math.round(x/step)*step+','+Math.round(z/step)*step);
    return node ? [node.x,node.z] : null;
  }

  // Cache distances for the active destination. While driving, only the
  // projection onto the current street changes, even when the driver turns.
  let lastGoal=null, distances, next;
  function directions(x,z,goal){
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Array.isArray(goal)||
       goal.length!==2||!goal.every(Number.isFinite))return null;
    const end=junctions.get(goal.join(','));
    if(!end)return null;
    if(lastGoal!==end){
      lastGoal=end;
      distances=new Map([[end,0]]);
      next=new Map();
      const queue=[end];
      while(queue.length){
        queue.sort((a,b)=>distances.get(b)-distances.get(a));
        const node=queue.pop();
        for(const edge of node.neighbors){
          const cost=distances.get(node)+edge.length;
          if(cost>=(distances.get(edge.node)??Infinity))continue;
          distances.set(edge.node,cost);
          next.set(edge.node,node);
          queue.push(edge.node);
        }
      }
    }
    let closest=Infinity, distance=Infinity, start=null;
    for(const {a,b,length} of links){
      const px=Math.max(a.x,Math.min(b.x,x)), pz=Math.max(a.z,Math.min(b.z,z));
      const offset=Math.hypot(px-x,pz-z);
      if(offset>closest)continue;
      const along=Math.abs(px-a.x)+Math.abs(pz-a.z);
      const viaA=along+distances.get(a),viaB=length-along+distances.get(b);
      const best=Math.min(viaA,viaB);
      if(offset===closest&&best>=distance)continue;
      closest=offset;
      distance=best;
      start=viaA<=viaB?a:b;
    }
    if(!Number.isFinite(distance))return null;
    const points=[];
    for(let current=start;current;current=next.get(current)){
      const after=next.get(current);
      if(after){
        if(Math.hypot(x-current.x,z-current.z)<8)continue;
        const [px,pz]=points.at(-1)||[x,z];
        // Omit intermediate straight-on junctions, including on a lane offset.
        if((after.x===current.x&&Math.abs(px-current.x)<=9)||
           (after.z===current.z&&Math.abs(pz-current.z)<=9))continue;
      }
      points.push([current.x,current.z]);
    }
    return {points,distance:Math.round(distance+closest)};
  }

  const classic=[[0,74],[74,74],[74,148],[-74,148],[-74,0],[-148,0],[-148,-74],[0,-74]];
  const routes={
    race:classic,versus:classic,
    long:[[0,148],[222,148],[222,296],[-148,296],[-148,74],[-296,74],[-296,-222],[0,-222],[0,-74]],
    sprint:[[0,74],[0,222],[148,222],[148,0],[222,0]],
    aurora:[[0,quay],[74,quay],[74,north],[222,north],[222,shore],[-222,shore],[-222,north],[0,north],[0,quay]]
  };
  const startZ=mode=>mode==='aurora'?shore+2:-28;
  function district(x,z){
    if(z>=quay-10)return 'BAHÍA AURORA';
    if(z>shore+10)return 'PUENTES DE AURORA';
    return x>148?'INDUSTRIAL':x< -148?'PUERTO':z>148?'SKYLINE':z< -148?'DISTRITO NEÓN':'CENTRO';
  }
  function blocked(x,z,buildings){
    if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>shore+9||z< -shore-9||z>north+9)return true;
    if(z>shore+9 && z<quay-9)return !bridges.some(b=>Math.abs(x-b)<=8.7);
    if(Math.abs(x-Math.round(x/step)*step)<=9||Math.abs(z-Math.round(z/step)*step)<=9)return false;
    return buildings.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.l);
  }
  // Every checkpoint pair must be connected by a drivable, axis-aligned road.
  function validRoute(path,spawn,obstructed){
    if(!Array.isArray(path)||!path.length||!Number.isFinite(spawn)||
       typeof obstructed!=='function'||obstructed(0,spawn))return false;
    let x=0,z=spawn;
    for(const p of path){
      if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return false;
      const [u,v]=p,dx=u-x,dz=v-z,dist=Math.abs(dx)+Math.abs(dz);
      if(!junctions.has(p.join(','))||(dx&&dz)||dist<20||dist>north+shore||obstructed(u,v))return false;
      for(let t=0;t<dist;t+=2)if(obstructed(x+Math.sign(dx)*t,z+Math.sign(dz)*t))return false;
      x=u;z=v;
    }
    return true;
  }
  function maneuver(path,index,spawn){
    const next=path[index+1];
    if(!next)return 'META';
    const [x,z]=path[index], [u,v]=path[index-1]||[0,spawn];
    const turn=(z-v)*(next[0]-x)-(x-u)*(next[1]-z);
    return turn>0?'← IZQUIERDA':turn<0?'DERECHA →':'RECTO';
  }
  function drawStreets(ctx,width,color){
    ctx.beginPath();
    for(const [x,z,u,v] of streets){ctx.moveTo(x,z);ctx.lineTo(u,v)}
    ctx.lineWidth=width;ctx.lineCap='square';ctx.strokeStyle=color;ctx.stroke();
  }
  function drawWater(ctx){
    ctx.fillStyle='#093951';
    ctx.fillRect(-shore-10,shore+10,2*shore+20,quay-shore-20);
  }
  return {destination,directions,step,radius,shore,quay,north,bridges,repairs,routes,streets,startZ,district,blocked,validRoute,maneuver,drawStreets,drawWater};
})();

function readGarage(data,models,missions) {
  const p=data && typeof data==='object' ? data : {};
  const integer=(n,max,def=0)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:def;
  const owned=models.map((_,i)=>i).filter(i=>!i||Array.isArray(p.owned)&&p.owned.includes(i));
  const levels=key=>models.map((_,i)=>owned.includes(i)&&Array.isArray(p[key])?
    Math.min(3,integer(p[key][i],Number.MAX_SAFE_INTEGER)):0);
  return {
    owned,active:owned.includes(p.active)?p.active:0,
    credits:integer(p.credits,Number.MAX_SAFE_INTEGER,250),rep:integer(p.rep,Number.MAX_SAFE_INTEGER),
    engine:levels('engine'),nitro:levels('nitro'),
    paint:integer(p.paint,4),neon:integer(p.neon,4),rim:integer(p.rim,2),
    missions:missions.map(m=>m.id).filter(id=>Array.isArray(p.missions)&&p.missions.includes(id))
  };
}
if(typeof module!=='undefined')module.exports={NightCity,readGarage};
