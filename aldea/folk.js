// Original residents. The geometry is built once. Joint transforms animate the
// models in the same depth buffer as the streets, counters and bridges.
const villagers=[];
const fabrics=[
  ['24787c','f3b752','172c48','382230','f4b181'],
  ['ac3741','ffd890','322545','24203a','ffbf90'],
  ['374b81','ff9044','1f263b','68362b','db8d63'],
  ['83527b','ffe1ab','432c47','332039','ffca9f'],
  ['43735a','fbb45b','21313e','48312a','c77a55'],
  ['333d55','d9774b','232940','e7d5bd','e0a379'],
  ['e9d8b4','a03529','193748','332633','f5ac76'],
  ['244563','ef755a','26304a','242535','d68555']
];
function neighbor(name,trade,model,x,z,face,hint,destination,area=0,end=null,speed=1.08){
  const i=villagers.length;
  villagers.push({name,trade,model,x,z,baseX:x,baseZ:z,baseAngle:face,angle:face,
    hint,destination,area,end,speed,i,scale:[.99,.963,1.044,.945,1.036,1.02,1.049,.978][model],
    phase:i*2.47,pace:0,clock:0});
}
function settle(){
  neighbor('Noa','Guía del río',0,1.52,42,-.28,'Sigue los faroles rojos. Al cruzar el río, busca la cortina de la tienda de ramen a tu izquierda.',1);
  neighbor('Sumi','Florista',1,-3.15,36,.15,'Las flores duran poco. Las del jardín occidental se ven mejor con la luz del atardecer.',9,0,[-3.15,58],.86);
  neighbor('Ren','Mensajero',2,3.61,52,PI,'Dejo los encargos en la torre. Desde el puente grande solo tienes que seguir la avenida.',2,0,[3.61,14],1.36);
  neighbor('Aya','Ceramista',3,-1.98,22,0,'Hice los cuencos de la tienda de ramen. En la barra guardan un pequeño recuerdo para quien se acerque.',1,0,[-1.98,43],.92);
  neighbor('Gen','Carpintero',4,4.68,20,-1.2,'Cambiamos las tablas del puente antes de la lluvia. Desde aquí se ven los cerezos de ambas orillas.',0);
  neighbor('Nori','Comerciante',7,-5.34,7,.79,'El camino hasta los baños pasa junto al río. Busca la cortina azul de la entrada.',6);
  neighbor('Sae','Herbolaria',0,-2.6,1,0,'Mi ruta sale de la gran puerta y acaba en el barrio de los baños. Hoy llevo hojas de menta.',6,0,[-2.6,19],1.04);
  neighbor('Jun','Aprendiz del taller',2,2.17,-9,0,'Si quieres practicar con las dianas, cruza el puente oriental. El campo queda al sur del río.',7,0,[2.17,25],1.18);
  neighbor('Kira','Tejedora',1,-5.64,-17.9,1.32,'Yo cosí las cortinas de Ichiraku. Entra si te apetece un poco de té.',1);
  neighbor('Yuna','Archivera',3,3.8,-5,PI,'En el despacho hay documentos de todas las misiones. Algunos aún conservan el sello de la torre.',2,0,[3.8,-31],.94);
  neighbor('Ban','Vigilante',4,-4.5,-25,0,'La entrada sur está abierta. Los faroles señalan el camino hasta la gran puerta.',8,0,[-4.5,-5],1.02);
  neighbor('Tomo','Cartógrafo',5,-2.2,-33,.4,'La escalera al oeste de la Academia llega hasta el mirador. Desde arriba se ven los cinco rostros.',3);
  neighbor('Nao','Repartidora',7,4.4,-38,-1.2,'Antes del anochecer llevo los cuadernos a la Academia. Te puedo indicar el camino.',4);
  neighbor('Midori','Jardinera',0,-45,49,2.7,'¿Ves el puente entre las ramas? Si lo cruzas hacia el norte llegarás a la Academia.',4,0,[-45,68],.72);
  neighbor('Shin','Instructor',4,48,55,-.8,'Hay tres dianas de madera. A mis alumnos les gusta entrenar antes de ir a clase.',4,0,[56,55],1.05);
  neighbor('Kumi','Cuidadora del bosque',1,53,-40,.3,'Atraviesa los tres pórticos y sigue el sendero hasta la campana. Hay un amuleto junto a las ofrendas.',5);
  neighbor('Hiro','Guardia de la puerta',2,3.17,80,PI,'Desde aquí puedes seguir todo recto hasta el puente y el mercado.',0);
  neighbor('Miki','Vendedora de té',3,-39,-35,-.72,'El maestro guarda su cuaderno de campo sobre la mesa grande, junto a la pizarra.',4);
  neighbor('Isao','Guía de montaña',5,-58.62,-64,-1.02,'La torre marca el centro de la aldea. En un día claro se distingue hasta el puente de los cerezos.',2);
  neighbor('Emi','Tintorera',7,58.47,8,-.42,'El vapor de los baños sube hasta las ventanas. Busca el banco a la derecha de la poza.',6);
  neighbor('Kento','Cocinero de Ichiraku',6,-1.58,-2.18,.24,'El caldo lleva toda la mañana al fuego. Si te queda sitio para un té, mira en el centro de la barra.',1,1);
  neighbor('Chiyo','Escribiente',3,-2.79,-2,.54,'La marca de la torre está sobre la mesa, al lado de los documentos.',2,2);
  neighbor('Dai','Maestro de la Academia',4,2.51,-4.34,-.46,'¿Has visto el río dibujado en la pizarra? Hice el primer boceto en el cuaderno de mi escritorio.',4,4);
  neighbor('Rinako','Cuidadora del santuario',1,-2.61,-1.02,.62,'El amuleto está debajo de la campana. Guárdalo para recordar el camino del bosque.',5,5);
  neighbor('Mei','Encargada de los baños',0,-3.55,2.73,1.08,'Dejé la flor de agua en el banco del otro lado. Puedes rodear la poza por aquí.',6,6);
}
function floorUnder(p){
  if(p.area)return .014;
  if(p.z>=14&&p.z<=28)return .062;
  return floorAt(p.x,p.z)+.034;
}
let talking=null, nearby=null;
function moveNeighbors(dt){
  for(const p of villagers){
    if(p.area!==(room?.id||0))continue;
    let aim=p.baseAngle;
    const dist=hypot(cam.x-p.x,cam.z-p.z);
    const pause=!flying&&dist<2.38&&abs(cam.y-floorUnder(p)-1.68)<1.2;
    const focus=p===talking||pause;
    const smooth=1-Math.exp(-dt*7);
    if(p.end){
      const dx=p.end[0]-p.baseX,dz=p.end[1]-p.baseZ;
      const range=hypot(dx,dz);
      const part=range/p.speed+1.76;
      if(!focus)p.clock+=dt;
      const t=p.clock%(2*part),unit=min(1,(t%part)*p.speed/range);
      const amount=t<part?unit:1-unit;
      aim=Math.atan2(dx,dz)+(t<part?0:PI);
      const walking=!focus&&unit<1;
      p.pace=lerp(p.pace,walking?1:0,smooth);
      if(unit===1&&(t%part)>part-.88)aim+=PI;
      p.x=p.baseX+dx*amount;p.z=p.baseZ+dz*amount;
      if(walking)p.phase+=dt*TAU*p.speed/(1.33*p.scale);
    }
    if(focus)aim=Math.atan2(cam.x-p.x,cam.z-p.z);
    if(dt===0)p.angle=aim;
    p.angle+=Math.atan2(sin(aim-p.angle),cos(aim-p.angle))*smooth;
  }
}
// Swept surfaces used for the layered coats, hair, faces and limbs. +Z faces forward.
function makeResident(index,vertices){
  const [coat,trim,pants,hair,skin]=fabrics[index].map(rgb);
  const line=rgb('241a29'),paper=rgb('fff1ce'),sole=rgb('292337'),shadowSkin=tint(skin,.83);
  const cap=index===6,straw=index===4,braid=[0,1,3,7].includes(index);
  let joint=0;
  function tri(a,b,c,col,pattern=0){
    for(const v of [a,b,c])vertices.push(...v,...col,joint,pattern);
  }
  // Rings store y, x and z radii, optional horizontal translation.
  function form(rings,col,n=12,pattern=0){
    let prev;
    for(let j=0;j<rings.length;j++){
      const [y,a,b,X=0,Z=0]=rings[j],row=[];
      const lo=rings[max(0,j-1)],hi=rings[min(rings.length-1,j+1)];
      const slope=((lo[1]-hi[1])+(lo[2]-hi[2]))*.5/max(.0001,hi[0]-lo[0]);
      const norm=1/hypot(1,slope);
      for(let i=0;i<n;i++){
        const x=sin(TAU*i/n),z=cos(TAU*i/n);
        row.push([X+x*a,y,Z+z*b,x*norm,slope*norm,z*norm]);
      }
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        tri(prev[i],prev[k],row[k],col,pattern);
        tri(prev[i],row[k],row[i],col,pattern);
      }
      prev=row;
    }
  }
  function egg(x,y,z,w,h,d,col,n=10,rows=6,style=0){
    const rings=[];
    for(let i=0;i<=rows;i++){
      const a=PI*(i/rows-.5);
      rings.push([y+h*sin(a),cos(a)*w,cos(a)*d,x,z]);
    }
    form(rings,col,n,style);
  }
  const band=(y,t,w,d,c,x=0,z=0,n=16,pat=0)=>form([[y,.001,.001,x,z],[y+.001,w,d,x,z],[y+t-.001,w,d,x,z],[y+t,.001,.001,x,z]],c,n,pat);
  function tape(x1,y1,z1,x2,y2,z2,width,color){
    const f=width/(2*hypot(x2-x1,y2-y1)),dx=(y2-y1)*f,dy=(x1-x2)*f;
    const a=[x1+dx,y1+dy,z1,0,0,1],b=[x2+dx,y2+dy,z2,0,0,1],c=[x2-dx,y2-dy,z2,0,0,1],d=[x1-dx,y1-dy,z1,0,0,1];
    tri(a,b,c,color);tri(c,d,a,color);
  }
  form([[.72,.203,.147],[.81,.202,.146],[1,.145,.11],[1.18,.177,.125],[1.307,.206,.112],[1.343,.148,.084],[1.37,.07,.067]],coat,22,1);
  band(.719,.034,.205,.149,trim);band(.77,.013,.208,.15,trim);
  band(.939,.111,.175,.134,pants);band(.98,.029,.18,.138,trim);
  egg(.043,.99,.139,.029,.028,.018,rgb('dc9d40'));
  band(1.326,.175,.067,.069,skin);
  band(1.307,.063,.112,.115,trim);
  for(let s of [-1,1]){
    tape(-.078*s,1.34,.122,.11*s,1.07,.139,.055,pants);
    tape(-.069*s,1.34,.127,.118*s,1.07,.145,.012,trim);
  }
  if(braid){
    egg(0,.996,-.15,.091,.086,.076,trim);
    for(const s of [-1,1])egg(.091*s,1,-.13,.091,.058,.041,trim);
    if(index===0||index===7){
      band(1.283,.063,.147,.15,coat);band(1.343,.064,.145,.139,trim);
      egg(-.12,1.261,-.113,.052,.141,.05,trim);
    }
  }else if(!cap){
    // Rolled travel pack.
    egg(0,1.11,-.146,.175,.208,.089,tint(pants,1.38));
    for(let s of [-1,1])band(1.06,.185,.036,.04,trim,.084*s,-.22,9);
  }
  if(cap){band(.794,.18,.208,.153,rgb('2d4261'));band(.968,.05,.2,.151,vermilion)}
  for(const s of [-1,1]){
    const x=.097*s;
    joint=s<0?2:5;
    form([[.448,.075,.078,x],[.51,.095,.102,x],[.715,.101,.109,x],[.89,.092,.088,x]],pants);
    joint++;
    form([[.103,.052,.056,x],[.34,.066,.069,x],[.443,.074,.077,x],[.48,.068,.067,x]],tint(pants,1.34));
    band(.17,.19,.069,.073,braid?paper:slate,x);
    for(const Y of [.18,.224,.269,.313,.355])band(Y,.009,.071,.076,braid?rgb('cca994'):pants,x,0,10);
    joint++;
    form([[.003,.005,.005,x,.042],[.007,.074,.14,x,.042],[.047,.075,.14,x,.042],[.079,.073,.136,x,.04],[.111,.063,.096,x,.021],[.143,.054,.06,x],[.15,.02,.026,x]],sole);
    band(.039,.021,.078,.143,walnut,x,.042);
    band(.109,.016,.066,.095,trim,x,.017);
    joint=s<0?8:10;
    const X=s*.215;
    form([[1.029,.073,.082,X],[1.11,.075,.081,X],[1.254,.084,.089,X],[1.301,.067,.076,s*.2],[1.327,.021,.04,s*.184]],coat,14,1);
    band(1.084,.027,.078,.088,trim,X);
    joint++;
    form([[.82,.057,.062,X],[.91,.064,.067,X],[1.054,.071,.081,X],[1.081,.038,.045,X]],coat,12,1);
    band(.807,.054,.063,.067,pants,X);band(.85,.019,.064,.069,trim,X);
    egg(X,.754,.009,.046,.093,.048,skin);
    egg(X-s*.034,.772,.046,.024,.048,.024,skin);
  }
  joint=1;
  // Curved cheeks and chin. The eyes and eyebrows follow the face contour.
  const face=[[1.394,.016,.041,0,.047],[1.409,.062,.079,0,.029],[1.466,.12,.122,0,.009],[1.522,.145,.143],[1.62,.149,.148],[1.685,.119,.115],[1.71,.003,.006]];
  form(face,skin,28);
  for(const s of [-1,1]){
    egg(.141*s,1.505,-.009,.026,.043,.027,skin);
    if(braid)egg(.15*s,1.449,.009,.012,.025,.011,trim,8);
    const x=s*.061;
    egg(x,1.534,.128,.042,.022,.014,rgb('fffcf0'),12);
    egg(x,1.535,.138,.019,.024,.012,line,12);
    egg(x,1.532,.142,.014,.018,.009,index%2?rgb('994329'):rgb('297885'),10);
    egg(x,1.537,.15,.009,.014,.004,line,9);
    egg(x-.006,1.546,.155,.0049,.005,.002,white,7,4);
    tape(s*.022,1.551,.145,s*.07,1.56,.14,.008,line);
    tape(s*.068,1.561,.14,s*.106,1.549,.111,.01,line);
    tape(s*.024,1.581,.152,s*.076,1.592,.14,.009,line);
    tape(s*.076,1.592,.14,s*.103,1.58,.115,.006,line);
    tape(0,1.446,.124,s*.03,1.452,.124,.006,rgb('843e3a'));
  }
  egg(0,1.493,.137,.011,.013,.013,shadowSkin);
  // Hair cap, side locks, bangs and individual accessories.
  egg(0,1.626,-.029,.168,.129,.163,hair,18,8);
  egg(0,1.533,-.092,.153,.131,.105,hair,15);
  for(const s of [-1,1]){
    form([[braid?1.412:1.482,.006,.008,s*.133,.07],[1.561,.028,.054,s*.136,.064],[1.64,.036,.07,s*.121,.049],[1.68,.015,.031,s*.114,.024]],hair);
  }
  for(let i=-3;i<=3;i++){
    const x=.037*i,z=.173-4.7*x*x;
    form([[1.578+.018*cos(i*1.76+index),.002,.004,x-.039,z-.016],[1.643,.037,.026,x-.008,z-.016],[1.69,.032,.034,x,z-.043],[1.718,.002,.006,x*.7,z-.09]],tint(hair,1+.12*cos(i*3)),9);
  }
  if(cap){
    band(1.598,.07,.196,.193,paper);band(1.636,.016,.2,.197,vermilion);
    form([[1.648,.192,.19],[1.752,.164,.164],[1.782,.09,.09],[1.791,0,0]],paper,18);
    egg(-.16,1.61,-.105,.052,.042,.05,vermilion);
  }else if(straw){
    form([[1.67,0,0],[1.675,.331,.328],[1.706,.314,.317],[1.875,.025,.025],[1.877,0,0]],rgb('d99e50'),25,2);
    band(1.67,.018,.331,.331,walnut,0,0,26);
  }else if(braid){
    if(index!==7)egg(0,1.711,-.141,.112,.125,.109,hair,13);
    if(index===0||index===7)egg(.02,1.446,-.154,.129,.211,.085,hair);
    if(index===3)egg(0,1.772,-.096,.095,.094,.09,hair);
    for(let j=0;j<5;j++)egg(.129+.028*sin(j*TAU/5),1.622+.026*cos(j*TAU/5),.111,.019,.019,.012,index%2?rgb('ff9b95'):paper,7,4);
    egg(.129,1.622,.126,.014,.014,.012,brass,7);
  }else{
    egg(0,1.72,-.109,.092,.089,.081,hair,11);
    band(1.685,.028,.089,.092,trim,0,-.11,10);
  }
}
function peopleRenderer(){
  const program=gl.createProgram(),parts=[],mesh=[];
  const vsPeople=`
    precision highp float;
    attribute vec3 pt,norm,paint;
    attribute vec2 tags;
    uniform vec4 root,viewAngles,rhythm,legs,arms;
    uniform vec3 eye;
    uniform vec2 scales,yaw;
    varying vec3 normal,colour,local,space;
    varying float cloth;
    mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
    void main(){
      vec3 p=pt,n=norm;
      float k=tags.x,side=k<5.||k==8.||k==9.?-1.:1.;
      if(k==1.){
        p.xz=turn(rhythm.y)*p.xz;
        n.xz=turn(rhythm.y)*n.xz;
        p.y+=rhythm.w;
      }
      if(k>=2.&&k<=7.){
        float bone=mod(k-2.,3.);
        float hip=side<0.?legs.x:legs.z,knee=side<0.?legs.y:legs.w;
        if(bone==2.){
          p.yz=turn(-hip-knee)*(p.yz-vec2(.105,0.))+vec2(.105,0.);
          n.yz=turn(-hip-knee)*n.yz;
        }
        if(bone>0.){
          p.yz=turn(knee)*(p.yz-vec2(.46,0.))+vec2(.46,0.);
          n.yz=turn(knee)*n.yz;
        }
        p.yz=turn(hip)*(p.yz-vec2(.815,0.))+vec2(.815,0.);
        n.yz=turn(hip)*n.yz;
      }
      if(k>=8.){
        float elbow=side<0.?arms.y:arms.w,shoulder=side<0.?arms.x:arms.z;
        if(k==9.||k==11.){
          p.yz=turn(elbow)*(p.yz-vec2(1.06,0.))+vec2(1.06,0.);
          n.yz=turn(elbow)*n.yz;
        }
        p.yz=turn(shoulder)*(p.yz-vec2(1.27,0.))+vec2(1.27,0.);
        n.yz=turn(shoulder)*n.yz;
        float opening=-side*(.11+(side>0.?rhythm.z:0.));
        vec2 point=vec2(side*.21,1.27);
        p.xy=turn(opening)*(p.xy-point)+point;
        n.xy=turn(opening)*n.xy;
      }
      mat2 spin=mat2(yaw.y,-yaw.x,yaw.x,yaw.y);
      p.xz=spin*p.xz;n.xz=spin*n.xz;
      p.y+=rhythm.x;
      if(tags.y==3.)p.y=.009;
      vec3 world=root.xyz+p*root.w;
      vec3 v=world-eye;
      float ahead=dot(v.xz,vec2(viewAngles.x,-viewAngles.y));
      float depth=ahead*viewAngles.w+v.y*viewAngles.z;
      float up=v.y*viewAngles.w-ahead*viewAngles.z;
      gl_Position=vec4(dot(v.xz,viewAngles.yx)*scales.x,up*scales.y,depth*1.00024-.14,depth);
      normal=n;colour=paint;local=pt;space=world;cloth=tags.y;
    }`;
  const fsPeople=`
    precision highp float;
    varying vec3 normal,colour,local,space;
    varying float cloth;
    uniform float dusk,indoors;
    uniform sampler2D shadow;
    uniform vec3 eye;
    void main(){
      if(cloth>2.8){
        float d=length(local.xz*vec2(1.8,2.75));
        gl_FragColor=vec4(.12,.05,.13,.58*pow(max(0.,1.-d*d),2.));return;
      }
      vec3 n=normalize(normal),c=colour;
      vec3 look=eye-space;
      float len=length(look);
      if(cloth>.8&&cloth<1.2&&len<13.){
        vec2 q=vec2(local.x+local.z*.41,local.y)*11.;
        vec2 petal=fract(q+vec2(.5*mod(floor(q.y),2.),0.))-.5;
        float a=atan(petal.y,petal.x),f=length(petal);
        c=mix(c,vec3(1.,.83,.48),.32*(1.-smoothstep(.095,.13,f-.046*cos(5.*a))));
      }
      if(cloth>1.8)c*=.94+.06*sin(300.*local.y);
      vec2 uv=(space.xz+space.y*vec2(.68,-.46))/(indoors>.5?24.:278.)+.5;
      vec2 map=texture2D(shadow,uv).rg;
      float shade=step(space.y+.17,85.*(map.r+map.g/255.));
      float diff=dot(n,normalize(vec3(-.65,1.,.74)));
      float t=.59+.25*smoothstep(-.24,-.12,diff)+.18*smoothstep(.42,.50,diff);
      float rim=1.-abs(dot(n,normalize(look)));
      c*=mix(vec3(1.08,1.,.96),vec3(.72,.80,.92),shade)*t;
      c+=vec3(.18,.105,.068)*pow(rim,3.)*smoothstep(-.2,.5,diff);
      c*=mix(.73,1.,smoothstep(.015,.36,local.y));
      c=mix(c,c*vec3(1.09,.71,.58)+vec3(.05,.02,.07),dusk);
      if(indoors<.5)c=mix(c,mix(vec3(.77,.886,.97),vec3(1.,.64,.52),dusk),1.-exp(-max(0.,len-7.)*.0034));
      gl_FragColor=vec4(c,1.);
    }`;
  for(const [kind,text] of [[gl.VERTEX_SHADER,vsPeople],[gl.FRAGMENT_SHADER,fsPeople]]){
    const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  for(const [x,z] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]])mesh.push(x*.61,0,z*.41,0,1,0,0,0,0,0,3);
  for(let i=0;i<fabrics.length;i++){
    const start=mesh.length/11;
    makeResident(i,mesh);parts.push([start,mesh.length/11-start]);
  }
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
  mesh.length=0;
  const L={};
  for(const name of ['eye','root','viewAngles','scales','rhythm','legs','arms','yaw','shadow','indoors','dusk'])L[name]=gl.getUniformLocation(program,name);
  const attrs=['pt','norm','paint','tags'].map(a=>gl.getAttribLocation(program,a));
  return (cam,light,scale)=>{
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    attrs.forEach((a,j)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,j===3?2:3,gl.FLOAT,false,44,12*j)});
    gl.uniform3f(L.eye,cam.x,cam.y,cam.z);
    gl.uniform4f(L.viewAngles,sin(cam.yaw),cos(cam.yaw),sin(cam.pitch),cos(cam.pitch));
    gl.uniform2f(L.scales,scale*view.height/view.width,scale);
    gl.uniform1f(L.indoors,room?1:0);gl.uniform1f(L.dusk,light);gl.uniform1i(L.shadow,6);
    for(const p of villagers){
      if((room?.id||0)!==p.area)continue;
      const dx=p.x-cam.x,dz=p.z-cam.z,dist=hypot(dx,dz);
      if(dist>58||(dist<.35&&cam.y<floorUnder(p)+2.04))continue;
      const f=dx*sin(cam.yaw)-dz*cos(cam.yaw),v=f*cos(cam.pitch)+(floorUnder(p)+.89-cam.y)*sin(cam.pitch);
      if(v< -1||abs(dx*cos(cam.yaw)+dz*sin(cam.yaw))>1.28+max(0,v)*view.width/(scale*view.height))continue;
      const pace=p.pace,a=p.phase,t=seconds+p.i*1.11;
      const bob=-.011-.068*pace*cos(a)**2+.004*sin(2*t);
      const joints=[];
      for(const phase of [a,a+PI]){
        const u=(phase/TAU%1+1)%1;
        const dz=.323*(u<.5?1-4*u:-cos((u-.5)*TAU));
        const lift=u<.5?0:.132*sin((u-.5)*TAU);
        const off=dz*pace,drop=.699-.068*pace*cos(a)**2-lift*pace;
        const bend=Math.acos(clamp(hypot(drop,off)/.71,0,1));
        joints.push(Math.atan2(off,drop)+bend,-2*bend);

      }
      const greet=p===talking?1:0;
      const swing=.41*cos(a)*pace;
      gl.uniform4f(L.root,p.x,floorUnder(p),p.z,p.scale);
      gl.uniform2f(L.yaw,sin(p.angle),cos(p.angle));
      gl.uniform4f(L.rhythm,bob,.125*sin(t*1.17),greet*.33,.004*sin(2*t));
      gl.uniform4fv(L.legs,joints);
      gl.uniform4f(L.arms,-swing-.12,.26+.04*sin(2*t),swing-.13+greet*.41,.25+greet*(1.37+.19*sin(t*4.4)));
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES,0,6);
      gl.depthMask(true);gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES,...parts[p.model]);
    }
    for(const a of attrs)gl.disableVertexAttribArray(a);
  };
}
