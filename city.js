// Night City uses a single static buffer. Plain vertices carry RGB; textured
// vertices carry an atlas number (> 1) and two UV coordinates in the same slots.
function buildCity({out, buildings, box, quad, flat, rgb, rnd, S, N, BOUND}) {
  const blocks = [],fixtures=[];
  const steel = rgb('202a38'), black = rgb('0c111a'), concrete = rgb('35404e');
  const lamp = rgb('bcfaff'), warm = rgb('ffae5c');
  const sides = [-1,1];
  const cube = (...args) => box(out,...args);
  function wall(a,b,y,h,id,tile) {
    const w = id === 4 ? 1/8 : .5, v = id === 4 ? 1 : .5;
    const u0 = tile*w % 1, v0 = Math.floor(tile*w)*v;
    const vertex = (p,s,t) => out.push(p[0],y+h*t,p[1],id,
      u0+.003+(w-.006)*s, v0+.003+(v-.006)*(1-t));
    vertex(a,0,0); vertex(b,1,0); vertex(b,1,1);
    vertex(a,0,0); vertex(b,1,1); vertex(a,0,1);
  }
  function tower(x,z,r,y,h,tile) {
    for(let s of sides) {
      for(let k=0;k<h;k+=28) {
        const span = Math.min(28,h-k);
        wall([x-s*r,z+s*r],[x+s*r,z+s*r],y+k,span,3,tile);
        wall([x+s*r,z+s*r],[x+s*r,z-s*r],y+k,span,3,tile);
      }
    }
    cube(x,y+h,z,2*r+.18,.28,2*r+.18,steel);
    if (h>35) {
      cube(x,y+h,z,r,3,r*.6,black);
      cube(x,y+h,z,.15,9,.15,steel);
      cube(x,y+h+9,z,.32,.29,.32,rgb('ff2038'));
    }
  }
  // Skyline beyond the playable grid, including the ends of the avenues.
  for(let i=0;i<84;i++) {
    const angle = Math.PI*2*i/84, radius=BOUND+68+rnd()*155;
    // Keep the decorative skyline outside the playable rectangle, even
    // along the diagonals where a circular skyline can overlap a street.
    const scale=Math.max(radius,(BOUND+31)/Math.max(Math.abs(Math.sin(angle)),Math.abs(Math.cos(angle))));
    const x=Math.sin(angle)*scale, z=Math.cos(angle)*scale;
    const waterfront=z>NightCity.shore && Math.abs(x)<NightCity.shore+36;
    tower(x,waterfront?NightCity.north+78+(z%96):z,12+rnd()*9,0,28*(1+Math.floor(rnd()*5)),i%4);
  }
  const skyline = out.length/6;
  for(let i=-N;i<N;i++) for(let j=-N;j<N;j++) {
    const start=out.length/6, x=(i+.5)*S, z=(j+.5)*S;
    const district = (i+N)*7+(j+N)*13;
    cube(x,0,z,53,.18,53,concrete);
    for (let a of sides) for (let b of sides) {
      const X=x+a*12,Z=z+b*12;
      buildings.push({x:X,z:Z,w:13.15,l:13.15});
      const floors = 1+Math.floor(rnd()*(j>=2?4:3));
      tower(X,Z,10.5+rnd()*1.45,8.7,28*floors,Math.floor(rnd()*4));
    }
    for(let axis=0;axis<2;axis++) for (let s of sides) {
      // Local coordinates: u runs along the pavement, v out towards traffic.
      const point=(u,v)=>axis?[x+s*v,z-s*u]:[x+s*u,z+s*v];
      const part=(u,y,v,w,h,d,c)=>{
        const [X,Z]=point(u,v);
        cube(X,y,Z,axis?d:w,h,axis?w:d,c);
      };
      const key=district+axis*5+s+2;
      for(let k=0;k<5;k++) {
        const u=-24+9.6*k;
        const shop=(key+k*3+Math.floor(rnd()*2)+axis*(s+1)+j*2+2*(s<0)+8)%4;
        wall(point(u,24),point(u+9.6,24),.18,8.52,2,shop);
        part(u,.18,24,.22,8.55,.48,black);
        part(u+4.8,3.62,24.38,9.45,.14,.78,steel);
        if(shop!==1)part(u+4.8,3.54,24.73,9.3,.065,.09,shop===3?rgb('fe38bc'):lamp);
        if(k%2===key%2 || k===4) {
          const y=4.3+rnd()*2, h=6+rnd()*6, w=h*.145;
          const type=(key+k*3+Math.floor(rnd()*3))%8;
          part(u+.3,y,24.16,.36,h,.1,black);
          part(u+.3,y,24.2+w,.36,h,.08,steel);
          for(let t of sides) wall(point(u+.3+t*.18,24.2+w*(1+t)/2),
            point(u+.3+t*.18,24.2+w*(1-t)/2),y,h,4,type);
        }
      }
      part(0,8.65,23.8,48.4,.35,1,steel);
      part(0,.18,26.38,52.9,.06,.22,concrete);
      for(let u of [-19,0,19]) {
        part(u,.18,26.05,.14,6.95,.14,steel);
        part(u,7,27.6,.12,.14,3.25,concrete);
        part(u,6.86,29,.56,.17,1.46,black);
        part(u,6.81,29,.48,.12,1.35,key%3?lamp:warm);
        const [lx,lz]=point(u,29);
        fixtures.push([lx,6.77,lz,...(key%3?lamp:warm),7]);
        part(u,.18,26.05,.29,.78,.29,black);
        part(u,.83,26.05,.3,.11,.3,warm);
      }
      // Guard rails and alternating open pedestrian entrances.
      for(let u of [-13,13]) {
        for(let k=-6;k<=6;k+=3)part(u+k,.18,26.32,.07,.91,.08,steel);
        for(let y of [.68,1.04])part(u,y,26.32,12,.065,.085,concrete);
      }
      part(25.85,0,26.08,.18,5.85,.18,steel);
      part(25.85,5.66,29.25,.12,.12,6.5,steel);
      part(25.85,5.18,31.9,.35,.65,1.62,black);
      for(let k=-1;k<=1;k++){
        const signal=k===(axis?1:-1)?rgb(axis?'ff283b':'25ffb8'):steel;
        for(let t of sides)part(25.85+t*.223,5.35,31.9+k*.49,.09,.23,.24,signal);
      }
    }
    // Glazed skybridges in the commercial district.
    if((i+j+8)%3===0) {
      cube(x+37,9.2,z,28,.7,6,steel);
      cube(x+37,13.1,z,28,.3,6,black);
      for(let side of sides) {
        wall([x+37-side*13.5,z+side*3],[x+37+side*13.5,z+side*3],9.9,3.2,3,1);
        cube(x+37,9.46,z+side*3.03,27,.085,.11,lamp);
      }
      for(let k=-2;k<=2;k++)cube(x+37,9.1,z+k*1.25,17,.1,.11,lamp);
    }
    blocks.push({x,z,start,count:out.length/6-start});
  }
  const bayStart=out.length/6;
  const bayEnd=buildBay({out,box,quad,rgb,wall,tower,fixtures,buildings,blocks});
  const groundStart=out.length/6;
  flat(out,0,111,2*BOUND+130,2*BOUND+352,rgb('151a26'),0);
  return {fixtures,blocks,skyline,groundStart,bayStart,bayEnd};
}
