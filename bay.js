// The waterfront shares the world coordinates used by collision checks and maps.
function buildBay({out,box,quad,rgb,wall,tower,fixtures,buildings,blocks}) {
  const {step,shore,quay,north,bridges}=NightCity;
  const ink=rgb('11233a'), silver=rgb('607790'), teal=rgb('28f5ec'), coral=rgb('ff446c'),
    blue=rgb('3993ff'),gold=rgb('ffb64a'), white=rgb('ccfaff');
  const cube=(...params)=>box(out,...params);
  function beam(a,b,width,c){
    for(let axis=0;axis<3;axis++){
      const shift=(p,d)=>p.map((value,k)=>value+(k===axis?d*width/2:0));
      quad(out,shift(a,-1),shift(a,1),shift(b,1),shift(b,-1),c);
    }
  }
  // Seawalls leave exactly three drivable openings on each bank.
  for(const z of [shore+10,quay-10]) {
    let left=-shore-10;
    for(const end of [...bridges.map(x=>x-10),shore+10]){
      cube((end+left)/2,0,z,end-left,.82,.6,ink);
      cube((end+left)/2,.82,z,end-left,.1,.6,teal);
      left=end+20;
    }
  }
  for(const s of [-1,1]){
    cube(s*(shore+10),0,(north+quay)/2,.65,1,step+20,ink);
    cube(s*(shore+10),1,(north+quay)/2,.66,.14,step+20,gold);
  }
  cube(0,0,north+10,shore*2+20,.87,.65,ink);
  cube(0,.87,north+10,shore*2+20,.08,.68,blue);
  for(const x of bridges){
    const tint=x===0?teal:x<0?coral:gold,mid=(shore+quay)/2;
    for(const s of [-1,1]){
      const X=x+s*10;
      cube(X,0,mid,.62,.73,128,ink);
      for(const y of [.72,1.19])cube(X,y,mid,.29,.084,128,tint);
      for(let k=-62;k<=62;k+=4)cube(X,.74,mid+k,.13,.48,.13,silver);
      for(const back of [-1,1]){
        const Z=mid+back*38;
        const top=[X+s*1.7,31,Z];
        beam([X,0,Z],top,1.4,silver);
        beam([X-s*.62,0,Z-.74],[top[0]-s*.62,31,Z-.74],.16,tint);
        beam([X-s*.62,0,Z+.74],[top[0]-s*.62,31,Z+.74],.16,tint);
        cube(top[0],31,Z,1.45,.42,1.6,coral);
        for(let k=-6;k<=6;k++){
          if(!k)continue;
          const delta=k*4.1;
          beam([top[0],30-Math.abs(k)*.62,Z],[X,1.18,Z+delta],.072,k%2?tint:white);
        }
        if(s===1){
          cube(x,16,Z,22.15,.97,1.36,ink);
          cube(x,15.86,Z,22.15,.14,1.4,tint);
        }
      }
      for(let z=mid-60;z<=mid+60;z+=15){
        cube(X,0,z,.13,5.6,.13,silver);
        cube(X-s*.93,5.44,z,1.97,.16,.2,ink);
        cube(X-s*1.37,5.34,z,1.14,.1,.24,white);
        fixtures.push([X-s*1.37,5.29,z,.57,.82,1,5.8]);
      }
    }
  }

  const bayEnd=out.length/6;
  // Marina promenade, hotels, a Ferris wheel and cargo cranes.
  for(let i=-4;i<4;i++){
    const x=(i+.5)*step,z=(north+quay)/2,start=out.length/6;
    buildings.push({x,z,w:25.5,l:25.5});
    cube(x,0,z,53,.26,53,silver);
    cube(x,.26,z,48,4.7,48,ink);
    const accent=[blue,coral,teal,gold][(i+4)%4];
    for(const s of [-1,1]){
      for(let k=-2;k<=2;k++){
        const u=x+s*9.5*k;
        wall([u-s*4.73,z+s*24.09],[u+s*4.73,z+s*24.09],.3,4.6,2,(i+6+k)%4);
        wall([x+24.09*s,z-s*9.5*k+s*4.73],[x+24.09*s,z-s*9.5*k-s*4.73],.3,4.6,2,(i+6+k)%4);
      }
      cube(x,4.99,z+s*24,48.6,.26,.72,accent);
      cube(x+s*24,4.99,z,.72,.26,48.6,accent);
    }
    if(i===0){
      const center=[x,34,z-13];
      const rim=(n,r,d=0)=>[x+r*Math.cos(n*Math.PI/24),34+r*Math.sin(n*Math.PI/24),center[2]+d];
      for(let k=0;k<48;k++){
        for(const r of [22,24])beam(rim(k,r),rim(k+1,r),.33,r===22?teal:coral);
        beam(rim(k,22),rim(k+1,24),.16,white);
        if(k%2===0){
          beam(center,rim(k,22),.12,blue);
          const [u,h,v]=rim(k,25);
          cube(u,h-1,v,2,2,2.1,ink);
          cube(u,h-.6,v,2.1,1.15,2.14,k%4?teal:coral);
        }
      }
      for(const s of [-1,1])beam(center,[x+s*13,5,z-12],1.15,silver);
      cube(x,32.5,z-13,3,3,3,white);
    }else if(i===-3||i===2){
      for(const s of [-1,1]){
        const u=x+s*11;
        cube(u,5,z,2.2,30,2.2,gold);
        cube(u,27,z-4,2.4,1.4,35,gold);
        beam([u,35,z],[u,28,z-21],.22,white);
        beam([u,35,z],[u,28,z+12],.22,silver);
        cube(u,16,z-19,.13,11,.13,silver);
        cube(u,14,z-19,5.2,2.4,2.2,s<0?coral:blue);
        cube(u,35,z,.45,.58,.45,coral);
      }
    }else{
      const height=28*(1+(i+4)%3);
      tower(x,z,17,5,height,(i+4)%4);
      for(let h=5;h<=height+5;h+=14)cube(x,h,z,34.7,.24,34.7,accent);
    }
    blocks.push({x,z,start,count:out.length/6-start});
  }
  return bayEnd;
}
