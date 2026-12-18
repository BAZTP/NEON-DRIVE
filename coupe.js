// The coupe is built once per garage configuration in local coordinates.
// Mesh format: position, smooth normal, base RGB, surface type.
function coupeMesh({id,paint,rim,neon,rgb,cross,norm}) {
  const data=[], pi=Math.PI, tau=pi*2;
  const color=[...paint,1], glass=[.017,.039,.062,2], carbon=[.036,.047,.061,3],
    recess=[.009,.012,.017,0], rubber=[.029,.033,.04,0], chrome=[.46,.5,.54,4],
    red=[1,.025,.045,5], hot=[1,.24,.19,5], brake=[1,.04,.02,6],
    white=[.78,.96,1,7], nitro=[.17,.82,1,8], wheel=[...rgb(['96a1b2','20242b','d6a158'][rim]),9];
  const diff=(a,b)=>a.map((v,i)=>v-b[i]);
  function surface(n,m,fn,mat) {
    const grid=[];
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++) {
      const u=i/n,v=j/m,e=.0001;
      const dx=diff(fn(u+e,v),fn(u-e,v)), dy=diff(fn(u,v+e),fn(u,v-e));
      grid.push([...fn(u,v),...norm(cross(dx,dy)),...mat]);
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
      const a=i*(m+1)+j,b=a+m+1;
      data.push(...grid[a],...grid[a+1],...grid[b],...grid[b],...grid[a+1],...grid[b+1]);
    }
  }
  const lerp=(a,b,t)=>a+(b-a)*t;
  function block(x,y,z,w,h,d,mat) {
    for(let s of [-1,1]) {
      surface(1,1,(u,v)=>[x+w*(u-.5),y+h*(v-.5),z+s*d*.5],mat);
      surface(1,1,(u,v)=>[x+w*(u-.5),y+s*h*.5,z+d*(v-.5)],mat);
      surface(1,1,(u,v)=>[x+s*w*.5,y+h*(u-.5),z+d*(v-.5)],mat);
    }
  }
  function oval(x,y,z,w,h,d,mat) {
    surface(18,10,(u,v)=>[x+w*Math.sin(u*tau)*Math.sin(v*pi),y+h*Math.cos(v*pi),
      z+d*Math.cos(u*tau)*Math.sin(v*pi)],mat);
  }
  // Smooth Hermite interpolation through the bumper, waist and fender profiles.
  function curve(points,t) {
    let i=0;
    while(i<points.length-2 && t>points[i+1][0])i++;
    const [x,a]=points[i], [x1,b]=points[i+1], [xp,p]=points[Math.max(0,i-1)],
      [xn,n]=points[Math.min(points.length-1,i+2)], h=x1-x, f=(t-x)/h;
    return lerp(a,b,f*f*(3-2*f))+h*f*(1-f)*((1-f)*(b-p)/(x1-xp)-f*(n-a)/(xn-x));
  }
  const width=y=>curve([[.12,1.045],[.22,1.065],[.36,1.093],[.53,1.048],
    [.62,1.065],[.78,1.097],[.92,1.073],[.985,1.01],[1.03,.936]],y);
  const tail=y=>curve([[.12,-2.19],[.26,-2.32],[.43,-2.37],[.55,-2.335],
    [.61,-2.29],[.84,-2.297],[.91,-2.35],[.98,-2.34],[1.03,-2.25]],y);
  const rear=(x,y)=>tail(y)+.072*x*x+.195*Math.pow(x/width(y),10);
  const waist=z=>curve([[-2.05,1],[-1.48,1.025],[-.58,.921],[.48,.911],[1.46,.954],[2.24,.615]],z);
  const broad=z=>curve([[-2.05,1.074],[-1.45,1.13],[-.58,1.017],[.45,1.008],[1.45,1.098],[2.24,.94]],z);
  surface(48,32,(u,v)=>{
    const y=.12+v*.91,x=(u*2-1)*width(y);
    return [x,y,rear(x,y)];
  },color);
  surface(40,6,(u,v)=>{
    const x=(u*2-1)*width(1.03);
    return [x,1.03+.025*v*(1-x*x),lerp(rear(x,1.03),-1.92,v)];
  },color);
  surface(40,42,(u,v)=>{
    const z=-2.05+4.29*v,x=2*u-1;
    return [x*broad(z),waist(z)+.055*(1-x*x)-.086*Math.pow(x,10),z];
  },color);
  block(0,.44,2.18,1.88,.40,.13,color);
  block(0,.38,2.255,1.23,.35,.04,recess);
  block(0,.163,2.19,1.95,.065,.29,carbon);
  block(0,.181,0,1.94,.115,4.35,recess);

  // Rear glazing and roof. A short upright hatch and a lower exotic roofline
  // give the different wheelbases distinct side profiles.
  const start=[-1.62,-1.38,-1.9,-1.31,-1.7][id], roof=[1.46,1.51,1.62,1.45,1.33][id];
  const roofStart=id===2?-1.27:-.62;
  const cabin=(x,t)=>[x*(.87-.177*t),lerp(1.008,roof,t)+.051*Math.sin(pi*t)-.064*x*x,
    lerp(start,roofStart,t)+.103*x*x];
  surface(28,14,(u,v)=>cabin(u*2-1,v),glass);
  for(let j=1;j<10;j++)surface(16,1,(u,v)=>{
    const [x,y,z]=cabin(1.91*(u-.5),.09*j+v*.004);
    return [x,y+.002,z-.002];
  },[.11,.115,.125,0]);
  surface(26,12,(u,v)=>{
    const x=u*2-1;
    return [x*.716,roof+.039*Math.sin(pi*v)-.064*x*x,lerp(roofStart-.025,.475,v)+.103*x*x];
  },id===1?color:carbon);
  surface(24,12,(u,v)=>{
    const x=u*2-1;
    return [x*(.704+.15*v),lerp(roof,.91,v)-.064*x*x+.05*Math.sin(v*pi),
      .46+v*.94+.105*x*x*(1-v)];
  },glass);
  for(let s of [-1,1]){
    surface(24,12,(u,v)=>[s*lerp(.9,.699,v),lerp(.88,roof-.062,v)+.033*Math.sin(v*pi),
      lerp(lerp(start+.16,roofStart+.095,v),lerp(1.42,.57,v),u)],glass);
    surface(8,22,(u,v)=>{
      const [x,y,z]=cabin(s*(.928+.15*u),v);
      return [x,y+.018-.04*u*u,z-.009];
    },color);
    surface(8,18,(u,v)=>[s*lerp(.944,.723,v),lerp(.899,roof-.042,v),
      lerp(start+.065,roofStart+.06,v)+(.1+.43*(1-v))*u],color);
    surface(10,2,(u,v)=>[s*(.985-.052*v),.89+.066*v,lerp(-1.36,1.31,u)],carbon);
    block(s*.973,.894,.71,.18,.052,.094,carbon);
    oval(s*1.113,.953,.705,.153,.077,.118,color);
    oval(s*1.117,.951,.663,.128,.061,.086,glass);
    // Sculpted flanks, cut around each tire.
    surface(108,14,(u,v)=>{
      let z=-2.055+4.295*u;
      let dz=Math.abs(z)-1.45;
      let bottom=Math.abs(dz)<.484?.424+Math.sqrt(Math.max(0,.484**2-dz*dz)):.155;
      return [s*(broad(z)-.047*(1-v)+.025*Math.sin(v*8)),lerp(bottom,waist(z)-.071,v),z];
    },color);
    surface(9,22,(u,v)=>{
      const y=.12+.87*v,x=width(y);
      return [s*lerp(x,broad(-2.03)-.036*(1-v),u),y-.04*u*v,lerp(rear(x,y),-2.025,u)];
    },color);
    block(s*1.002,.147,0,.155,.092,2.04,carbon);
    block(s*1.076,.161,0,.018,.027,1.86,[...neon,7]);
    block(s*1.032,.77,-.43,.04,.034,.22,chrome);
    // Door shut lines, sill and wing mirrors catch the passing shop lights.
    for (const edge of [-.78,.845])surface(2,14,(u,v)=>{
      const z=edge*(.94+.06*v)+.008*u;
      return [s*(broad(z)-.047*(1-v)+.025*Math.sin(v*8)+.009),lerp(.155,waist(z)-.071,v),z];
    },recess);
    surface(2,8,(u,v)=>[s*(.91-.199*v),lerp(.898,roof-.062,v),-.46+.065*u+.122*v],carbon);
    for(const axle of [-1.45,1.45]){
      surface(44,7,(u,v)=>{
        const theta=pi*u,r=.468+.083*v;
        return [s*(1.143+.018*Math.sin(v*pi)-.066*v),
          .411+r*Math.sin(theta),axle+r*Math.cos(theta)];
      },color);
      // Rounded sidewalls and polished rim lips.
      const tire=(x,r,t)=>[s*x,.427+r*Math.sin(t),axle+r*Math.cos(t)];
      surface(40,12,(u,v)=>tire(.968+.166*Math.sin(tau*v),.372+.057*Math.cos(tau*v),tau*u),rubber);
      surface(40,2,(u,v)=>tire(1.104,.34*v,tau*u),recess);
      surface(40,6,(u,v)=>tire(1.118+.018*Math.sin(tau*v),.322+.019*Math.cos(tau*v),tau*u),wheel);
      surface(36,1,(u,v)=>tire(1.108,.24*v,tau*u),[.125,.137,.16,0]);
      for(let k=0;k<10;k++)for(let arm of [-1,1]){
        surface(2,4,(u,v)=>tire(1.112+.017*v,.316*v,
          tau*k/10+arm*(.031+.103*v*v)+u*.072),wheel);
      }
      oval(s*1.13,.427,axle,.021,.072,.072,chrome);
    }
    // Lamp cavities follow the curved bumper. The outer blades sweep upward.
    const strip=(from,to,y,h,bend,depth,mat)=>{
      surface(20,2,(u,v)=>{
        const x=lerp(from,to,u), cy=y+h*v+bend*u*u;
        return [s*x,cy,rear(x,cy)-depth];
      },mat);
    };
    strip(0,1.047,.594,.25,.038,.01,recess);
    strip(.26,1.02,.64,.158,.033,.019,[.22,.005,.017,3]);
    strip(.283,1.01,.769,.028,.042,.028,red);
    strip(.294,1.01,.787,.008,.042,.03,hot);
    strip(.37,.97,.663,.019,.037,.031,red);
    for(let j=0;j<7;j++){
      let x=.402+j*.08;
      strip(x,x+.049,.688+.004*j,.052,.012,.036,id===3?hot:brake);
    }
    strip(.768,.98,.357,.028,.015,.018,red);
    strip(.69,1.04,.20,.122,.042,.015,carbon);
    block(s*.73,.546,2.249,.399,.083,.05,white);
    block(s*.734,.541,2.252,.32,.031,.054,chrome);
  }
  // Diffuser, twin rolled titanium exhausts, plate and trunk badges.
  surface(46,6,(u,v)=>{
    const x=(u-.5)*2.09;
    return [x,.114+.182*v+.065*x*x,-2.417+.188*x*x-.04*v];
  },carbon);
  for(let s of [-1,1]){
    block(.93*s,.231,-1.554,.365,.388,.775,rubber);
    for(let i=0;i<4;i++)block((.83+.072*i)*s,.184,-1.949,.022,.318,.006,recess);
    for(let i=0;i<3;i++)block(s*(.52+i*.068),.372,-2.37+i*.009,.025,.096,.034,recess);
  }
  block(0,.127,-2.337,2.07,.046,.18,carbon);
  for(let j=-3;j<=3;j++)block(j*.155,.138,-2.369,.022,.165,.21,carbon);
  for(let s of [-1,1])for(let k=0;k<2;k++){
    const x=s*(.662+.184*k);
    const exhaust=(r,u,z)=>[x+r*Math.cos(tau*u),.254+r*Math.sin(tau*u),z];
    surface(24,8,(u,v)=>exhaust(.083+.009*Math.cos(tau*v),u,-2.422+.015*Math.sin(tau*v)),chrome);
    surface(24,1,(u,v)=>exhaust(.089*v,u,-2.405),recess);
    surface(24,1,(u,v)=>exhaust(.077*v,u,-2.411),nitro);
    surface(18,14,(u,v)=>exhaust(.075*(1-v*v)*(1+.09*Math.sin(17*v)),u,-2.415-v*.54),nitro);
  }
  block(0,.471,-2.367,.615,.227,.044,recess);
  block(0,.473,-2.396,.508,.164,.018,chrome);
  block(0,.473,-2.407,.484,.142,.01,carbon);
  // Stamped letters face the chase camera (local X points to screen left).
  const letters = [
    [17,25,25,21,19,19,17], [31,16,16,30,16,16,31],
    [14,17,17,17,17,17,14], [17,25,25,21,19,19,17]
  ];
  letters.forEach((rows,i)=>rows.forEach((row,j)=>{
    for(let k=0;k<5;k++)if(row & (16>>k)){
      const x=(10.5-i*6-k)*.018,y=.473+(3-j)*.015;
      surface(1,1,(u,v)=>[x+u*.0168,y+v*.0152,-2.419],white);
    }
  }));
  for(let s of [-1,1])surface(2,1,(u,v)=>[s*(.1*u+.022*v),.686+.079*u,-2.331],chrome);
  surface(44,4,(u,v)=>{
    const x=(u-.5)*1.87;
    return [x,1.012+.013*v-.028*x*x,-2.35+.088*x*x+.117*v];
  },carbon);
  block(0,.922,-2.356,.48,.018,.018,brake);
  block(0,1.075,start+.088,.45,.023,.045,brake);
  if(id!==1){
    const y=[1.264,0,1.623,1.17,1.216][id],z=id===2?-1.954:-2.075;
    for(let s of [-1,1]){
      surface(2,1,(u,v)=>[s*(.613+.058*v),1.027+(y-1.027)*v,z+.2-.27*v+.142*u],carbon);
      block(s*.613,1.045,z+.24,.091,.026,.256,carbon);
      block(s*.66,y+.005,z+.016,.051,.045,.165,carbon);
      block(s*1.086,y+.048,z,.026,.155,.364,carbon);
    }
    surface(38,10,(u,v)=>{
      const x=2*u-1;
      return [x*1.09,y+.049*x*x+.038*(1-v)**2,z+(v-.5)*.315-.069*x*x];
    },carbon);
    surface(38,1,(u,v)=>{
      const x=2*u-1;
      return [x*1.09,y+.049*x*x+.038-.04*v,z-.158-.069*x*x];
    },carbon);
  }
  return new Float32Array(data);
}

