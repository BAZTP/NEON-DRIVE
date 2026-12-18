// Atlas: four shops, four construction materials, four plant silhouettes,
// calligraphy, cliff and sky. UVs start at the top left of each painted tile.
const art=/*PAINT*/;
const $=id=>document.getElementById(id), view=$('world');
const PI=Math.PI, TAU=PI*2, {sin,cos,hypot,abs,min,max}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
let seed=52927;
function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
const pick=a=>a[Math.floor(random()*a.length)];
const white=[1,1,1];
const tint=(c,t)=>c.map(v=>v*t);
function rgb(s){return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255)}
const gl=view.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});
let data=[],groups=[],groupStart=0,seconds=0;
function batch(x=0,z=0,r=0){
  if(data.length/9>groupStart)groups.push({x,z,r,start:groupStart,n:data.length/9-groupStart});
  groupStart=data.length/9;
}
function quad(a,b,c,d,col=white,mat=0,uv=[0,0,1,1]){
  const [u,v,f,g]=uv;
  for(const [p,s,t] of [[a,u,g],[b,f,g],[c,f,v],[c,f,v],[d,u,v],[a,u,g]])
    data.push(...p,s,t,mat,...col);
}
function flat(x,y,z,w,d,c,m=0,u=1,v=1){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,[0,0,u,v]);
}
function panel(x,y,z,w,h,ang,col,mat=0,uv){
  const X=cos(ang)*w/2,Z=-sin(ang)*w/2;
  quad([x-X,y,z-Z],[x+X,y,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z],col,mat,uv);
}
function box(x,y,z,w,h,d,c,m=0,top=true){
  panel(x,y,z+d/2,w,h,0,c,m);
  panel(x+w/2,y,z,d,h,PI/2,tint(c,.84),m);
  panel(x,y,z-d/2,w,h,PI,tint(c,.84),m);
  panel(x-w/2,y,z,d,h,-PI/2,tint(c,.96),m);
  if(top)flat(x,y+h,z,w,d,tint(c,1.09));
}
function cylinder(x,y,z,r,s,h,col,m=0,n=16,cap=true,reps=1){
  const p=(a,r,H)=>[x+r*sin(a),H,z+r*cos(a)];
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n;
    const A=p(a,s,y+h),B=p(b,s,y+h);
    const light=.85+.15*cos(a+.86);
    quad(p(a,r,y),p(b,r,y),B,A,tint(col,light),m,[i*reps/n,0,(i+1)*reps/n,1]);
    if(cap)quad(A,B,[x,y+h,z],[x,y+h,z],col);
  }
}
function ribbon(a,b,width,color,vertical=false,mat=0){
  const dx=b[0]-a[0],dz=b[2]-a[2],k=width/(2*(hypot(dx,dz)||1));
  const offset=(p,t)=>vertical?[p[0],p[1]+width*t*.5,p[2]]:[p[0]-dz*k*t,p[1],p[2]+dx*k*t];
  quad(offset(a,-1),offset(b,-1),offset(b,1),offset(a,1),color,mat);
}
const vs=`
attribute vec3 pos,coord,color;
uniform vec3 eye;uniform vec2 yaw,pitch,scale; uniform float pass,clock;uniform vec2 hall;
varying vec3 st,hue,world;varying float dist;
void main(){
  world=pos;st=coord;hue=color;
  vec3 v=pos-eye;
  dist=length(v);
  vec2 light=vec2(pos.x+.68*pos.y,pos.z-.46*pos.y)/(hall.x>0.?12.:139.);
  if(pass>.5){
    gl_Position=vec4(light,-pos.y/85.,1.);
  }else{
    float f=dot(v.xz,vec2(yaw.x,-yaw.y));
    float depth=f*pitch.y+v.y*pitch.x;
    float up=v.y*pitch.y-f*pitch.x;
    vec2 point=vec2(dot(v.xz,yaw.yx),up);
    if(coord.z==40.||coord.z==41.){
      point+=(coord.xy-.5)*color.xy;
      if(coord.z==41.){
        float phase=fract(clock*.43+pos.x*3.4+pos.z*1.23);
        point.y+=phase*color.y*1.38;
        point.x+=sin(clock*1.4+pos.z*5.6+phase*3.4)*color.x*.28;
        hue.z*=sin(phase*3.14159);
      }
    }
    gl_Position=vec4(point*scale,depth*1.00024-.14,depth);
  }
}`;
const fs=`
precision highp float;
varying vec3 st,hue,world;varying float dist;
uniform float pass,evening,clock,px,shadeOn;
uniform sampler2D stores,walls,plants,ink,cliff,sky,shadow,painted;
uniform vec2 hall;
uniform vec3 eye;
vec2 tile(float id,vec2 uv){
  return (vec2(mod(id,2.),floor(id*.5))+.006+.988*uv)*.5;
}
float dark(vec2 uv,float height){
  vec2 raw=texture2D(shadow,uv).rg;
  return step(height+.13,raw.x*85.+raw.y*(85./255.));
}
float visibility(){
  vec2 uv=(world.xz+world.y*vec2(.68,-.46))/(hall.x>0.?24.:278.)+.5;
  if(shadeOn<.5||min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return 0.;
  vec2 d=vec2(px*.54,0.);
  return .25*(dark(uv+d.xy,world.y)+dark(uv-d.xy,world.y)+dark(uv+d.yx,world.y)+dark(uv-d.yx,world.y));
}
// The ceiling and window frames soften the light away from the middle of each room.
vec3 interior(float id,vec2 uv,vec3 albedo){
  if(id>=30.&&id<=33.){
    float i=id-30.;
    vec2 t=vec2((mod(i,2.)+.008+.984*uv.x)*.5,
      i<2.?.006+.440*uv.y:.461+.532*uv.y);
    albedo=texture2D(painted,t).rgb*hue;
  }
  if(id==33.)return mix(albedo,albedo*vec3(.96,.61,.52)+vec3(.17,.035,.08),evening);
  if(id==34.||id==35.){
    vec2 p=world.xz+vec2(.31,1.)*world.y;
    float fiber=texture2D(walls,tile(0.,fract(p*vec2(.16,.86)))).g;
    albedo*=.72+.32*fiber+.036*sin(271.*p.y+sin(p.x*4.+p.y)*1.6);
    if(id==35.)albedo*=.94+.057*cos(p.x*240.);
  }
  if(id==36.)return hue*(1.08+.024*sin(clock*3.4+world.x));
  if(id==28.)return hue*vec3(1.24,1.07,.92)+vec3(.07,.031,.018);
  if(id==37.){
    float u=world.x*3.7,v=world.z*4.3;
    float a=sin(u+.55*sin(v+clock*.65)+clock*.78)+.78*sin(1.4*v+.67*sin(1.19*u-clock*.42));
    float b=sin(v*.76-u*.63+clock*.81)+.7*cos(u*1.27+.45*sin(v-clock*.81));
    float foam=pow(max(0.,1.-abs(a-b)*.55),10.);
    albedo=mix(vec3(.06,.49,.51),vec3(.44,.84,.80),.45+.09*a+.16*b+.21*foam);
    albedo+=.18*vec3(1.,.94,.70)*smoothstep(1.1,1.4,a);
  }
  float shade=visibility();
  float rim=min(hall.x-abs(world.x),hall.y-abs(world.z));
  float warmth=.78+.23*smoothstep(.0,2.4,rim)+.12*smoothstep(2.,3.9,world.y);
  vec2 q=world.xz+vec2(-.68,.45)*world.y;
  float sun=smoothstep(-1.,.7,sin(q.y*1.86+.8))*smoothstep(-3.5,.7,q.x+.19*q.y);
  float pool=exp(-.10*dot(q+vec2(1.,2.),q+vec2(1.,2.)));
  vec3 col=albedo*vec3(1.06,1.,.96)*warmth;
  col*=1.+.23*pool+.23*sun;
  col*=mix(vec3(1.),vec3(.61,.66,.77),shade);
  if(id==30.||id==31.||id==32.)col=mix(col,albedo,.62);
  if(id==38.)col=mix(col,albedo,.75);
  col=mix(col,col*vec3(1.09,.73,.57)+vec3(.025,.012,.057),evening);
  return col+vec3(.038,.019,.006)*min(1.,dist*.12);
}
void main(){
  float id=floor(st.z+.5);
  vec2 uv=st.xy;
  vec4 tex=vec4(1.);
  if(id>=9.&&id<=12.){
    tex=texture2D(plants,tile(id-9.,uv));
    if(tex.a<.48)discard;
  }
  if(pass>.5){
    float h=clamp(world.y/85.,0.,1.)*255.;
    gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);return;
  }
  if(id>=24.&&id<=25.){
    // Every face of the sky uses the same projection, including the zenith.
    vec3 ray=normalize(world-eye);
    float ang=atan(ray.x,-ray.z);
    float u=1.-abs(2.*fract(ang*.318309886+.274)-1.);
    float v=clamp(.831-ray.y*1.19,0.,1.);
    vec3 bg=mix(vec3(.096,.385,.769),texture2D(sky,vec2(u,v)).rgb,smoothstep(.0,.19,v));
    if(id==24.){
      float x=(uv.x-.5)*1.46;
      float edge=max(0.,abs(x)-.491);
      vec2 p=vec2(.5+clamp(x,-.491,.491)-sign(x)*edge*.87,uv.y-edge*.72);
      vec3 rock=mix(texture2D(cliff,clamp(p,0.,1.)).rgb,vec3(.65,.84,.92),.135);
      float rim=.445+.20*max(0.,uv.y-.24)+.013*sin(uv.y*22.+sign(x))+.005*sin(uv.y*54.)+.003*sin(uv.y*141.);
      float mask=smoothstep(.075,.225,p.y)*(1.-smoothstep(rim-.011,rim+.002,abs(x)));
      float woods=smoothstep(.406,.53,abs(x))*smoothstep(.52,.695,uv.y+.033*sin(x*32.));
      vec3 hills=texture2D(sky,vec2(u,clamp(.76+uv.y*.26,.79,.99))).rgb;
      bg=mix(mix(bg,rock,mask),hills,woods*(1.-smoothstep(.59,.715,abs(x))));
    }
    vec3 sunset=mix(vec3(.49,.27,.54),vec3(1.,.61,.32),smoothstep(.0,.71,v));
    bg=mix(bg,bg*vec3(.83,.39,.34)+sunset*.54,evening);
    gl_FragColor=vec4(bg,1.);return;
  }
  if(id>.5&&id<=4.)tex=texture2D(stores,tile(id-1.,uv));
  if(id>=5.&&id<=8.)tex=texture2D(walls,tile(id-5.,fract(uv)));
  if(id>=13.&&id<24.){
    float i=id-13.;
    tex=texture2D(ink,(vec2(mod(i,4.),floor(i*.25))+.003+.994*uv)*.25);
    if(tex.a<.5)discard;
  }
  if(id==26.){
    float grass=texture2D(walls,tile(0.,fract(uv))).g;
    tex.rgb=vec3(.58,.78,.255)*(.55+grass*.58);
  }
  if(id==27.){
    float x=world.x*.34+clock*.61;
    float z=world.z*3.45;
    float wave=sin(x+.86*sin(z*.61-clock))*.5+sin(x*.52+z+clock)*.26+sin(z*1.6+clock)*.15;
    tex.rgb=mix(vec3(.065,.53,.62),vec3(.24,.82,.83),wave*.66+.43);
    tex.rgb+=step(.73,wave)*vec3(.67,.84,.76);
  }
  if(hall.x>0.){
    if(id==40.||id==41.){
      float f=max(0.,1.-length(uv-.5)*2.);
      vec3 tint=id==40.?vec3(1.,.55,.17):vec3(.9,.95,1.);
      gl_FragColor=vec4(tint,hue.z*f*f);return;
    }
    gl_FragColor=vec4(interior(id,uv,tex.rgb*hue),1.);return;
  }
  vec3 col=tex.rgb*hue;
  float sh=visibility();
  if(id==9.||id==10.||id==11.)sh*=.5;
  col*=mix(vec3(1.047,1.025,1.),vec3(.59,.66,.795),sh);
  col=mix(col,col*vec3(1.02,.63,.56)+vec3(.04,.016,.065),evening);
  if(id==28.)col=hue*vec3(1.26,1.21,1.13)+evening*vec3(.3,.15,.04);
  if((id>0.&&id<=4.)||id==7.)col+=evening*vec3(.48,.214,.014)*smoothstep(.36,.8,tex.b+.2*tex.r);
  if(id==8.)col*=.97+.03*cos(world.x*.8)*sin(world.z);
  float fog=1.-exp(-max(0.,dist-8.)*.0034);
  col=mix(col,mix(vec3(.77,.886,.97),vec3(1.,.64,.52),evening),min(.83,fog));
  gl_FragColor=vec4(col,1.);
}`;

