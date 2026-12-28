// 苏曼专用 MOC3 V3.00 播放器。只读取随演示一起发布的四个模型。
// 每个网格读取自身的参数绑定和关键形状，颈部变形器再统一变换子网格。
// 纹理采用原画的 WebP 版本。眼睑和红晕由 suman.js 中的高清图层绘制。
const SuPuppet=(()=>{
 const cache=new Map()
 let offline
 async function load(i){
  const binary='assets/suman-'+i+'.moc3',picture='assets/focus'+i+'.webp'
  let data=typeof DATA!=='undefined'?DATA:null
  if(!data&&location.protocol==='file:'){
   offline??=new Promise((resolve,reject)=>{
    const el=document.createElement('script')
    el.src='offline-models.js';el.onload=()=>resolve(window.SuFiles);el.onerror=reject
    document.head.appendChild(el)
   })
   data=await offline
  }
  if(data){
   const raw=atob(data[binary].split(',')[1]),bytes=new Uint8Array(raw.length)
   for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n)
   const art=new Image();art.src=data[picture];await art.decode()
   return {buf:bytes.buffer,art}
  }
  const r=await fetch(binary+'?v=17')
  if(!r.ok)throw Error('model '+r.status)
  return {buf:await r.arrayBuffer()}
 }
 function read(buf){
  const d=new DataView(buf)
  const at=i=>d.getUint32(64+i*4,true),num=(i,j)=>d.getInt32(at(i)+4*j,true)
  const name=(k,i)=>new TextDecoder().decode(new Uint8Array(buf,at(k)+i*64,64)).split('\0')[0]
  const vec=(k,j,n)=>new Float32Array(buf,at(k)+4*j,n)
  if(d.getUint32(0)!==0x4d4f4333||d.getUint8(4)!==1||num(0,2)!==1||num(0,5)!==15)throw Error('unexpected model layout')
  function binding(id,warp){
   const k=warp?19:34,bind=num(k,id),first=num(k+1,id),count=num(k+2,id)
   const size=2*num(warp?22:43,id),xyz=new Float32Array(size)
   const keys=Array.from({length:count},(_,j)=>vec(71,num(warp?60:70,first+j),size))
   let stride=1
   const axes=Array.from({length:num(74,bind)},(_,j)=>{
    const axis=num(72,num(73,bind)+j)
    const v=vec(77,num(75,axis),num(76,axis))
    const o={key:name(50,axis).slice(5),v,stride,fallback:vec(53,axis,1)[0]};stride*=v.length
    return o
   })
   if(count!==stride)throw Error('key count')
   const ix=new Uint16Array(count),w=new Float32Array(count)
   return P=>{
    ix[0]=0;w[0]=1
    let n=1
    for(const a of axes){
     let u=P[a.key]??a.fallback,v=a.v,j=0
     while(j+2<v.length&&v[j+1]<u)j++
     const t=Math.min(1,Math.max(0,(u-v[j])/(v[j+1]-v[j])))
     for(let s=0;s<n;s++){
      ix[s]+=a.stride*j;ix[s+n]=ix[s]+a.stride
      w[s+n]=w[s]*t;w[s]*=1-t
     }
     n*=2
    }
    xyz.fill(0)
    for(let i=0;i<n;i++){
     const f=w[i];if(!f)continue
     const src=keys[ix[i]]
     for(let j=0;j<size;j++)xyz[j]+=src[j]*f
    }
    return xyz
   }
  }
  const neck=binding(0,true),rows=num(23,0),cols=num(24,0)
  function parent(v,grid){
   for(let j=0;j<v.length;j+=2){
    let u=Math.min(cols,Math.max(0,v[j]*cols)),w=Math.min(rows,Math.max(0,v[j+1]*rows))
    const x=Math.min(u|0,cols-1),y=Math.min(w|0,rows-1),a=2*(x+(cols+1)*y),b=a+2*(cols+1)
    u-=x;w-=y
    for(let k=0;k<2;k++)v[j+k]=((1-u)*grid[a+k]+u*grid[a+2+k])*(1-w)+((1-u)*grid[b+k]+u*grid[b+2+k])*w
   }
   return v
  }
  const meshes=[]
  for(let i=0;i<num(0,4);i++){
   let label=name(33,i)
   if(/^Art(Lid|Flush)/.test(label))continue
   const key=binding(i,false),child=num(40,i)===0
   const uv=vec(78,num(44,i),num(43,i)*2).slice()
   for(let n=0;n<uv.length;n++)uv[n]*=1024/887
   const triangles=new Uint16Array(buf,at(79)+num(45,i)*2,num(46,i))
   meshes.push({uv,triangles,label,pose:(p,grid)=>child?parent(key(p),grid):key(p)})
  }
  return {meshes,neck}
 }
 function stage(canvas,art,model,id){
  const gl=canvas.getContext('webgl',{alpha:false,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'})
  if(!gl)throw Error('no WebGL')
  let program=gl.createProgram()
  function shader(kind,s){
   const a=gl.createShader(kind);gl.shaderSource(a,s);gl.compileShader(a)
   if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a))
   gl.attachShader(program,a);gl.deleteShader(a)
  }
  shader(gl.VERTEX_SHADER,`attribute vec2 pos,tex;varying vec2 uv;
   void main(){gl_Position=vec4(pos.x*2.,pos.y,0.,1.);uv=tex;}`)
  shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 uv;
   uniform sampler2D atlas;uniform vec4 lip;uniform float openY;
   void main(){
    vec4 color=texture2D(atlas,uv);
    if(openY>0.){
     vec2 p=vec2(887.,1774.)*uv-lip.xy;
     float c=cos(lip.z),s=sin(lip.z);
     float u=(p.x*c+p.y*s)/lip.w;
     float h=-s*p.x+c*p.y+1.95*u*u;
     float shade=smoothstep(-.5,.72,h)*(1.-smoothstep(1.45,2.76,h))*(1.-smoothstep(.30,.86,abs(u)));
     color.rgb=mix(color.rgb,mix(vec3(.23,.022,.065),vec3(.72,.16,.26),smoothstep(.65,2.6,h)),shade*sqrt(openY));
    }
    gl_FragColor=color;
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const pos=gl.getAttribLocation(program,'pos'),uv=gl.getAttribLocation(program,'tex')
  const open=gl.getUniformLocation(program,'openY')
  gl.uniform4fv(gl.getUniformLocation(program,'lip'),[[446.1,202.9,-.476,20.5],[447.8,202,-.484,20.4],[448,200.3,-.476,21.3],[443,217.9,-.278,16.9]][id])
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(uv)
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art)
  const buffer=(kind,v,flag=gl.STATIC_DRAW)=>{
   const b=gl.createBuffer();gl.bindBuffer(kind,b);gl.bufferData(kind,v,flag);return b
  }
  for(const m of model.meshes){
   m.coords=buffer(gl.ARRAY_BUFFER,m.uv)
   m.vertex=buffer(gl.ARRAY_BUFFER,m.uv.byteLength,gl.DYNAMIC_DRAW)
   m.indices=buffer(gl.ELEMENT_ARRAY_BUFFER,m.triangles)
  }
  const draw=P=>{
   const grid=model.neck(P)
   for(const m of model.meshes){
    gl.bindBuffer(gl.ARRAY_BUFFER,m.coords)
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vertex)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,m.pose(P,grid))
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.indices)
    gl.uniform1f(open,m.label==='ArtLips'?P.MouthOpenY:0)
    gl.drawElements(gl.TRIANGLES,m.triangles.length,gl.UNSIGNED_SHORT,0)
   }
  }
  draw.release=()=>{
   for(const m of model.meshes)for(const key of ['coords','vertex','indices'])gl.deleteBuffer(m[key])
   gl.deleteTexture(texture);gl.deleteProgram(program)
   gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return draw
 }
 function prepare(i){
  if(!cache.has(i))cache.set(i,load(i).catch(e=>{cache.delete(i);throw e}))
  return cache.get(i)
 }
 async function open(holder,im,id,valid,onLost){
  const {buf,art}=await prepare(id)
  if(!valid())return
  const canvas=document.createElement('canvas');canvas.width=887;canvas.height=1774
  canvas.className='su-layer su-body';canvas.style.cssText='inset:0;width:100%;height:100%'
  canvas.dataset.rig='suman-'+id
  const draw=stage(canvas,art||im,read(buf),id)
  draw({MouthOpenY:0})
  canvas.addEventListener('webglcontextlost',()=>{if(valid()){canvas.remove();onLost()}})
  im.after(canvas)
  return {draw,canvas}
 }
 return {open,prepare}
})()
