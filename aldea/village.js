// X east, Z south. Landmarks store arrival position, viewing angle and field notes.
const places=[
 ['Puente de los cerezos',0,25,0,.14,'Los faroles marcan el paso del río. Al norte empieza la avenida de los comerciantes.'],
 ['Ichiraku',-1,-14.8,-PI/2,.14,'El puesto de ramen está bajo las cortinas rojas. Los taburetes miran hacia el mostrador.'],
 ['Torre del Hokage',0,-29,0,.38,'La torre circular domina la plaza. Sobre su fachada de madera roja se alza el emblema del fuego.'],
 ['Roca de los Hokage',-61,-66.4,.2,.25,'Sube por la escalera al oeste de la Academia para ver los rostros tallados en la montaña.'],
 ['Academia ninja',-42,-32,0,.18,'Un patio de práctica y el edificio de las aulas, al oeste de la torre.'],
 ['Santuario del bosque',55,-36,0,.18,'Cruza los tres pórticos bermellón para llegar al santuario entre los cedros.'],
 ['Baños termales',56,11,0,.177,'La gran cortina azul señala la entrada a los baños. Al lado hay una pequeña poza al aire libre.'],
 ['Campo de entrenamiento',50,61,0,.02,'Tres postes de práctica y dianas frente al bosque, junto al puente oriental.'],
 ['Gran puerta',0,65,PI,.23,'El camino sur termina aquí, entre las dos hojas de la puerta de la aldea.'],
 ['Jardín de sakura',-47,55,-.37,.08,'Un sendero de cerezos en flor conduce al puente occidental.']
].map(([name,x,z,yaw,pitch,note],i)=>({name,x,z,yaw,pitch,note,i}));
const cellsForWalls=Array.from({length:32*32},()=>[]),footprints=[],parks=[],treeDots=[];
const sector=v=>Math.floor(v/8)+16;
const bridges=[-56,0,56];
const brown=rgb('693e30'),wood=rgb('9e5031'),red=rgb('d53820'),dark=rgb('3b3136'),cream=rgb('fff0ba'),black=rgb('282336'),gold=rgb('ffbf46'),slate=rgb('43586a'),steel=rgb('638089'),stone=rgb('b9a797');
const roofs=[white,white,[.32,1.04,1.8],[.41,1.38,1.42],[.73,.78,.78],[.9,1.35,.67]];
const plaster=[white,[.96,1.08,1.27],[.86,1.06,1.3],[1.02,.96,.87],[.99,.93,.95]];
function solid(x,z,w,d,type='house',r=0){
  const item={x,z,w,d,type,r};
  const X=(r||w/2)+.65,Z=(r||d/2)+.65;
  for(let u=sector(x-X);u<=sector(x+X);u++)for(let v=sector(z-Z);v<=sector(z+Z);v++)
    cellsForWalls[u+32*v].push(item);
  if(type==='house'||type==='tower'||type==='landmark')footprints.push(item);
}
function walkable(x,z,pad=0){
  if(!Number.isFinite(x+z)||abs(x)>94||z< -90||z>91)return false;
  if(z>14.65-pad&&z<27.35+pad&&!bridges.some(b=>abs(x-b)+pad<(b===0?5.55:3.17)))return false;
  for(const b of cellsForWalls[sector(x)+32*sector(z)]){
    if(b.r?((x-b.x)**2+(z-b.z)**2<(b.r+.37+pad)**2):
      (abs(x-b.x)<b.w/2+.38+pad&&abs(z-b.z)<b.d/2+.38+pad))return false;
  }
  return true;
}
function grass(x,z,w,d){
  parks.push({x,z,w,d});flat(x,.026,z,w,d,white,26,w/7,d/7);
}
function tree(x,z,h=9,pink=false,collide=true){
  const r=h*.034;
  if(collide){solid(x,z,0,0,'tree',r);treeDots.push({x,z,pink,h})}
  cylinder(x,0,z,r*1.3,r*.57,h*.68,brown,0,7);
  for(let i=0;i<3;i++){
    const ang=TAU*i/3+x;
    const X=x+cos(ang)*h*.192,Z=z+sin(ang)*h*.192;
    const Y=h*(.61+.059*i);
    ribbon([x,h*.29,z],[X,Y,Z],r*.92,brown,true);
    ribbon([x,h*.29,z],[X,Y,Z],r*.97,wood);
    const w=h*(i===2?.71:.60);
    for(let k=0;k<2;k++)panel(X,Y-w*.38,Z,w,w*.92,ang+k*PI/2,white,pink?10:9);
  }
  flat(x,h*.786,z,h*.68,h*.59,white,pink?10:9);
}
function sapling(x,z,h){
  for(const a of [0,PI/2])panel(x,0,z,h,h*1.09,a,white,11);
}
function plant(x,z,s){
  for(const a of [.41,1.98])panel(x,0,z,s,s,a,white,12);
}
function lantern(x,y,z,s=1){
  cylinder(x,y,z,.2*s,.2*s,.94*s,dark,0,8);
  cylinder(x,y+.086*s,z,.24*s,.37*s,.19*s,red,28,10);
  cylinder(x,y+.276*s,z,.37*s,.37*s,.39*s,rgb('ff6333'),28,10);
  cylinder(x,y+.666*s,z,.37*s,.24*s,.19*s,red,28,10);
  cylinder(x,y+.414*s,z,.378*s,.378*s,.09*s,cream,28,10);
}
function lamp(x,z,sign){
  cylinder(x,0,z,.106,.09,4.32,brown,0,8);
  box(x+sign*.41,4.04,z,1.37,.115,.14,brown);
  lantern(x+sign*.92,3.02,z,1.09);
  solid(x,z,.2,.2,'post');
}
function roof(x,y,z,w,d,h,col){
  // Four slopes with a ridge, exposed eaves and slightly upturned corners.
  const W=w/2+.77,D=d/2+.76,L=W*.61;
  const P=(i,j,v)=>[x+i*lerp(W,L,v),y+v*h+abs(i)*.24*(1-v),z+j*D*(1-v)];
  for(const s of [-1,1]){
    for(let i=-1;i<1;i+=.5){
      const a=P(i,s,0),b=P(i+.5,s,0),c=P(i+.5,s,1),f=P(i,s,1);
      quad(a,b,c,f,tint(col,s===1?1:.82),6,[(i+1)/2,0,(i+1.5)/2,.81]);
      ribbon(a,b,.25,dark,true);
      ribbon([a[0],a[1]-.125,a[2]],[b[0],b[1]-.125,b[2]],.085,cream,true);
    }
    quad(P(s,-1,0),P(s,1,0),P(s,0,1),P(s,0,1),tint(col,s>0?.67:.9),6);
    ribbon(P(s,-1,0),P(s,1,0),.25,dark,true);
    for(const t of [-1,1])ribbon(P(s,t,0),P(s,t,1),.29,slate);
  }
  box(x,y+h-.1,z,L*2+.7,.29,.39,slate);
  flat(x,y-.08,z,2*W,2*D,brown);
}
function house(x,z,w,d,floors,front,shop=0,roofColor=pick(roofs),label=0){
  const h=floors*3.22+.22,base=pick(plaster);
  solid(x,z,w,d);
  box(x,0,z,w+.18,.31,d+.18,stone);
  for(let j=0;j<4;j++){
    const a=j*PI/2,u=sin(a),v=cos(a),width=j%2?d:w;
    const local=(X,Z)=>[x+v*X+u*Z,z-u*X+v*Z];
    const half=(j%2?w:d)/2;
    const [X,Z]=local(0,half);
    const light=[1,.86,.80,.98][j];
    const c=tint(base,light);
    const isStore=front===j&&shop;
    if(isStore){
      panel(X,.12,Z,width,6.54,a,tint(white,light),shop);
      const [f,g]=local(0,half+.37);
      box(f,3.47,g,j%2?.8:width,.13,j%2?width:.8,wood);
      for(const side of [-1,1]){
        const [l,n]=local(side*(width/2-.75),half+.64);
        lantern(l,2.69,n,.8);
        plant(l,n,1.18);
      }
      if(label){
        const [l,n]=local(0,half+.13);
        box(l,3.58,n,j%2?.13:4.87,1.51,j%2?4.87:.13,brown);
        const [A,B]=local(0,half+.22);
        panel(A,3.69,B,4.63,1.29,a,white,label);
      }
    }
    for(let i=isStore?2:0;i<floors;i++)
      panel(X,.23+i*3.22,Z,width,3.23,a,c,7,[0,.15,max(1,Math.round(width/7)),.85]);
    if(!isStore&&j===front){
      const [u,v]=local(0,half+.045);
      panel(u,.02,v,2.05,2.82,a,wood);
      for(let k=-3;k<=3;k++){
        const [px,pz]=local(.304*k,half+.062);
        panel(px,.08,pz,.052,2.74,a,dark);
      }
      const [l,n]=local(.63,half+.072);panel(l,1.15,n,.12,.25,a,gold);
    }
  }
  for(const s of [-1,1])for(const t of [-1,1])
    box(x+w*s*.5,.12,z+d*t*.5,.21,h,.21,brown);
  box(x,h-.24,z,w+.49,.32,d+.49,brown);
  roof(x,h+.13,z,w,d,1.5+w*.062,roofColor);
  if(random()<.43){
    const X=x+w*.27,Z=z-d*.18;
    cylinder(X,h+1,Z,.4,.4,2.4,steel,0,8);
    cylinder(X,h+3.26,Z,.59,.36,.3,dark,0,8);
  }
  batch(x,z,max(w,d)+5);
}
function drum(x,z,r,h,capColor=pick(roofs)){
  solid(x,z,0,0,'tower',r);
  cylinder(x,0,z,r,r,h,cream,5,20,true,4);
  for(let k=0;k<h-2.5;k+=3.7){
    cylinder(x,k+.43,z,r+.02,r+.02,2.82,tint(white,.98),7,20,false,5);
    cylinder(x,k+3.21,z,r+.28,r+.28,.28,red,0,20);
  }
  cylinder(x,h-.33,z,r+.7,r+.7,.4,dark,0,24);
  cylinder(x,h,z,r+.9,r*.31,2.57,capColor,6,24,true,5);
  cylinder(x,h+2.54,z,r*.33,r*.33,.38,brown);
  cylinder(x,h+2.88,z,.21,.13,1.45,slate,0,6);
}
function residence(){
  const z=-59;
  for(const s of [-1,1]){
    drum(s*13,z-3,5.3,12.7,[.35,1.45,1.6]);
    for(let j=0;j<3;j++){
      const X=s*(8.7+.62*j);
      cylinder(X,0,z-6,.52,.52,24-j*1.17,steel,0,10);
      cylinder(X,23.8-j*1.17,z-6,.7,.7,.48,dark,0,10);
    }
  }
  solid(0,z,0,0,'tower',10);
  cylinder(0,0,z,10,10,14,red,0,40);
  for(const y of [0,4.55,9.1]){
    cylinder(0,y+.55,z,10.03,10.03,2.96,white,7,40,false,10);
    cylinder(0,y+3.52,z,10.31,10.31,.48,brown,0,40);
    cylinder(0,y+4,z,10.78,10.35,.45,red,0,40);
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10;
    cylinder(sin(a)*10.02,0,z+cos(a)*10.02,.21,.21,14.1,red,0,7);
  }
  cylinder(0,13.6,z,11.87,11.87,.48,dark,0,40);
  cylinder(0,14,z,12.18,8.62,2.4,white,6,40,true,10);
  cylinder(0,16.3,z,8.5,8.45,4.6,red,0,36);
  cylinder(0,20.68,z,9.27,9.27,.44,brown,0,36);
  cylinder(0,21,z,9.5,3.43,3.48,white,6,40,true,8);
  cylinder(0,24.46,z,3.6,3.6,.62,slate,0,28);
  cylinder(0,25,z,3.31,1.4,1.17,red);
  cylinder(0,26,z,.18,.1,3,gold);
  solid(0,z+10.1,4.7,.67,'post');
  for(let side of [-1,1])solid(side*3,z+12.5,.48,.48,'post');
  // Sun disc on a projecting red drum.
  panel(0,13.2,z+10.57,9,9,0,white,13);
  box(0,0,z+10.1,4.7,4.2,.67,brown);
  for(let i=-3;i<=3;i++)box(.558*i,0,z+10.46,.5,3.5,.12,wood);
  roof(0,4.18,z+11.1,6.76,3.6,1.4,[.4,1.24,1.58]);
  for(let i of [-1,1]){
    cylinder(i*3,0,z+12.5,.24,.24,4,red);
    lantern(i*2.34,2.84,z+13.17,1.08);
  }
}
function torii(x,z,w){
  const h=w*.81;
  for(const s of [-1,1]){
    cylinder(x+s*w*.36,0,z,.405,.3,h,red,0,10);
    cylinder(x+s*w*.36,0,z,.47,.43,1.03,dark,0,10);
    solid(x+s*w*.36,z,.84,.84,'post');
    ribbon([x+s*w*.51,h,z],[x+s*w*.64,h+.4,z],.47,dark,true);
  }
  box(x,h-1.6,z,w,.32,.46,red);box(x,h-.48,z,w*1.18,.54,.72,red);
  box(x,h,z,w*1.24,.19,.94,dark);box(x,h-1.48,z,1.07,1.2,.49,brown);
  panel(x,h-1.49,z+.29,.89,1.03,0,white,18);
}
function crossing(x,w){
  const z=21;
  for(let i=0;i<36;i++){
    box(x,-.24,z-7+i*.4,w,.296,.405,i%2?wood:rgb('ae6439'));
    flat(x,.06,z-7+i*.4,w,.025,brown);
  }
  for(const s of [-1,1]){
    const X=x+s*w/2;
    for(let i=0;i<=8;i++){
      const Z=z-7+i*1.75;
      box(X,0,Z,.22,1.23,.22,red);
      box(X-.001,1.23,Z,.265,.131,.265,gold);
      if(i%4===0){
        box(X,1.36,Z,.095,1.98,.095,brown);
        lantern(X,2.06,Z,1.05);box(X,3.02,Z,.88,.12,.88,slate);
      }
    }
    for(const y of [.43,1.02])box(X,y,z,.18,.12,14.36,red);
  }
}
function gate(){
  for(let s of [-1,1]){
    box(s*9,0,85,7.8,10.4,1.7,brown);
    box(s*9,0,85,7.24,10,1.89,rgb('76956c'));
    for(const X of [5.3,12.7]){box(s*X,0,85,.75,11,1.99,red);solid(s*X,85,.77,2,'post')}
    solid(s*9,85,7.77,1.96,'landmark');
    for(const y of [1.2,7.6])box(s*9,y,85,7.28,.23,2.01,dark);
    panel(s*9,3.05,83.97,3.6,3.6,PI,white,s>0?19:15);
    drum(s*16,84,3.8,10,roofs[2]);
    lantern(s*4.3,7.42,83.75,1.5);
  }
  box(0,9,85,26,2.7,2.3,red);
  for(const y of [9.11,11.42])box(0,y,85,26.25,.23,2.49,brown);
  for(const s of [-1,1]){
    for(const X of [6,7.5,9,10.5,12])for(const y of [1.31,7.71])panel(s*X,y-.085,83.96,.17,.17,PI,gold);
    for(const X of [4,7,10,12])box(s*X,9.32,83.84,.34,2.14,.52,wood);
  }
  roof(0,11.7,85,27,5,2.67,roofs[2]);
  for(const s of [-1,1])panel(0,9.1,85+1.2*s,5,2.45,s===1?0:PI,white,23);
}
function strings(x1,x2,z,y,count){
  const P=t=>[lerp(x1,x2,t),y-1.6*sin(t*PI),z];
  for(let i=0;i<count;i++){
    const p=P(i/count),q=P((i+1)/count);
    ribbon(p,q,.045,black,true);
    if(i>0)lantern(p[0],p[1]-.84,z,.86);
  }
}
// The north-west lookout is connected to the street by a single long staircase.
const lookout={x:-61,foot:-32,top:-60,back:-68,half:3.8,height:19.6};
function floorAt(x,z){
  const p=lookout;
  return abs(x-p.x)<=p.half&&z>=p.back?clamp((p.foot-z)/(p.foot-p.top),0,1)*p.height:0;
}
function watchtower(){
  const {x,foot,top,back,half,height:h}=lookout;
  const steps=70,w=half*2;
  for(let i=1;i<=steps;i++){
    const z=lerp(foot,top,(i-.5)/steps),y=h*i/steps;
    box(x,0,z,w,y,.401,i%2?wood:brown,5,false);
    flat(x,y,z,w,.405,i%2?wood:rgb('bd7649'));
    panel(x,y-.12,z+.204,w,.12,0,brown);
  }
  box(x,0,(top+back)/2,w,h,top-back,brown,5);
  for(let i=0;i<20;i++)flat(x,h+.01,back+.2+i*.4,w,.386,i%2?wood:rgb('bd7649'));
  for(const s of [-1,1]){
    const X=x+s*half;
    solid(X,(foot+back)/2,.25,foot-back,'post');
    for(let i=0;i<=18;i++){
      const Z=foot-i*2,Y=floorAt(x,Z);
      box(X,0,Z,.22,Y+1.11,.22,red);
      box(X,Y+1.11,Z,.28,.125,.28,gold);
      if(i===0||i===14||i===18){
        box(X,Y+1.24,Z,.101,2,.11,brown);
        lantern(X,Y+2.1,Z,1.07);
        box(X,Y+3.08,Z,.81,.13,.81,slate);
      }
    }
    for(const y of [.46,1.02]){
      ribbon([X,y,foot],[X,h+y,top],.195,red,true);
      ribbon([X,y,foot],[X,h+y,top],.19,wood);
      box(X,h+y-.1,(top+back)/2,.2,.2,8,red);
    }
  }
  solid(x,back,w,.28,'post');
  for(let i=-1;i<=1;i++)box(x+1.9*i,h,back,.21,1.11,.21,red);
  for(const y of [.46,1.02])box(x,h+y-.1,back,w,.2,.2,red);
}

