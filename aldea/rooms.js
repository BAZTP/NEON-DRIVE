// Local coordinates in metres. Visitors enter from the south, facing the back wall.
// Each location has a public entrance and an interior footprint with its own furniture.
const rooms=[
  [1,'Barra de Ichiraku',4.75,4.1,-8.04,-14.8,'Té de Ichiraku','Entre los taburetes, busca la pequeña placa dorada de la barra.',0,1.10,-.68],
  [2,'Despacho del Hokage',6.4,5.45,0,-48,'Sello de la torre','Busca el sello del despacho junto a los documentos.',.87,1.06,-1.56],
  [4,'Aula de la Academia',6.35,6.7,-42,-44.25,'Cuaderno de campo','Revisa el escritorio del profesor, junto a la pizarra.',-.35,1.04,-4.04],
  [5,'Santuario del bosque',5.95,5.8,55,-61.9,'Amuleto del bosque','Acércate a la campana y mira sobre la caja de ofrendas.',0,1.02,-1.70],
  [6,'Baños termales',6.45,5.8,56,.13,'Flor de agua','Busca la flor en el banco de madera a la derecha de la poza.',4.76,.76,.7]
].map(([id,title,w,d,x,z,item,clue,tx,ty,tz])=>({id,title,w,d,x,z,item,clue,tx,ty,tz,obstacles:[],sprites:[]}));
const roomFor=i=>rooms.find(r=>r.id===i);
let room=null,streetEnd;
const walnut=rgb('663220'),bark=rgb('40232a'),cedar=rgb('b36436'),oak=rgb('d78a50'),porcelain=rgb('fff4db'),
  jade=rgb('285759'),cobalt=rgb('264064'),vermilion=rgb('bc3822'),brass=rgb('e59b33'),inkBlack=rgb('261e28');
