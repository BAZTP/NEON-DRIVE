const fs=require('fs'),assert=require('assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','Ciudad de Naruto.html'),'utf8').split("(()=>{'use strict';")[1].split('init().catch')[0];
const els={}, noop=()=>{};
const mock=()=>({style:{},getContext(){return new Proxy({},{get(){return noop}})},setAttribute:noop,addEventListener:noop,append:noop,classList:{toggle:noop,add:noop}});
const document={getElementById(id){return els[id]??=mock()},createElement:mock,querySelectorAll:()=>[],addEventListener:noop};
const addEventListener=noop,innerWidth=1280,innerHeight=720;
const localStorage={setItem:(key,value)=>localStorage[key]=value,getItem:(key)=>localStorage[key]||'[]'};
eval(source+`
village();buildInteriors();settle();
for(const p of villagers){
 const outside=!p.area;
 const near=roomFor(p.area);
 for(let j=0;j<=200;j++){
  const x=p.end?lerp(p.baseX,p.end[0],j/200):p.baseX,z=p.end?lerp(p.baseZ,p.end[1],j/200):p.baseZ;
  assert(outside?walkable(x,z):clearFloor(near,x,z),p.name+' crossed a wall');
 }
}
assert.equal(villagers.length,25);
assert.equal(new Set(villagers.map(p=>p.name)).size,25);
const contacts=new Set();
for(let i=0;i<1200;i++){
 moveNeighbors(.1);
 for(const p of villagers){
  assert(places[p.destination] && p.hint.length>20);
  for(const q of villagers){
   if(p.i<q.i&&p.area===q.area&&hypot(p.x-q.x,p.z-q.z)<.58)contacts.add(p.name+' / '+q.name);
  }
 }
}
assert.equal(contacts.size,0);console.log('Residents',villagers.length,'paths checked. Close encounters',Array.from(contacts));

let count=0;
for(const src of [initial,...places])for(const p of places){
 if(src===p)continue;
 Object.assign(cam,src);cam.y=1.78+floorAt(cam.x,cam.z);flying=false;
 planRoute(p);input.add('w');let maxY=0;
 for(let tick=0;tick<1300&&goal;tick++){
  updateGuide();if(!goal)break;
  const n=route[0];cam.yaw=Math.atan2(n.x-cam.x,cam.z-n.z);
  for(let i=0;i<4;i++){
    walk(.025);
    assert(walkable(cam.x,cam.z));
    maxY=Math.max(maxY,cam.y)
  }
 }
 if(goal){console.log('stuck',src.name,p.name,cam.x,cam.z,route.slice(0,3));continue;}
 if(p.i===3)assert(maxY>20);
 count++;
}
console.log(count+' outdoor routes including lookout complete');assert.equal(count,100)
for(const r of rooms){
 travel(r.id);
 const saved={...cam};
 const guide=places[9];planRoute(guide);locationUI();
 assert.equal(nearEntrance(),r);
 useAction();
 assert.equal(room,r);assert.notEqual(room,null);assert(clearFloor(room,cam.x,cam.z));
 assert(!canCollect());
 input.add('s');for(let i=0;i<10;i++)walk(.025);
 assert.equal(room,null);assert.deepEqual(saved,cam);assert.equal(goal,guide);
 useAction();
 const step=(key,n)=>{input.add(key);for(let i=0;i<n;i++){walk(.025);assert(clearFloor(room,cam.x,cam.z))}input.clear()};
 if(r.id===6){step('w',23);step('d',78);step('w',35)}
 else step('w',160);
 console.log(r.title,cam.x,cam.z,'collect',canCollect());
 assert(canCollect());
 useAction();assert(memories.has(r.id));
 assert(!canCollect());leaveRoom();assert.equal(goal,guide);
 assert.deepEqual(cam,saved);assert.equal(room,null);
}
assert.equal(memories.size,5);
assert.equal(JSON.parse(localStorage[memoryKey]).length,5);
console.log("All five interiors, exit by walking, collision, collectibles, restoration and persistence passed")
`);