function createCoupe(gl, shader, textures, helpers) {
  const vertex = `
  attribute vec3 position, normal;
  attribute vec4 material;
  uniform vec2 origin,heading;
  uniform vec3 scale;
  uniform float spin,time;
  uniform mat4 m;
  varying vec3 world,N;
  varying vec4 tint;
  void main(){
    vec3 p=position, n=normal;
    if(material.a==8.){
      float trail=max(0.,-2.42-p.z);
      p.y+=trail*(.022*sin(42.*p.z+time*.063)+.041*cos(p.x*21.+time*.034));
      p.z+=trail*(.23*sin(p.x*8.+time*.041)+.13*cos(time*.08+p.y*11.));
    }
    if(material.a>8.5){
      vec2 hub=vec2(.427,sign(p.z)*1.45);
      mat2 rot=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
      p.yz=rot*(p.yz-hub)+hub;
      n.yz=rot*n.yz;
    }
    mat2 yaw=mat2(heading.y,-heading.x,heading.x,heading.y);
    p*=scale;
    world=vec3(0.,p.y,0.);
    world.xz=origin+yaw*p.xz;
    N=n/scale;
    N.xz=yaw*N.xz;
    tint=material;
    gl_Position=m*vec4(world,1.);
  }`;
  const fragment = `
  precision highp float;
  varying vec3 world,N;
  varying vec4 tint;
  uniform sampler2D shops,towers;
  uniform vec3 eye;
  uniform float dawn,braking,boost,time;
  // Approximate parallax against a pair of nearby walls and overhead light bars.
  vec3 env(vec3 r){
    vec2 ray=r.xz/(.13+length(r.xz));
    vec2 at=world.xz+ray*13.;
    float u=(at.x+at.y)*.047;
    float v=1.-r.y*1.46;
    vec3 street=texture2D(shops,vec2(u,v),1.).rgb;
    vec3 office=texture2D(towers,vec2(u,r.y),1.6).rgb;
    vec3 sky=mix(vec3(.19,.38,.55),vec3(.95,.51,.35),dawn);
    vec3 c=mix(street,office,smoothstep(.32,.55,r.y));
    c=mix(c,sky,smoothstep(.56,.94,r.y));
    c*=smoothstep(-.56,.04,r.y);
    float strip=abs(fract(dot(world.xz,vec2(.041))+r.z*1.63+r.x*.24)-.5);
    c+=vec3(.79,.93,1.)*(1.-smoothstep(.007,.032,strip))*smoothstep(.42,.78,r.y);
    return c;
  }
  void main(){
    vec3 V=normalize(eye-world), n=normalize(N);
    if(dot(n,V)<0.)n=-n;
    float f=pow(1.-max(0.,dot(n,V)),4.);
    vec3 R=reflect(-V,n);
    float k=tint.a;
    vec3 c=tint.rgb;
    if(k>7.5&&k<8.5&&boost<.5)discard;
    if(k>4.5&&k<8.5){
      if(k<5.5)c+=vec3(.13,.13,.08)*braking;
      else if(k<6.5)c=mix(vec3(.44,.002,.019),vec3(1.,.27,.17),braking);
      else if(k>7.5){
        float heat=.5+.5*sin(time*.056+world.y*81.+world.x*25.);
        c=mix(vec3(.13,.34,1.),vec3(.86,.98,1.),heat);
      }
    }else{
      vec3 reflection=env(R);
      float light=clamp(n.y*.67+.47,.07,1.);
      float ao=smoothstep(.065,.54,world.y);
      float sweep=.5+.5*sin((world.z+world.x)*.36);
      vec3 key=mix(vec3(.1,.79,1.),vec3(1.,.14,.33),smoothstep(-.45,.45,n.x));
      if(k<.5)c*=.48+light;
      else if(k<1.5){
        c=pow(c,vec3(1.18))*(.18+.48*light+.16*sweep);
        c*=.78+.22*smoothstep(.26,.82,world.y);
        c+=reflection*(.105+.29*f+.072*light);
        float side=pow(abs(n.x),5.);
        c+=key*(.045+.11*sweep)*side;
        c+=tint.rgb*(.18+.22*light)*side;
        c+=pow(reflection,vec3(3.))*.22;
        c+=vec3(.61,.83,1.)*pow(max(0.,R.y),70.)*.36;
      }else if(k<2.5)c+=reflection*(.34+.6*f);
      else if(k<3.5)c+=reflection*(.11+.43*f);
      else c=c*(.27+.81*light)+reflection*.62;
      c*=.44+.56*ao;
      c+=c*vec3(.27,.15,.12)*dawn;
    }
    gl_FragColor=vec4(c,1.);
  }`;
  const program=gl.createProgram(), buffer=gl.createBuffer();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const uniform=name=>gl.getUniformLocation(program,name);
  const layout=['position','normal','material'].map(name=>gl.getAttribLocation(program,name));
  let key='', count=0;
  return function drawCar({m,eye,car,model,id,paint,neon,rim,spin,dawn,braking,boost}) {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const next=[id,rim,...paint,...neon].join(',');
    if(key!==next){
      const data=coupeMesh({...helpers,id,paint,neon,rim});
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      count=data.length/10;
      key=next;
    }
    textures(program);
    gl.uniformMatrix4fv(uniform('m'),false,m);
    gl.uniform3fv(uniform('eye'),eye);
    gl.uniform2f(uniform('origin'),car.x,car.z);
    gl.uniform2f(uniform('heading'),Math.sin(car.a),Math.cos(car.a));
    gl.uniform3f(uniform('scale'),model.width,1,model.length);
    gl.uniform1f(uniform('spin'),spin);
    gl.uniform1f(uniform('dawn'),dawn);
    gl.uniform1f(uniform('braking'),braking);
    gl.uniform1f(uniform('boost'),boost);
    gl.uniform1f(uniform('time'),performance.now());
    layout.forEach((slot,i)=>{
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot,i===2?4:3,gl.FLOAT,false,40,i*12);
    });
    gl.drawArrays(gl.TRIANGLES,0,count);
    layout.forEach(slot=>gl.disableVertexAttribArray(slot));
  };
}
