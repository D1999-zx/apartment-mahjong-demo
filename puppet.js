// 苏曼专用 MOC3 V3.00 播放器。只读取随演示一起发布的四个模型。
// 每个网格读取自身的参数绑定和关键形状，红裙按头颈、脊柱、左右臂、衣料与头发分别绑定。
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
  async function readArt(file){
   const im=new Image()
   im.src=data?data[file]:file;await im.decode()
   return im
  }
  const pages=i===2?await Promise.all(['assets/red-0.webp','assets/red-1.webp'].map(readArt)):null
  if(data){
   const raw=atob(data[binary].split(',')[1]),bytes=new Uint8Array(raw.length)
   for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n)
   return {buf:bytes.buffer,art:pages||await readArt(picture)}
  }
  const r=await fetch(binary+'?v=18')
  if(!r.ok)throw Error('model '+r.status)
  return {buf:await r.arrayBuffer(),art:pages}
 }
 function read(buf){
  const d=new DataView(buf)
  const at=i=>d.getUint32(64+i*4,true),num=(i,j)=>d.getInt32(at(i)+4*j,true)
  const name=(k,i)=>new TextDecoder().decode(new Uint8Array(buf,at(k)+i*64,64)).split('\0')[0]
  const vec=(k,j,n)=>new Float32Array(buf,at(k)+4*j,n)
  if(d.getUint32(0)!==0x4d4f4333||d.getUint8(4)!==1||![1,6].includes(num(0,2))||num(0,5)!==15)throw Error('unexpected model layout')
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
   if(groups.length===1)for(let n=0;n<uv.length;n++)uv[n]*=1024/887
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
 // 在屏幕空间合成静止的房间。四套轮廓按原画标定，只保留接触边缘的窄过渡。
 // 轮廓内外同时检查原位与当前覆盖范围，抬手后不会在身后露出旧指尖。
 function silhouette(id){
  const plate=document.createElement('canvas')
  plate.width=887;plate.height=1774
  const g=plate.getContext('2d')
  const shapes=[
   'M302 104 Q362 -14 462 27 Q550 40 569 190 L605 275 641 302 653 452 665 497 658 534 679 595 667 662 640 712 669 838 612 856 611 894 568 892 486 1120 498 1200 461 1399 502 1510 355 1510 399 1388 357 1191 365 1054 319 899 315 920 267 889 253 840 259 801 233 795 239 656 256 601 202 550 183 444 221 340 269 273Z',
   'M320 90 Q397 -36 512 47 L568 161 597 286 652 301 660 394 680 416 703 516 683 590 650 650 693 831 633 846 621 908 571 887 499 1111 514 1190 474 1401 508 1512 361 1512 405 1366 354 1200 368 1049 319 915 257 882 265 847 216 825 258 698 210 625 236 578 178 519 194 410 223 331 271 263Z',
   'M301 138 Q362 -31 479 35 L575 143 574 221 636 305 674 468 645 539 584 553 630 617 619 652 643 859 622 905 593 887 536 1113 548 1220 486 1508 346 1508 368 1230 416 1060 355 896 340 896 327 843 321 816 329 918 303 917 264 873 263 840 277 766 301 648 247 636 203 502 220 362 268 269Z',
   'M337 107 Q423 -25 511 40 L578 111 596 286 640 327 626 536 661 767 689 859 676 911 633 939 622 822 596 893 573 901 490 1110 538 1278 561 1542 492 1542 450 1324 423 1496 363 1496 399 1171 384 1064 355 929 310 968 300 856 285 895 306 913 247 896 245 830 280 645 255 594 219 560 186 417 227 308 279 267Z'
  ]
  const path=new Path2D(shapes[id])
  g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='#fff'
  for(const [width,alpha]of [[34,.07],[28,.18],[22,.37],[16,.64],[10,1]]){
   g.lineWidth=width;g.globalAlpha=alpha;g.stroke(path)
  }
  g.fill(path)
  return plate
 }
 // 触点逆映射到刚画过的三角面，按绘制顺序排除透明区。仅红裙使用。
 function picker(meshes,images){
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
     if(label==='ArtHead')return ((U-1558)/279)**2+((V-608)/324)**2<1?0:6
     if(label.endsWith('Leg'))return V>1325?5:4
     if(label==='ArtBodice')return V>663?3:1
     if(label==='ArtWrap')return 3
     if(label==='ArtMane'||label==='ArtRinglet')return 6
     return 2
    }
   }
   return -1
  }
 }
 function stage(canvas,art,model,id){
  const gl=canvas.getContext('webgl',{alpha:false,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'})
  if(!gl)throw Error('no WebGL')
  const red=Array.isArray(art)
  let program=gl.createProgram()
  function shader(kind,s){
   const a=gl.createShader(kind);gl.shaderSource(a,s);gl.compileShader(a)
   if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a))
   gl.attachShader(program,a);gl.deleteShader(a)
  }
  shader(gl.VERTEX_SHADER,`attribute vec2 pos,tex;varying vec2 uv;
   void main(){gl_Position=vec4(pos.x*2.,pos.y,0.,1.);uv=tex;}`)
  shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 uv;
   uniform sampler2D atlas;uniform sampler2D coverage;uniform vec4 lip;uniform float openY;
   void main(){
    vec4 color=texture2D(atlas,uv);
    if(openY>0.){
     vec2 p=${red?'(2048.*uv-vec2(904.,4.))*(1254.*.224/1136.)+vec2(274.,15.)':'vec2(887.,1774.)*uv'}-lip.xy;
     float c=cos(lip.z),s=sin(lip.z);
     float u=(p.x*c+p.y*s)/lip.w;
     float h=-s*p.x+c*p.y+1.95*u*u;
     float shade=smoothstep(-.5,.72,h)*(1.-smoothstep(1.45,2.76,h))*(1.-smoothstep(.30,.86,abs(u)));
     color.rgb=mix(color.rgb,mix(vec3(.23,.022,.065),vec3(.72,.16,.26),smoothstep(.65,2.6,h)),shade*sqrt(openY));
    }
    ${red?'gl_FragColor=color;':`vec2 screen=vec2(gl_FragCoord.x/887.,1.-gl_FragCoord.y/1774.);
    float w=max(texture2D(coverage,uv).a,texture2D(coverage,screen).a);
    gl_FragColor=mix(texture2D(atlas,screen),color,w);`}
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const pos=gl.getAttribLocation(program,'pos'),uv=gl.getAttribLocation(program,'tex')
  const open=gl.getUniformLocation(program,'openY')
  gl.uniform4fv(gl.getUniformLocation(program,'lip'),[[446.1,202.9,-.476,20.5],[447.8,202,-.484,20.4],[445.9,199.25,-.461,20.6],[443,217.9,-.278,16.9]][id])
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
  if(red){
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
   for(const im of art)textures.push(upload(im,true))
  }else{
   textures.push(upload(art,false))
   gl.activeTexture(gl.TEXTURE1);textures.push(upload(silhouette(id),false))
   gl.uniform1i(gl.getUniformLocation(program,'coverage'),1)
   gl.activeTexture(gl.TEXTURE0)
  }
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
   if(red)gl.viewport(0,0,canvas.width,canvas.height)
   for(const m of model.meshes){
    if(red)gl.bindTexture(gl.TEXTURE_2D,textures[m.page])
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
  if(red)draw.pick=picker(model.meshes,art)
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
  const draw=stage(canvas,art||im,read(buf),id)
  if(id===2)canvas.dataset.layers='red'
  draw({MouthOpenY:0})
  canvas.addEventListener('webglcontextlost',()=>{if(valid()){canvas.remove();onLost()}})
  im.after(canvas)
  return {draw,canvas}
 }
 return {open,prepare}
})()
