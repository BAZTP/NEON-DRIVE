const test=require('node:test');
const assert=require('node:assert/strict');
const {NightCity:city,readGarage}=require('../world.js');

const blocks=[];
for(let i=-4;i<4;i++)for(let j of [-4,-3,-2,-1,0,1,2,3,6]){
  blocks.push({x:(i+.5)*74,z:(j+.5)*74,w:25.5,l:25.5});
}
const blocked=(x,z)=>city.blocked(x,z,blocks);

for(const [mode,path] of Object.entries(city.routes)){
  test(mode+' has a continuous route on accessible streets',()=>{
    assert.ok(city.validRoute(path,city.startZ(mode),blocked));
  });
}
test('Aurora has nine checkpoints and crosses all three bridges',()=>{
  const path=city.routes.aurora;
  assert.equal(path.length,9);
  const legs=[[0,city.startZ('aurora')],...path];
  const crossings=legs.slice(1).filter(([,z],i)=>(z>370)!==(legs[i][1]>370));
  assert.deepEqual(crossings.map(([x])=>x).sort((a,b)=>a-b),city.bridges);
});
test('only bridge decks are traversable between banks, including at the edges',()=>{
  for(let x=-305;x<=305;x++){
    assert.equal(!blocked(x,370),[-222,0,222].some(b=>Math.abs(x-b)<=8.7));
  }
  for(const x of [-222,0,222])for(let z=296;z<=444;z++)assert.ok(!blocked(x,z));
});
test('non-finite coordinates, city boundaries and buildings are blocked',()=>{
  for(const pair of [[NaN,0],[0,Infinity],[37,481],[37,-37],[0,528],[306,0],[-306,0],[0,-306]]){
    assert.ok(blocked(...pair),pair.join(','));
  }
});
test('all workshop locations and displayed streets are drivable',()=>{
  assert.equal(city.repairs.length,6);
  for(const p of city.repairs)assert.ok(!blocked(...p));
  for(const [x,z,u,v] of city.streets)for(let i=0;i<=100;i++){
    assert.ok(!blocked(x+(u-x)*i/100,z+(v-z)*i/100));
  }
});
test('rejects a shortcut over water even if both ends are valid',()=>{
  for(const route of [[],[null],[[0,NaN]],[[0,900]],[[74,74]],[[0,74],[0,74]],[[0,296],[74,296],[74,444]]]){
    assert.equal(city.validRoute(route,-28,blocked),false);
  }
});
const load=data=>readGarage(data,[0,1,2,3,4],[{id:'tour'},{id:'aurora'}]);
test('invalid garage data cannot grant an unowned car, upgrades or duplicate contracts',()=>{
  const bad=load({owned:[1,1,77],active:4,credits:Infinity,rep:-5,paint:90,engine:[2,99,3,3],
    nitro:[NaN,1.2],missions:['aurora','aurora','fake']});
  assert.deepEqual(bad,{owned:[0,1],active:0,credits:250,rep:0,engine:[2,3,0,0,0],
    nitro:[0,0,0,0,0],paint:0,neon:0,rim:0,missions:['aurora']});
});
test('valid garage progress and zero balances survive reload',()=>{
  const valid={...load(null),credits:0,rep:400,active:3,owned:[0,3],paint:4,rim:2,neon:3,
    engine:[1,0,0,2,0],missions:['tour']};
  assert.deepEqual(load(valid),valid);
});
test('approaching each junction shows the next turn in driving coordinates',()=>{
  assert.equal(city.maneuver(city.routes.sprint,0,-28),'RECTO');
  const path=city.routes.aurora;
  assert.deepEqual(path.map((_,i)=>city.maneuver(path,i,city.startZ('aurora'))),
    ['← IZQUIERDA','DERECHA →','← IZQUIERDA','← IZQUIERDA','← IZQUIERDA','← IZQUIERDA','← IZQUIERDA','← IZQUIERDA','META']);
});

test('GPS connects every ordered pair of the 99 intersections by a shortest street route',()=>{
  const crossings=[];
  for(let x=-296;x<=296;x+=74)for(let z=-296;z<=518;z+=74){
    if(z===370)continue;
    crossings.push([x,z]);
  }
  assert.equal(crossings.length,99);
  for(const goal of crossings)for(const [x,z] of crossings){
    const plan=city.directions(x,z,goal);
    assert.deepEqual(plan.points.at(-1),goal);
    const [gx,gz]=goal;
    const changesBank=(z>370)!==(gz>370);
    const horizontal=changesBank?
      Math.min(...city.bridges.map(b=>Math.abs(x-b)+Math.abs(gx-b))):Math.abs(gx-x);
    assert.equal(plan.distance,horizontal+Math.abs(gz-z));
    let u=x,v=z,length=0;
    for(const [a,b] of plan.points){
      assert.ok(u===a||v===b);
      if((v>370)!==(b>370))assert.ok(city.bridges.includes(a));
      length+=Math.abs(u-a)+Math.abs(v-b);
      u=a;v=b;
    }
    assert.equal(length,plan.distance);
  }
});
test('a missed bridge leads back to a real crossing and invalid targets are rejected',()=>{
  assert.equal(city.directions(0,0,['74',444]),null);
  const plan=city.directions(154,296,[0,444]);
  assert.ok(city.bridges.includes(plan.points.find(([x,z])=>z===444)[0]));
  assert.deepEqual(city.directions(224,358,[0,444]).points,[[222,444],[0,444]]);
  assert.deepEqual(city.destination(5,446),[0,444]);
  for(const p of [[0,370],[99,370],[0,615],[NaN,300],[74,320],[325,148]]){
    assert.equal(city.destination(...p),null);
    assert.equal(city.directions(0,0,p),null);
  }
});
test('race gates must be placed at real junctions',()=>{
  assert.equal(city.validRoute([[0,370]],298,blocked),false);
  assert.equal(city.validRoute([[0,120]],-28,blocked),false);
});