function buildInteriors(){
  streetEnd=data.length/9;
  for(const r of rooms){
    const {w,d,id}=r;
    const h=id===1?4.42:5.28;
    const wall=id===6?rgb('b4bd9e'):id===5?rgb('cc7756'):rgb('ebbc88');
    const block=(x,z,a,b)=>r.obstacles.push({x,z,a,b});
    const beam=(x,y,z,a,b,c,color=walnut)=>box(x,y,z,a,b,c,color,34);
    const seat=(x,z,a,b,color)=>{box(x,.012,z,a,.157,b,color);box(x,.16,z,a*.92,.035,b*.92,tint(color,1.13))};
    function halo(x,y,z,size,power=.4){r.sprites.push([x,y,z,size,size,power,40])}
    function steam(x,y,z,S){r.sprites.push([x,y,z,.55*S,.88*S,.23,41])}
    function paperLight(x,z,y=3,s=1){
      cylinder(x,y,z,.021,.021,h-y,inkBlack,0,6);
      cylinder(x,y-.46*s,z,.21*s,.21*s,.92*s,inkBlack,0,12);
      cylinder(x,y-.4*s,z,.24*s,.33*s,.16*s,rgb('ff9939'),36);
      cylinder(x,y-.24*s,z,.33*s,.33*s,.52*s,rgb('ffde88'),36);
      cylinder(x,y+.28*s,z,.33*s,.24*s,.12*s,rgb('ff9939'),36);
      for(let i=-2;i<=2;i++)cylinder(x,y+i*.127*s,z,.334*s,.334*s,.019*s,wood,0,14);
      for(let j=0;j<8;j++)cylinder(x+.33*s*cos(j*PI/4),y-.26*s,z+.33*s*sin(j*PI/4),.011,.011,.56*s,walnut,0,6);
      halo(x,y,z,2.48*s,.43);
    }
    function pot(x,z,s=1){
      cylinder(x,.02,z,.28*s,.43*s,.65*s,jade,0,12);
      cylinder(x,.62*s,z,.47*s,.47*s,.1*s,brass,0,12);
      cylinder(x,.73*s,z,.41*s,.41*s,.03,bark,0,12);

      for(let j=0;j<3;j++)panel(x,.68*s,z,s*1.61,1.03*s,j*PI/3,white,12,[0,0,1,.59]);
      block(x,z,.88*s,.88*s);
    }
    function table(x,z,a,b,y,c=cedar){
      beam(x,y-.12,z,a,.12,b,c);
      beam(x,y-.23,z,a-.12,.12,b-.17,walnut);
      for(const i of [-1,1])for(const j of [-1,1])beam(x+i*(a/2-.15),.01,z+j*(b/2-.14),.133,y-.23,.133);
      block(x,z,a,b);
    }
    function book(x,y,z,c,s=1){
      box(x,y,z,.43*s,.065*s,.32*s,c);
      box(x,y+.012*s,z,.42*s,.042*s,.328*s,cream);
      flat(x-.083*s,y+.067*s,z,.19*s,.14*s,porcelain);
      for(let i=-2;i<3;i++)flat(x-.084*s,y+.069*s,z+i*.022*s,.15*s,.006*s,bark);
    }
    function scroll(x,y,z,c){
      cylinder(x,y,z,.091,.091,.55,cream,0,12);
      cylinder(x,y+.05,z,.102,.102,.46,c,0,12);
      for(const v of [.1,.28,.44])cylinder(x,y+v,z,.107,.107,.023,gold,0,12);
      cylinder(x,y+.55,z,.044,.044,.027,walnut,0,10);
    }
    function basin(x,y,z,s=1){
      cylinder(x,y,z,.091*s,.09*s,.05*s,cobalt);
      cylinder(x,y+.045*s,z,.086*s,.219*s,.139*s,porcelain);
      cylinder(x,y+.163*s,z,.213*s,.221*s,.027*s,cobalt);
      cylinder(x,y+.19*s,z,.209*s,.207*s,.008,rgb('e48726'));
      for(let j=0;j<6;j++)cylinder(x+cos(j)*.1*s,y+.20*s,z+sin(j)*.1*s,.037*s,.04*s,.014,j%2?cream:rgb('628545'),0,8);
      for(let i=0;i<2;i++)ribbon([x-.018+i*.04,y+.202*s,z-.1*s],[x-.22*s+i*.065,y+.60*s,z-.2*s],.022,walnut,true);
      steam(x,y+.27*s,z,.85);
    }
    function banner(x,z,y,a,b,material,ang=0){
      const dx=sin(ang),dz=cos(ang);
      panel(x,y,z,a,b,ang,vermilion,34);
      panel(x+dx*.016,y+b*.39,z+dz*.016,.87*a,.87*a,ang,white,material);
      for(const offset of [.035,.15,b-.135])panel(x+dx*.021,y+offset,z+dz*.021,a,.042,ang,brass);
    }
    function shoji(s,Z,width,viewOutside){
      const X=s*(w-.09),angle=-s*PI/2;
      panel(X,1,Z,width,2.8,angle,viewOutside?white:rgb('ffdf9b'),viewOutside?33:38);
      for(let i=0;i<=8;i++){
        const v=i===0||i===4||i===8?.112:.044;
        beam(X-s*.05,.91,Z+width*(i/8-.5),.14,2.99,v);
      }
      for(let j=0;j<=6;j++)if(!viewOutside||j===0||j===6||j===5)
        beam(X-s*.05,1+2.8*j/6,Z,.16,j%6===0?.15:.045,width+.1);
      beam(X-s*.18,.86,Z,.49,.14,width+.2,cedar);
    }
    function panorama(x,a,y,b){
      panel(x,y,-d+.026,a,b,0,white,33);
      for(const Y of [y-.09,y+b])beam(x,Y,-d+.14,a+.19,.16,.37);
      for(let i=-2;i<=2;i++)beam(x+i*a/4,y,-d+.126,.133,b,.21);
      for(const Y of [y+.34,y+b-.48])beam(x,Y,-d+.113,a,.06,.19);
      for(let i=-11;i<=11;i++)beam(x+i*a/24,y+b-.47,-d+.129,.044,.46,.11);
    }
    function shelf(x,z,A,angle=0){
      const u=sin(angle),v=cos(angle);
      beam(x,0,z,abs(v)*A+.65*abs(u),3.38,abs(u)*A+.65*abs(v));
      panel(x+.341*u,.26,z+.341*v,A,3.04,angle,white,32);
      for(const y of [.17,3.31])beam(x+.1*u,y,z+.1*v,abs(v)*(A+.18)+.75*abs(u),.14,abs(u)*(A+.18)+.75*abs(v));
      block(x,z,abs(v)*A+.73*abs(u),abs(u)*A+.73*abs(v));
    }
    r.start=data.length/9;
    flat(0,0,0,2*w,2*d,bark);
    const mats=id===5;
    const count=mats?6:Math.ceil(d*4.3);
    const depth=2*d/count;
    for(let j=0;j<count;j++){
      const z=-d+depth*(j+.5),cols=mats?3:1;
      for(let i=0;i<cols;i++){
        const x=-w+w/cols*(2*i+1);
        const col=mats?rgb('cdaf6c'):id===6?rgb('bc8451'):rgb('a9633d');
        flat(x,.009,z,2*w/cols-.022,depth-(mats?.062:.013),tint(col,.875+.196*random()),mats?35:34);
      }
    }
    flat(0,h,0,2*w,2*d,rgb('522e28'),34);
    for(let i=0;i<4;i++){
      const ang=i*PI/2,span=i%2?d:w,reach=i%2?w:d;
      const x=-sin(ang)*reach,z=-cos(ang)*reach;
      panel(x,0,z,span*2,h,ang,wall,34);
      panel(x+sin(ang)*.015,0,z+cos(ang)*.015,span*2,1.02,ang,walnut,34);
      for(const y of [.14,1.01,h-1.15,h-.37])beam(x,y,z,i%2?.23:span*2,.126,i%2?span*2:.23,cedar);
    }
    for(let i=-2;i<=2;i++){
      const z=i*(d-.12)/2;
      beam(0,h-.37,z,2*w,.37,.29);
      for(const s of [-1,1]){
        beam(s*(w-.13),0,z,.29,h,.3);
        beam(s*(w-.22),h-.75,z,.54,.38,.53,cedar);
      }
    }
    for(const s of [-1,1]){
      beam(s*1.14,0,d-.13,.18,3.15,.23);
      panel(s*.55,.04,d-.11,1.09,2.86,PI,rgb('d9965b'),34);
      panel(s*.55,1.7,d-.14,.96,1.1,PI,rgb('ffdf9b'),38);
      for(let i=-1;i<=1;i++)beam(s*.55+i*.25,1.7,d-.161,.033,1.13,.069);
      for(let i=0;i<=3;i++)beam(s*.55,1.7+i*.36,d-.161,1.04,.046,.08);
      cylinder(s*.13,1.12,d-.19,.068,.068,.21,brass);
    }
    beam(0,2.96,d-.21,2.73,.24,.35);
    panel(0,3.23,d-.16,.72,.72,PI,white,19);
    if(id===2||id===6)panorama(0,w*1.63,1.02,3.53);
    if(id===4||id===6||id===1||id===5)for(const s of [-1,1]){
      shoji(s,-d/2,d-.41,id!==1&&id!==5);
      shoji(s,d/2,d-.41,id===4||id===6);
    }
    if(id===2)for(const s of [-1,1])shoji(s,d/2,d-.37,true);
    r.furniture=data.length/9;
    if(id===1){
      // Ichiraku. Walk around the bar to see the painted kitchen and its serving shelf.
      panel(0,.67,-d+.14,7.4,3.46,0,white,30);
      beam(0,0,-d+.46,8.7,.94,.93);
      beam(0,.94,-d+.52,8.94,.09,1.06,oak);
      block(0,-d+.5,8.9,1.1);
      for(let j=-4;j<=4;j++){
        const x=.91*j;
        for(let i=0;i<3;i++)cylinder(x,1.03+.061*i,-d+.87,.113,.206,.074,i%2?cobalt:porcelain);
      }
      const z=-1.05;
      beam(0,.01,z,6.87,.98,.9);block(0,z,7.04,1.19);
      for(let j=-17;j<=17;j++)beam(j*.19,.13,z+.46,.105,.78,.064,cedar);
      beam(0,.93,z,7.1,.17,1.19,oak);
      beam(0,.88,z+.49,7.02,.053,.102,brass);
      for(const j of [-3,-2,-1,1,2,3]){
        const x=j*.968;
        cylinder(x,.01,.157,.32,.26,.099,bark);
        cylinder(x,.09,.157,.094,.079,.55,walnut);
        cylinder(x,.29,.157,.163,.163,.06,brass);
        cylinder(x,.62,.157,.35,.34,.117,inkBlack);
        cylinder(x,.73,.157,.343,.32,.09,vermilion);
        block(x,.157,.58,.59);
        flat(x,1.104,-.924,.753,.59,rgb('9d3b29'));
        if(j%2)basin(x,1.108,-.89,1.21);
        else for(let i=0;i<2;i++){
          cylinder(x+i*.16,1.107,-.95,.058,.048,.155,i?cream:jade);
          cylinder(x+i*.16,1.26,-.95,.051,.04,.03,brass);
        }
      }
      for(const s of [-1,1]){
        paperLight(s*2.91,z,2.65,1.18);
        paperLight(s*3.57,2.96,2.91,.85);
        pot(s*3.87,2.88,.96);
        banner(s*4.045,-d+.35,1.35,1.06,2.37,17);
      }
      beam(0,3.52,z,8.45,.16,.25,bark);
      for(let j=-4;j<=4;j++){
        const X=.856*j;
        panel(X,3.04+.031*cos(j),z+.14,.83,.58,0,vermilion,34);
        panel(X,3.123,z+.15,.83,.025,0,cream);
      }
      panel(0,3.033,z+.17,2.66,.76,0,white,14);
    }
    if(id===2){
      // Archive shelves, correspondence, lacquered desk and high-backed chair.
      for(const s of [-1,1]){
        shelf(s*(w-.4),-2.73,4.88,-s*PI/2);
        pot(s*4.12,-d+1,1.35);
        banner(s*3.47,-d+.51,.81,1.23,3.61,13);
        paperLight(s*3.35,-.27,3.24,1.18);
        paperLight(s*4.77,3.81,2.65,.92);
        shelf(s*3.8,d-.4,3.89,PI);
      }
      flat(0,.022,.4,5.35,7.79,rgb('972c26'),34);
      flat(0,.036,.4,5.06,7.52,brass);
      flat(0,.047,.4,4.94,7.41,rgb('b24029'),34);
      for(let i=-3;i<=3;i++)for(const s of [-1,1])flat(s*2.26,.057,.4+i*.98,.079,.64,brass);
      table(0,-2.14,4.69,1.61,1.06,oak);
      beam(0,.11,-1.5,4.2,.79,.18);
      panel(0,.157,-1.387,.668,.668,0,white,13);
      for(const s of [-1,1])for(let k=0;k<3;k++){
        beam(1.61*s,.16+k*.232,-1.37,.81,.206,.097,cedar);
        box(1.61*s,.202+k*.232,-1.294,.18,.065,.075,brass);
      }
      table(0,-3.71,1.56,.95,.57);
      beam(0,.36,-4.03,1.52,1.78,.17);
      box(0,.6,-3.896,1.25,1.38,.18,jade);
      for(let i=0;i<6;i++)scroll(-1.98+i*.216,1.064,-2.31,pick([vermilion,jade,cobalt]));
      for(let i=0;i<4;i++)book(1.56,1.066+.082*i,-1.93,pick([jade,vermilion,cobalt]),1.28);
      flat(0,1.069,-2.02,1.18,.94,cream);
      for(let j=-3;j<=3;j++)flat(0,1.07,-1.96+j*.074,.68+random()*.25,.012,bark);
    }
    if(id===4){
      panel(0,.95,-d+.18,6.74,3.47,0,white,31);
      for(const s of [-1,1]){
        banner(4.67*s,-d+.18,1.43,1.35,2.88,15);
        pot(4.91*s,-d+.97,.87);
        shelf(s*3.9,d-.42,3.72,PI);
        for(const z of [-3.24,2.32])paperLight(3.86*s,z,3.86,.93);
      }
      table(0,-4.48,3.54,1.15,1.04);
      for(let j=0;j<5;j++)book(.93,1.05+.078*j,-4.34,j%2?vermilion:jade,1.21);
      for(let j=0;j<3;j++)scroll(-1.41+j*.23,1.05,-4.81,j%2?vermilion:cobalt);
      for(let row=0;row<3;row++)for(const s of [-1,1]){
        const X=s*3.18,Z=-2.05+2.43*row;
        table(X,Z,3.71,.82,.82,oak);
        table(X,Z+.78,3.36,.43,.48,cedar);
        for(const j of [-1,0,1]){
          const x=X+j*1.11;
          book(x,.826,Z,pick([cobalt,vermilion,jade,cream]));
          cylinder(x+.334,.83,Z-.22,.08,.073,.18,bark,0,8);
          for(let k=0;k<3;k++)cylinder(x+.31+k*.022,.98,Z-.22,.01,.01,.098+.044*random(),gold,0,6);
        }
      }
    }
    if(id===5){
      // Lacquered rails, roof of the altar, hanging bell, braided rope and folded paper.
      for(const s of [-1,1]){
        for(const z of [-3.27,1.42,4.59]){
          const x=s*4.08;
          cylinder(x,.016,z,.32,.27,h,vermilion);
          for(const y of [.13,.51,3.9,4.39])cylinder(x,y,z,.351,.351,.103,brass);
          block(x,z,.64,.64);
          paperLight(x-s*.78,z,2.7,1.18);
        }
        banner(s*2.65,-d+.34,.57,1.48,3.62,18);
        pot(s*4.62,-1.08,1.05);
      }
      for(let i=0;i<3;i++)beam(0,.19*i,-4.45,7.12-i*.4,.19,2.56-.32*i,vermilion);
      block(0,-4.45,7.11,2.64);
      beam(0,.48,-4.95,2.7,2.82,1.33);
      for(let i=-5;i<=5;i++)beam(i*.23,.58,-4.21,.112,2.43,.22,vermilion);
      roof(0,3.27,-4.65,2.82,1.08,1.04,[.33,.98,1.3]);
      panel(0,1.56,-4.03,1.2,1.2,0,white,18);
      beam(0,3.99,-2.64,9.36,.34,.31,vermilion);
      cylinder(0,3.03,-2.64,.046,.056,1.02,brass);
      cylinder(0,2.11,-2.64,.49,.38,.86,rgb('977038'),34,26);
      cylinder(0,2.95,-2.64,.38,.14,.27,brass,0,26);
      for(const y of [2.07,2.24,2.71,2.84])cylinder(0,y,-2.64,y<2.3?.54:.45,y<2.3?.54:.45,.068,brass,0,26);
      cylinder(0,1.03,-2.64,.04,.04,1.15,cream);
      const rope=t=>[t*3.93,3.39+.58*t*t,-2.5];
      for(let i=-16;i<16;i++){
        const p=rope(i/16);
        ribbon(p,rope((i+1)/16),.103,i%2?oak:cream,true);
        if(i%4===0&&i)for(let j=0;j<3;j++)panel(p[0]+j%2*.094,p[1]-.14*(j+1),p[2],.157,.188,.1,porcelain);
      }
      beam(0,.04,-2.1,2.54,.96,.88);
      for(let i=-6;i<=6;i++)beam(i*.176,1,-2.1,.112,.099,.96,cedar);
      block(0,-2.1,2.58,.96);
      for(const s of [-1,1])for(let i=0;i<2;i++){
        const z=.2+1.68*i;
        seat(1.41*s,z,1.16,.93,vermilion);block(1.41*s,z,1.16,.93);
      }
    }
    if(id===6){
      flat(0,.29,-1.85,7.88,5.93,white,37);
      block(0,-1.85,8.36,6.49);
      for(let s of [-1,1]){
        for(let i=-6;i<=6;i++){
          const x=i*.624,z=-1.85+s*2.97;
          cylinder(x,.01,z,.52,.365,.51+.15*random(),tint(steel,.8+.46*random()),34,7);
        }
        for(let i=-4;i<=4;i++)cylinder(s*3.92,.01,-1.85+i*.634,.5,.372,.54+.116*random(),tint(slate,1.+random()*.52),34,8);
        for(const z of [-3.68,1.9])paperLight(s*4.87,z,2.74,1.24);
        pot(s*5.25,-4.56,1.41);
        table(s*4.79,1.04,.9,2.95,.76);
        for(let j=0;j<4;j++)box(s*4.79,.77+j*.091,1.86,.56,.083,.46,j===2?jade:porcelain);
        for(let i=0;i<3;i++){
          const X=s*(2.01+i*1.06);
          cylinder(X,.02,4.93,.313,.366,.49,oak,34,15);
          cylinder(X,.52,4.93,.34,.34,.012,steel);
          for(const y of [.14,.39])cylinder(X,y,4.93,.36,.36,.052,bark);
          block(X,4.93,.78,.78);
        }
      }
      for(let i=0;i<34;i++)steam(-3.46+6.92*random(),.36,-4.34+4.84*random(),1.5+random());
    }
    r.end=data.length/9;
    // Collectible paper charm with a knotted red cord and a gold border.
    const {tx:X,ty:Y,tz:Z}=r;
    box(X,Y+.06,Z,.37,.46,.115,brass);
    for(const s of [-1,1])panel(X,Y+.084,Z+s*.061,.335,.393,s===1?0:PI,white,({1:17,2:13,4:15,5:18,6:16})[id]);
    cylinder(X,Y+.52,Z,.067,.064,.099,red);
    cylinder(X,Y+.611,Z,.033,.033,.068,gold);
    r.fx=data.length/9;
    for(const [x,y,z,a,b,p,mat] of r.sprites){
      const center=[x,y,z];quad(center,center,center,center,[a,b,p],mat);
    }
    r.last=data.length/9;
  }
}
function clearFloor(r,x,z){
  return abs(x)<r.w-.47&&abs(z)<r.d-.42&&!r.obstacles.some(b=>abs(x-b.x)<b.a*.5+.26&&abs(z-b.z)<b.b*.5+.26);
}