function scriptAtlas(){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d');
  ['火','一楽','忍','湯','茶','葉','門','道場','花','市','木ノ葉'].forEach((s,i)=>{
    g.save();g.translate((i%4)*256+128,Math.floor(i/4)*256+128);
    if(i===8){
      for(const [r,color] of [[122,'#543220'],[115,'#efcf94'],[98,'#ac2d20'],[82,'#fff1cb'],[62,'#cb3223'],[41,'#fff1cb'],[20,'#822117']]){
        g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
      }
      g.restore();return;
    }
    if(i===0){
      g.fillStyle='#ffedbd';g.strokeStyle='#623725';g.lineWidth=8;
      g.beginPath();g.arc(0,0,121,0,TAU);g.fill();g.stroke();
    }else{
      g.fillStyle=['#922c27','#f9d894','#203e4d'][i%3];g.fillRect(-128,-128,256,256);
      g.strokeStyle='#ffd990';g.lineWidth=5;g.strokeRect(-120,-120,240,240);
    }
    if(i===1){s='一楽拉麺';g.scale(.65,2.19)}
    if(i===3){g.fillStyle='#143760';g.fillRect(-128,-128,256,256);g.scale(.52,1)}
    if(i===10)g.scale(.85,1.66);
    g.font='900 '+(i===0?164:s.length===1?172:s.length===2?114:74)+'px "Noto Serif CJK JP",serif';
    g.fillStyle=i===0||i%3===1?'#3f2620':'#fff4cf';g.textBaseline='middle';g.textAlign='center';
    g.fillText(s,0,-5);g.restore();
  });
  return c;
}
let draw3D;
async function setupGL(){
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const U=name=>gl.getUniformLocation(program,name);
  const images=await Promise.all(art.map(async src=>{
    const img=new Image();img.src=src;await img.decode();return img;
  }));
  images.splice(3,0,scriptAtlas());
  const textures=images.map((img,i)=>{
    const size=i>=4?2048:1024;
    const c=document.createElement('canvas');c.width=size;c.height=1024;
    c.getContext('2d').drawImage(img,0,0,size,1024);
    const t=gl.createTexture();const unit=i===6?7:i;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(U(['stores','walls','plants','ink','cliff','sky','painted'][i]),unit);
    return t;
  });
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  const count=streetEnd;data=[];
  const attrs=['pos','coord','color'].map(name=>gl.getAttribLocation(program,name));
  const drawPeople=peopleRenderer();
  gl.enable(gl.DEPTH_TEST);
  // Keep the outdoor shadow map. A second, smaller one is reused for the active room.
  const maxSize=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const fb=gl.createFramebuffer(),depth=gl.createRenderbuffer();
  function makeShadow(size){
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    return {size,texture};
  }
  const outside=makeShadow(min(2048,maxSize)),inside=makeShadow(min(1024,maxSize));
  gl.uniform1i(U('shadow'),6);
  let current;
  function setShadow(r){
    const map=r?inside:outside,{size,texture}=map;
    gl.uniform2f(U('hall'),r?r.w:0,r?r.d:0);
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1f(U('px'),1/size);
    if(!map.baked||map.baked!==current){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      map.valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      if(map.valid){
        gl.viewport(0,0,size,size);gl.clearColor(0,0,0,1);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(U('shadow'),0);gl.uniform1f(U('pass'),1);
        const first=r?r.furniture:shadowStart;
        gl.drawArrays(gl.TRIANGLES,first,(r?r.end:count)-first);
        gl.uniform1f(U('pass'),0);gl.uniform1i(U('shadow'),6);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);map.baked=current;
    }
    gl.uniform1f(U('shadeOn'),map.valid?1:0);
  }
  draw3D=(cam,night)=>{
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    attrs.forEach((p,i)=>{gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.FLOAT,false,36,i*12)});
    if(current!==(room||outside)){current=room||outside;setShadow(room)}
    const w=view.width,h=view.height;
    const scale=chatZoom/Math.tan((w<h?73:61)*PI/360);
    gl.viewport(0,0,w,h);
    gl.clearColor(lerp(.127,.29,night),lerp(.474,.33,night),lerp(.831,.56,night),1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const fx=sin(cam.yaw),fz=-cos(cam.yaw);
    gl.uniform3f(U('eye'),cam.x,cam.y,cam.z);gl.uniform2f(U('yaw'),fx,-fz);
    gl.uniform2f(U('pitch'),sin(cam.pitch),cos(cam.pitch));gl.uniform2f(U('scale'),scale*h/w,scale);
    gl.uniform1f(U('evening'),night);gl.uniform1f(U('clock'),seconds);
    if(room){
      gl.drawArrays(gl.TRIANGLES,room.start,room.end-room.start);
      if(!memories.has(room.id))gl.drawArrays(gl.TRIANGLES,room.end,room.fx-room.end);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES,room.fx,room.last-room.fx);
      gl.depthMask(true);gl.disable(gl.BLEND);drawPeople(cam,night,scale);
      return;
    }
    for(const b of groups){
      if(b.r>0){
        const x=b.x-cam.x,z=b.z-cam.z;
        if((x*fx+z*fz)<-b.r-cam.y*1.6)continue;
      }
      gl.drawArrays(gl.TRIANGLES,b.start,b.n);
    }
    drawPeople(cam,night,scale);
  };
}
