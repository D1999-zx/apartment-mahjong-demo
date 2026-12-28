// 苏曼专用 MOC3 V3.00 播放器。只读取随演示一起发布的四个模型。
// 每个网格读取自身的参数绑定和关键形状，四套造型按头颈、脊柱、左右臂、衣料与头发分别绑定。
// 纹理采用原画的 WebP 版本。眼睑和红晕由 suman.js 中的高清图层绘制。
const SuPuppet=(()=>{
 const cache=new Map(),texturesByName=new Map()
 function artwork(n){
  const k=SuPose.names[n]
  return 'assets/'+k+'-pose.webp'
 }
 let offline
 async function load(i){
  const binary='assets/suman-'+i+'.moc3'
  let data=typeof DATA!=='undefined'?DATA:null
  if(!data&&location.protocol==='file:'){
   offline??=new Promise((resolve,reject)=>{
    const el=document.createElement('script')
    el.src='offline-models.js';el.onload=()=>resolve(window.SuFiles);el.onerror=reject
    document.head.appendChild(el)
   })
   data=await offline
  }
  async function readArt(file){
   const im=new Image()
   im.src=data?data[file]:file;await im.decode()
   return im
  }
  const files=['assets/'+(i===3?'turn':'red')+'-0.webp','assets/'+SuPose.names[i]+'-1.webp']
  const pages=await Promise.all(files.map(file=>{
   if(!texturesByName.has(file))texturesByName.set(file,readArt(file).catch(e=>{texturesByName.delete(file);throw e}))
   return texturesByName.get(file)
  }))
  if(data){
   const raw=atob(data[binary].split(',')[1]),bytes=new Uint8Array(raw.length)
   for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n)
   return {buf:bytes.buffer,art:pages}
  }
  const r=await fetch(binary+'?v=19')
  if(!r.ok)throw Error('model '+r.status)
  return {buf:await r.arrayBuffer(),art:pages}
 }
 function read(buf){
  const d=new DataView(buf)
  const at=i=>d.getUint32(64+i*4,true),num=(i,j)=>d.getInt32(at(i)+4*j,true)
  const name=(k,i)=>new TextDecoder().decode(new Uint8Array(buf,at(k)+i*64,64)).split('\0')[0]
  const vec=(k,j,n)=>new Float32Array(buf,at(k)+4*j,n)
  if(d.getUint32(0)!==0x4d4f4333||d.getUint8(4)!==1||num(0,2)!==6||![15,17].includes(num(0,5)))throw Error('unexpected model layout')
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
  const groups=Array.from({length:num(0,2)},(_,i)=>binding(i,true))
  const neck=P=>groups.map(fn=>fn(P))
  function parent(v,grids,id=0){
   const grid=grids[id],rows=num(23,id),cols=num(24,id)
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
   const key=binding(i,false),child=num(40,i),page=num(41,i)
   const uv=vec(78,num(44,i),num(43,i)*2).slice()
   const triangles=new Uint16Array(buf,at(79)+num(45,i)*2,num(46,i))
   meshes.push({uv,triangles,label,page,pose:(p,grid)=>child>=0?parent(key(p),grid,child):key(p)})
  }
  // 从同一父网格读取面部刚性区的三个点，供眼睑、腮红和特写共用。
  function faceFrame(grid){
   const ref=parent(new Float32Array([449/887,1-160/1774,509/887,1-160/1774,449/887,1-220/1774]),grid)
   return [(ref[2]-ref[0])*887/60,(ref[1]-ref[3])*887/60,(ref[4]-ref[0])*887/60,(ref[1]-ref[5])*887/60,
     443.5+ref[0]*887-449,887-ref[1]*887-160]
  }
  return {meshes,neck,faceFrame}
 }
 // 触点逆映射到刚画过的三角面，按绘制顺序排除透明区。
 function picker(meshes,images,id){
  const alpha=images.map(im=>{
   const c=document.createElement('canvas');c.width=c.height=2048
   const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0)
   const bytes=g.getImageData(0,0,2048,2048).data,out=new Uint8Array(2048*2048)
   for(let i=0;i<out.length;i++)out[i]=bytes[4*i+3]
   return out
  })
  return (x,y)=>{
   x=x/887-.5;y=1-y/887
   for(let n=meshes.length-1;n>0;n--){
    const {uv,points:v,triangles:t,label,page}=meshes[n]
    if(!v||label==='ArtLips')continue
    for(let i=0;i<t.length;i+=3){
     const a=t[i]*2,b=t[i+1]*2,c=t[i+2]*2
     const bx=v[b]-v[a],by=v[b+1]-v[a+1],cx=v[c]-v[a],cy=v[c+1]-v[a+1]
     const dx=x-v[a],dy=y-v[a+1],det=bx*cy-by*cx
     if(!det)continue
     const u=(dx*cy-dy*cx)/det,w=(dy*bx-dx*by)/det
     if(u<0||w<0||u+w>1)continue
     const U=(uv[a]*(1-u-w)+uv[b]*u+uv[c]*w)*2048,V=(uv[a+1]*(1-u-w)+uv[b+1]*u+uv[c+1]*w)*2048
     if(alpha[page][Math.floor(V)*2048+Math.floor(U)]<72)break
     if(label==='ArtHead'){
      const face=id===3?((U-1441)/286)**2+((V-611)/323)**2:((U-1558)/279)**2+((V-608)/324)**2
      return face<1?0:6
     }
     if(label.endsWith('Leg'))return V>(id===2?1325:id===3?1675:1706)?5:4
     if(label==='ArtPocket')return V>559?2:1
     if(label==='ArtBodice')return V>[460,406,663,402][id]?3:1
     if(label==='ArtWrap')return 3
     if(label==='ArtMane'||label==='ArtRinglet')return 6
     return 2
    }
   }
   return -1
  }
 }
 function stage(canvas,art,model,id,cutout){
  const gl=canvas.getContext('webgl',{alpha:!!cutout,premultipliedAlpha:!!cutout,antialias:false,powerPreference:'low-power'})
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
     vec2 p=(2048.*uv-vec2(904.,4.))*(1254.*${id===3?'.215':'.224'}/1136.)+${id===3?'vec2(316.5,27.5)':'vec2(274.,15.)'}-lip.xy;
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
  gl.uniform4fv(gl.getUniformLocation(program,'lip'),id===3?[444.3,217.6,-.266,16.2]:[445.9,199.25,-.461,20.6])
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(uv)
  function upload(image,mip){
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
   if(mip)gl.generateMipmap(gl.TEXTURE_2D)
   return texture
  }
  const textures=[]
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
   for(const im of art)textures.push(upload(im,true))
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
   gl.viewport(0,0,canvas.width,canvas.height)
   if(cutout)gl.clear(gl.COLOR_BUFFER_BIT)
   for(const m of model.meshes){
    if(cutout&&m.label==='ArtRoom')continue
    gl.bindTexture(gl.TEXTURE_2D,textures[m.page])
    gl.bindBuffer(gl.ARRAY_BUFFER,m.coords)
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vertex)
    m.points=m.pose(P,grid);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.points)
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.indices)
    gl.uniform1f(open,m.label==='ArtLips'?P.MouthOpenY:0)
    gl.drawElements(gl.TRIANGLES,m.triangles.length,gl.UNSIGNED_SHORT,0)
   }
   return model.faceFrame(grid)
  }
  if(!cutout)draw.pick=picker(model.meshes,art,id)
  draw.release=()=>{
   for(const m of model.meshes)for(const key of ['coords','vertex','indices'])gl.deleteBuffer(m[key])
   for(const tex of textures)gl.deleteTexture(tex)
   gl.deleteProgram(program)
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
  const draw=stage(canvas,art||im,read(buf),id,holder.classList.contains("seat-rig"))
  canvas.dataset.layers=SuPose.names[id]
  draw({MouthOpenY:0})
  canvas.addEventListener('webglcontextlost',()=>{if(valid()){canvas.remove();onLost()}})
  im.after(canvas)
  return {draw,canvas}
 }
 return {open,prepare,artwork}
})()
