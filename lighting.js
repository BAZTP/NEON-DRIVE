// Power-of-two atlases keep mipmapping and wrapping available on WebGL 1.
function streetTextures(gl) {
  const textures = ['shops','towers','signs','road'].map((name,i)=>{
    const texture=gl.createTexture(), image=new Image();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,
      new Uint8Array(i===3?[114,114,114,255]:[20,39,57,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    image.onload=()=>{
      // WebGL cannot upload file:// images on browsers with opaque file origins.
      if(location.protocol==='file:' && !image.src.startsWith('data:'))return;
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      const ext=i===3 && gl.getExtension('EXT_texture_filter_anisotropic');
      if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(2,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    };
    image.src=gameImage('assets/'+name+'.webp');
    return texture;
  });
  return function bind(program) {
    textures.forEach((texture,i)=>{
      gl.activeTexture(gl.TEXTURE1+i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.uniform1i(gl.getUniformLocation(program,['shops','towers','signs','roadTex'][i]),1+i);
    });
    gl.activeTexture(gl.TEXTURE0);
  };
}

const cityFragment = `
precision highp float;
varying vec3 v, p;
varying float d;
uniform vec2 player,forward;
uniform vec3 eye, underglow;
uniform float pass,reflectOn,wet,dawn,film,braking,tide;
uniform sampler2D shops,towers,signs,roadTex,reflection;
uniform mat4 reflectionM;
uniform vec2 reflectionSize;

float stripe(float x,float width,float aa){
  return 1.-smoothstep(width-aa,width+aa,abs(x));
}
vec3 asphalt(vec3 V) {
  vec2 q=p.xz;
  vec2 grid=abs(mod(q+37.,74.)-37.);
  float along=max(grid.x,grid.y), across=min(grid.x,grid.y);
  if(q.y>306. && q.y<434.){
    if(min(abs(q.x),abs(abs(q.x)-222.))>10.){
      vec2 waveUV=q*vec2(.012,.074)+vec2(.021,-.03)*tide;
      float wave=texture2D(roadTex,waveUV).r-.45;
      vec3 lagoon=vec3(.009,.094,.16)+vec3(.03,.25,.36)*wave;
      if(reflectOn>.5){
        vec4 clip=reflectionM*vec4(p,1.);
        vec2 t=clip.xy/max(.001,clip.w)*.5+.5;
        lagoon+=texture2D(reflection,t+wave*vec2(.025,.23)).rgb*vec3(.47,.7,.9);
      }
      return lagoon;
    }
    along=18.+mod(q.y,9.);
    across=grid.x;
  }
  float aa=min(.18,.00038*dot(p-eye,p-eye)+.004);
  float lane = stripe(across-4.7,.075,aa)*step(4.8,mod(along,9.));
  float edges = stripe(across-9.6,.11,aa);
  float center = stripe(across-.15,.068,aa);
  float crossing = stripe(along-9.6,1.38,aa)*stripe(mod(across+.8,1.6)-.8,.39,aa)*step(across,8.6);
  float stopLine=stripe(along-12.,.185,aa)*step(across,9.6);
  float straight=step(12.4,along);
  vec3 paint=vec3(.97,.62,.078)*center*straight+vec3(.69,.79,.87)*max(max(lane,edges)*straight,max(crossing,stopLine));
  float grain = texture2D(roadTex,q*.17,-.65).r;
  float cracks = texture2D(roadTex,q*.047).r;
  float water = wet*smoothstep(.28,.58,cracks+.32*(grain-.45));
  float grit = clamp(.48+(grain-.45)*3.7+(cracks-.45)*1.35,.02,1.);
  vec3 col = vec3(.046,.061,.079)*(.26+1.48*grit)+paint*(.42+.61*grit);
  vec2 delta = q-player;
  float front = dot(delta,forward), side=abs(dot(delta,vec2(forward.y,-forward.x)));
  float beam = (1.-smoothstep(1.2,2.5+max(0.,front)*.21,side))*smoothstep(.8,3.,front)*(1.-smoothstep(5.,34.,front));
  float lamp = max(0.,1.-length(vec2(across-8.,min(abs(along-18.),37.-along)))*.13);
  col += (.26+grit)*vec3(.27,.42,.54)*(beam+lamp*lamp*.55);
  col += (1.-wet)*vec3(.04,.034,.03);
  if(reflectOn>.5){
    vec4 rp=reflectionM*vec4(p,1.);
    vec2 uv=rp.xy/max(.001,rp.w)*.5+.5;
    float ripple = texture2D(roadTex,q*vec2(.23,.35),-1.).r-.45;
    vec2 offset=vec2(grain-.45,ripple*3.8+cracks-.45)*(.017+.081*(1.-water))/(1.+d*.026);
    vec2 smear=vec2(0.,.004+.017*(1.-water));
    vec2 t=clamp(uv+offset,.001,.999);
    vec3 ref=texture2D(reflection,t).rgb*.56;
    ref+=.22*(texture2D(reflection,t+smear).rgb+texture2D(reflection,t-smear).rgb);
    float fresnel=pow(1.-clamp(V.y,0.,1.),3.);
    col+=ref*(.3+.56*water+.26*fresnel)*(.46+grit*.82)*(1.-.43*paint.b);
  }
  // Occlusion, neon spill and long broken taillight reflections.
  float shadow=(1.-smoothstep(1.05,1.58,side))*(1.-smoothstep(2.08,2.92,abs(front)));
  col*=1.-.96*shadow;
  col+=underglow*exp(-5.*abs(side-1.06))*(1.-smoothstep(1.,2.55,abs(front)))*(.21+grit*.28);
  float behind=max(0.,-front-2.24);
  float red=exp(-behind*1.02-abs(side-.73)*3.6)*smoothstep(2.05,2.32,-front);
  col+=vec3(1.,.015,.026)*red*(.25+wet*.91+braking*.53)*(.18+grit);
  return col;
}
void main(){
  if(pass>.5&&p.y<.12)discard;
  vec3 V=normalize(eye-p);
  vec3 col=v;
  if (v.r>3.5) col=texture2D(signs,v.gb).rgb*1.28;
  else if (v.r>2.5) col=texture2D(towers,v.gb).rgb*vec3(.72,.86,.98);
  else if (v.r>1.5) col=texture2D(shops,v.gb).rgb*1.11;
  else if (p.y<.012) col=asphalt(V);
  else if (v.r<.3&&v.b<.46) {
    float splash = (1.-smoothstep(0.,.4,p.y));
    col*=.56+texture2D(roadTex,p.xz*.13).r*.52;
    col+=vec3(.018,.054,.086)*splash;
  } else col*=1.26;
  vec3 mist=mix(vec3(.12,.31,.43),vec3(.93,.49,.38),dawn);
  float dist=length(p-eye);
  float fog=1.-exp(-max(dist-8.,0.)*.0068);
  col+=dawn*vec3(.19,.093,.063);
  col=mix(col,mist*(1.-smoothstep(6.,110.,p.y)*.62),fog*.93);
  gl_FragColor=vec4(col,1.);
}`;

// Filter the bright parts at three scales before compositing. Filtering at
// reduced resolution keeps the halo wide without a large full-screen kernel.
function makeBloom(gl,shader,target) {
  const quad=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  function program(source){
    const p=gl.createProgram();
    gl.attachShader(p,shader(gl.VERTEX_SHADER,`
      attribute vec2 q; varying vec2 uv;
      void main(){uv=q*.5+.5;gl_Position=vec4(q,0.,1.);}`));
    gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform sampler2D image;
      uniform vec2 px;
      `+source));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const down=program(`
    uniform float extract;
    vec3 tap(vec2 offset) {
      vec3 c=texture2D(image,uv+offset*px).rgb;
      return c*mix(1.,smoothstep(.71,1.,max(c.r,max(c.g,c.b))),extract);
    }
    void main(){
      vec3 b=tap(vec2(0.))*.2;
      b+=.2*(tap(vec2(-1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,-1.))+tap(vec2(1.,1.)));
      gl_FragColor=vec4(b,1.);
    }`);
  const composite=program(`
    uniform sampler2D nearLight,midLight,farLight;
    uniform float speed;
    vec3 blur(sampler2D tex,vec2 r){
      return .25*(texture2D(tex,uv+r).rgb+texture2D(tex,uv-r).rgb+
                   texture2D(tex,uv+vec2(r.x,-r.y)).rgb+texture2D(tex,uv+vec2(-r.x,r.y)).rgb);
    }
    void main(){
      vec4 base=texture2D(image,uv);
      vec2 ray=uv-vec2(.5,.59);
      float k=smoothstep(.17,.53,abs(ray.x)+max(0.,ray.y)*.53);
      vec3 c=base.rgb;
      vec3 l=texture2D(image,uv-vec2(px.x,0.)).rgb;
      vec3 r=texture2D(image,uv+vec2(px.x,0.)).rgb;
      vec3 t=texture2D(image,uv+vec2(0.,px.y)).rgb;
      vec3 b=texture2D(image,uv-vec2(0.,px.y)).rgb;
      float edge=smoothstep(.18,.68,max(length(l-r),length(t-b)));
      c=mix(c,(l+r+t+b)*.25,.29*edge);
      if(speed*k>.01){
        vec3 motion=c;
        for(int i=1;i<=6;i++) motion+=texture2D(image,uv-ray*float(i)*speed*k*.011).rgb;
        c=mix(c,motion/7.,min(.84,speed*k*1.4));
      }
      vec3 light=blur(nearLight,px*2.4)*.42+blur(midLight,px*7.)*.62+blur(farLight,px*18.)*.77;
      light+=blur(midLight,px*vec2(18.,1.))*.19;
      c+=light*(1.-.74*c);
      c=clamp((c-.051)*1.072+.031,0.,1.);
      c=mix(vec3(dot(c,vec3(.23,.64,.13))),c,1.10);
      c*=1.-.40*dot(uv-.5,uv-.5);
      gl_FragColor=vec4(c,max(base.a,length(light)*.75));
    }`);
  let levels=[];
  function resize(w,h){
    if(levels.length && levels[0].w===w && levels[0].h===h)return levels[0];
    for(const t of levels){
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fb);
      gl.deleteRenderbuffer(t.depth);
    }
    levels=[];
    for(const scale of [1,3,9,24]){
      const t=target(Math.max(1,Math.ceil(w/scale)),Math.max(1,Math.ceil(h/scale)));
      if(!t)throw Error('Bloom framebuffer unavailable');
      levels.push(t);
    }
    return levels[0];
  }
  function render(speed){
    gl.disable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    for(let i=1;i<=4;i++){
      const final=i===4,p=final?composite:down;
      const dst=final?levels[0]:levels[i],src=levels[final?0:i-1];
      gl.bindFramebuffer(gl.FRAMEBUFFER,final?null:dst.fb);
      gl.viewport(0,0,dst.w,dst.h);
      gl.useProgram(p);
      const attr=gl.getAttribLocation(p,'q');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,2,gl.FLOAT,false,8,0);
      const bind=(name,unit,t)=>{
        gl.activeTexture(gl.TEXTURE0+unit);
        gl.bindTexture(gl.TEXTURE_2D,t.tex);
        gl.uniform1i(gl.getUniformLocation(p,name),unit);
      };
      bind('image',0,src);
      gl.uniform2f(gl.getUniformLocation(p,'px'),1/src.w,1/src.h);
      if(final){
        bind('nearLight',1,levels[1]);
        bind('midLight',2,levels[2]);
        bind('farLight',3,levels[3]);
        gl.uniform1f(gl.getUniformLocation(p,'speed'),speed);
      }else gl.uniform1f(gl.getUniformLocation(p,'extract'),i===1?1:0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disableVertexAttribArray(attr);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST);
  }
  return {resize,render};
}

// Depth-tested additive sprites model the light scattered by the damp air.
// Their centres are attached to fixtures in 3D, including moving headlights.
function createHalos(gl,shader,fixtures) {
  const program=gl.createProgram(), buffer=gl.createBuffer();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
    attribute vec3 point;
    attribute vec4 color;
    varying vec3 radiance;
    uniform mat4 m;
    uniform float height;
    void main(){
      gl_Position=m*vec4(point,1.);
      gl_Position.z-=.13/max(1.,gl_Position.w);
      gl_PointSize=clamp(height*color.w/max(.1,gl_Position.w),2.,260.);
      radiance=color.rgb*smoothstep(1.,5.,gl_Position.w)*(1.-smoothstep(38.,134.,gl_Position.w));
    }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 radiance;
    void main(){
      vec2 d=abs(gl_PointCoord-.5)*2.;
      float r=length(d);
      float intensity=.43*exp(-r*4.)+.82*exp(-r*19.)+.32*exp(-d.y*95.-d.x*4.);
      gl_FragColor=vec4(radiance*intensity*(1.-smoothstep(.7,1.,r)),0.);
    }`));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const pos=gl.getAttribLocation(program,'point'),tint=gl.getAttribLocation(program,'color');
  return function halos(m,eye,vehicles,player,braking,h){
    const data=[];
    for(const f of fixtures)if(Math.abs(f[0]-eye[0])<120&&Math.abs(f[2]-eye[2])<120)data.push(...f);
    for(const v of vehicles){
      const dx=eye[0]-v.x,dz=eye[2]-v.z;
      if(dx*dx+dz*dz>12544)continue;
      const s=Math.sin(v.a),c=Math.cos(v.a),front=dx*s+dz*c>0;
      const offset=v===player?-2.37*player.length:front?2.34:-2.43;
      const power=v===player?(braking?1:.38):.76;
      for(const side of [-.735,.735]){
        const x=v.x+s*offset+c*side,z=v.z+c*offset-s*side;
        if(front)data.push(x,.533,z,.57,.82,1.,4.4);
        else data.push(x,v===player ? .766 : .61,z,power,.014,.038,v===player?.95:2.5);
      }
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(gl.getUniformLocation(program,'m'),false,m);
    gl.uniform1f(gl.getUniformLocation(program,'height'),h);
    gl.enableVertexAttribArray(pos);
    gl.enableVertexAttribArray(tint);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,28,0);
    gl.vertexAttribPointer(tint,4,gl.FLOAT,false,28,12);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS,0,data.length/7);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(pos);
    gl.disableVertexAttribArray(tint);
  };
}