let shadowStart;
function village(){
  // Skybox and a separate north cliff, fixed in world space for parallax.
  for(let i=0;i<4;i++){
    const a=PI*i/2;
    panel(-355*sin(a),-55,-355*cos(a),711,355,a,white,25);
  }
  flat(0,299,0,712,712,white,25);
  panel(0,-22,-265,692.04,191,0,white,24);
  for(const [lo,hi] of [[-155,15],[27,155]])
    flat(0,0,(lo+hi)/2,310,hi-lo,white,8,38,(hi-lo)/8);
  flat(0,-.46,21,310,13,white,27);
  for(let i=0;i<2;i++){
    const z=i?27.26:14.74;
    box(0,-1,z,224,1.09,.71,stone);
    box(0,.081,z,224,.082,.755,cream);
  }
  batch();
  shadowStart=data.length/9;
  for(let j=0;j<4;j++){
    const ang=j*PI/2;
    for(let k=-6;k<=6;k++){
      const d=100+random()*3;
      const X=sin(ang)*d+cos(ang)*k*16,Z=cos(ang)*d-sin(ang)*k*16;
      if(j!==0||k!==0)panel(X,0,Z,16.45,7.86,ang+PI,white,5);
      if(j!==0||k!==0)box(X,7.84,Z,j%2?1.5:16.21,.44,j%2?16.21:1.5,brown);
      for(let i=0;i<3;i++){
        const off=k*16+(i-1)*5.56;
        const r=d+6+random()*7;
        sapling(sin(ang)*r+cos(ang)*off,cos(ang)*r-sin(ang)*off,17+random()*12);
      }
      if(k%2===0)tree(X*.91+(k===0&&j===0?10:0),Z*.91,11+random()*4,false,false);
    }
    batch(sin(ang)*100,cos(ang)*100,120);
  }
  for(let x of bridges)crossing(x,x===0?12.4:7.6);
  for(let i=-12;i<=12;i++){
    if(bridges.some(x=>abs(x-i*7)<8))continue;
    for(const z of [12.07,29.96])tree(i*7,z,7+random()*5.4,random()<.63);
  }
  batch();
  residence();gate();watchtower();
  batch();
  for(let s of [-1,1]){
    for(const X of [7.8,15.2]){
      tree(X*s,-37,9.2,X===7.8);
      tree(X*s,-75,9.5,false);
    }
    for(const z of [-31,-19,-6,8,33,48,69])lamp(6.96*s,z,-s);
    for(let i=0;i<4;i++){
      const z=-25+i*10.2;
      house(s*13.55,z,10,9.52,2+(i%3===2?1:0),s<0?1:3,
        s<0?[2,1,3,4][i]:[4,3,2,3][i],pick(roofs),s<0&&i===1?14:0);
    }
    for(let i=0;i<4;i++)house(s*13.55,36+i*10.56,10,9.68,i%2?3:2,s<0?1:3,[2,4,3,2][(i+(s<0?1:0))%4]);
    for(const z of [-63,-37,-16,4,40,62]){
      const x=s*(23+random()*2);
      drum(x,z,4.8+random(),8+random()*10);
    }
    for(let k=-3;k<=3;k++)drum(s*(9.5+12*(k+3)),-83,4.7+random()*.92,8+random()*11);
    batch();
  }
  strings(-8.56,8.56,1,6.97,9);
  strings(-8.56,8.56,58,7.86,9);
  for(const z of [-25,-6,43,63]){
    for(let s of [-1,1]){
      const x=s*8.13;
      cylinder(x,0,z,.118,.101,9.25,steel,0,7);solid(x,z,.25,.25,'post');
      box(x,8.55,z,1.53,.13,.15,brown);
      for(const i of [-1,0,1]){
        let prev;
        for(let j=0;j<=9;j++){
          const q=[x+i*.44,8.75-.83*sin(PI*j/9),z+18*j/9];
          if(prev)ribbon(prev,q,.033,black,true);
          prev=q;
        }
      }
    }
  }
  // The academy and the wooded shrine.
  house(-42,-51,20,12,3,0,0,roofs[2]);
  for(const y of [3.31,6.51])box(-42,y,-44.78,20.38,.27,.57,brown);
  for(const s of [-1,1]){
    for(const X of [3.3,6.59])box(-42+s*X,0,-44.83,.2,9.63,.39,brown);
    lantern(-42+s*2.05,2.23,-42.87);
    panel(-42+s*8.33,2.16,-44.42,1.89,5.9,0,red);
    panel(-42+s*8.33,5.63,-44.38,1.75,1.75,0,white,15);
    plant(-42+s*5.29,-43.9,1.58);
  }
  panel(-42,4.68,-44.32,2.72,2.72,0,white,15);
  flat(-42,.038,-38,4.5,13.15,white,5,1,4);
  roof(-42,3.2,-44.22,5.3,2.2,1.12,roofs[2]);
  for(const s of [-1,1]){
    tree(-42+s*10,-39,10.86,true);
    box(-42+s*2.34,0,-43.43,.26,3.25,.26,wood);solid(-42+s*2.34,-43.43,.26,.26,'post');
  }
  grass(55,-59,32,36);
  for(let i=0;i<17;i++)flat(55,.045,-41.67-1.27*i,3.3,1.19,white,5);

  house(55,-68,13,11,2,0,0,roofs[2]);
  roof(55,8.86,-68,9,7,3.3,roofs[2]);
  for(const Z of [-60,-53,-46])torii(55,Z,8.6);
  for(let s of [-1,1])for(const Z of [-45,-51,-57,-63,-69]){
    tree(55+s*(6.8+random()*6),Z,11+random()*6,false);
    lamp(55+s*4.28,Z,-s);
  }
  for(const x of [-35,-49,35])house(x,-69,12,10,2,0,0);
  house(56,-6,14,11,2,0,0,[.39,1.16,1.52]);
  box(56,3.32,-.23,5.86,.121,.17,brown);
  for(let k=-2;k<=2;k++)panel(56+k*1.02,1.1,-.32,.995,2.23,0,white,16,[(k+2)/5,0,(k+3)/5,1]);
  for(const s of [-1,1]){
    box(56+s*2.89,0,.6,.22,4.16,.24,red);
    solid(56+s*2.89,.6,.22,.24,'post');
    plant(56+s*3.95,.7,1.68);
  }
  roof(56,4.15,-.42,6,2,1.14,roofs[2]);
  for(const s of [-1,1]){lantern(56+s*2.62,2.75,.77);tree(56+s*7.8,4,8,true)}
  flat(41,.18,-7,10,8,white,27);solid(41,-7,11.8,9.8,'landmark');
  for(let i=0;i<22;i++)cylinder(41+5*cos(i*TAU/22),.01,-7+4*sin(i*TAU/22),1.2,.78,.77,stone,0,7);
  grass(50,54,36,34);
  for(let s of [-1,0,1]){
    const x=50+5*s;
    cylinder(x,.01,47,.55,.49,3.15,wood,0,10);
    solid(x,47,1,1,'post');
    for(const y of [.56,2.38])cylinder(x,y,47,.58,.58,.21,cream,0,10);
    panel(x,.74,47.61,1.88,1.88,0,white,21);
    for(let i=-1;i<=1;i++)plant(x+i*.76,46.99,.68);
    flat(x,.038,47.65,3.16,2.88,white,8);
  }
  for(let k=0;k<8;k++)tree(32+5*k,38,8+random()*6);
  grass(-47,52,36,39);
  flat(-47,.04,52,6.3,39,white,8,1,6);
  for(let x of [-61,-55,-40,-33])for(let i=0;i<5;i++)
    tree(x+random()*1.66,36+i*7.9,7+random()*5,true);
  for(let s of [-1,1])for(let i=0;i<4;i++){
    const x=-47+s*4.7,z=40+i*8;
    box(x,.46,z,.66,.12,2.79,wood);
    box(x,.05,z,.32,.45,2.5,brown);solid(x,z,.66,2.79,'post');
  }
  batch();
  // Outer streets. Leave the main intersections and entrances free.
  for(let s of [-1,1]){
    for(let i=0;i<10;i++){
      const z=-66+i*15.9;
      if(abs(z-21)<12.75)continue;
      for(let x of [74,87]){
        house(x*s,z,10.32,11.78,pick([2,2,3,4]),s<0?1:3,random()<.39?pick([2,3,4]):0);
      }
      plant(67*s,z,1.18);
    }
    for(const x of [35,49,62])house(s*x,79,10,12,2,2,0);
    for(const x of [37,52,64])house(s*x,-23,10,13,pick([2,3]),0,pick([0,0,3,4]));
    for(const x of [-38,-52])house(x,s===1?2:-11,12,10,2,1,pick([0,2,3]));
    for(let i=0;i<6;i++)tree(s*(35+i*10),-91.8,8+random()*4);
  }
  batch();
}
