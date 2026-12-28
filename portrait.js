// 整幅原画浏览器。只读角色、造型与好感，不写入牌局、相册或钱包。
const Portrait=(()=>{
 const names=['全身','脸部','上身','腰胯','腿部','鞋履']
 const looks=['日常','滑肩','红裙','回眸']
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 const src=file=>typeof DATA==='undefined'?file:DATA[file]
 let cleanup=()=>{}
 function open(id=S.id,look=suit(S.users[id].v)){
  const origin=view
  go('portrait-'+CAST[id].room+'-'+look)
  history.replaceState({portraitFrom:origin},'',location.href)
 }
 function readRoute(route){
  const m=/^portrait(?:-(270[1-6])(?:-([0-3]))?)?(-face)?$/.exec(route)
  if(!m)return false
  view='portrait'
  const id=m[1]?CAST.findIndex(c=>c.room===m[1]):0
  show(id,Number(m[2]??(id?suit(S.users[id].v):2)),id===0&&m[3]?1:0)
  return true
 }
 function show(id,requested,opening){
  const c=CAST[id],u=S.users[id],hd=id===0,options=hd?looks:['日常','滑肩','约会']
  const allowed=i=>hd||(i===0||u.open&&i<=suit(u.v))
  const asset=i=>hd?src(SuPuppet.artwork(i)):bodyArt(id,i*40)
  let index=options[requested]&&allowed(requested)?requested:0
  const controller=new AbortController(),listen=(el,kind,f,opts={})=>el.addEventListener(kind,f,{...opts,signal:controller.signal})
  let raster=1,cam={z:1,x:0,y:0},W,H,w,h,focus=opening,frame=0,wait=0,playing=false,tapTimer=0,lastTap=null,loadToken=0,locked=false
  const reduced=()=>document.documentElement.classList.contains('fx-reduced')
  function control(name,cap,cls='',label=''){
   return '<button type="button" class="'+cls+'" data-camera="'+name+'"'+(label?' title="'+label+'" aria-label="'+label+'"':'')+'>'+cap+'</button>'
  }
  root.className='folio'+(hd?' hd':'')
  root.innerHTML=`<div class="folio-bg" aria-hidden="true"></div>
   <div class="lens-area" role="region" aria-label="${c.name}全屏原画，可双指缩放、拖动或使用方向键" tabindex="0"><div class="artboard"></div></div>
   <header class="folio-header">
    ${control('exit',icon('back',23),'photo-back','返回')}
    <div class="photo-title"><b>${c.name}</b>${hd?control("live","","su-live","切换苏曼动态与静态"):""}<small>ROOM ${c.room}</small></div>
    <div class="magnify">${control('out',icon('minus',17),'','缩小')}${control('reset','1.0×','zoom-level','还原全身')}${control('in',icon('plus',17),'','放大')}</div>
    ${control('clean',icon('expand',17)+'清屏','clean-btn')}
   </header>
   <div class="wardrobe" role="group" aria-label="造型预览">${options.map((name,i)=>control('look'+i,'<span class="look-thumb"><img alt="" draggable="false" src="'+asset(i)+'"></span><span>'+(allowed(i)?'':icon('lock',11))+name+'</span>',allowed(i)?'':'unavailable')).join('')}</div>
   <footer class="photo-tools"><div class="photo-info">
     ${control('pan',icon('play',13)+'自动运镜','motion-btn')}
     ${hd?'<span class="su-help">轻触人物互动 · 双指缩放</span>'+control('voice','','su-voice','语音开关'):'<span class="hint-touch">双指缩放 · 拖动查看 · 双击放大</span><span class="hint-mouse">滚轮缩放 · 拖动查看 · 双击放大</span>'}
   </div><div class="frame-choices" role="group" aria-label="取景">${names.map((s,i)=>control('shot'+i,s)).join('')}</div></footer>
   ${control('restore',icon('collapse',18),'restore-btn','显示操作栏')}
   <div class="photo-state" role="status"></div>`
  const area=$('.lens-area'),canvas=$('.artboard'),status=$('.photo-state'),bg=$('.folio-bg'),motion=$('.motion-btn')
  const buttons=[...root.querySelectorAll('[data-camera]')]
  let notice=0
  function message(msg){
   clearTimeout(notice);status.textContent=msg
   if(msg)notice=setTimeout(()=>status.textContent='',2050)
  }
  const su=hd?SumanLive.session({host:canvas,area,root,listen,src,reduced,note:message,stopCamera:stop}):null
  const hint=root.querySelector('.su-help')
  function sync(){
   if(hint)hint.textContent=matchMedia('(pointer:fine)').matches&&innerWidth>800?'点击人物互动 · 移动鼠标引导视线':focus===1?'轻触脸颊 · 长按引导视线':'轻触人物互动 · 双指缩放'
   for(const b of buttons){
    const k=b.dataset.camera
    if(k.startsWith('look'))b.setAttribute('aria-pressed',+k.slice(4)===index)
    if(k.startsWith('shot'))b.setAttribute('aria-pressed',+k.slice(4)===focus)
   }
   motion.setAttribute('aria-pressed',playing)
   motion.innerHTML=icon(playing?'pause':'play',13)+(playing?'暂停运镜':'自动运镜')
  }
  function loadArt(i){
   if(!allowed(i)){message('好感达到 '+(i===1?40:80)+' 点后开放此造型');return}
   su?.hush();const token=++loadToken
   if(hd)SuPuppet.prepare(i).catch(()=>{})
   const im=new Image()
   im.alt=c.name+' · '+options[i];im.draggable=false
   canvas.setAttribute('aria-busy','true')
   im.onload=()=>{
    if(token!==loadToken)return
    index=i;canvas.replaceChildren(im);canvas.setAttribute('aria-busy','false')
    su?.set(im,i)
    if(hd)bg.style.backgroundImage='url("'+im.src+'")'
    sync()
   }
   im.onerror=()=>{
    if(token!==loadToken)return
    canvas.setAttribute('aria-busy','false')
    if(!canvas.firstChild){const still=new Image();still.src=bodyArt(id,Math.min(i,2)*40);still.alt=c.name;canvas.append(still)}
    message('原画暂时无法载入，点造型重试')
   }
   im.src=asset(i)
  }
  // 缩放始终相对于整幅原画的固有比例。平移边界随倍率更新。
  function limit(p){
   const z=clamp(p.z,1,4),dx=Math.max(0,(w*z-Math.min(w,W))/2),dy=Math.max(0,(h*z-H)/2)
   return {z,x:clamp(p.x,-dx,dx),y:clamp(p.y,-dy,dy)}
  }
  function draw(p){
   cam=limit(p)
   canvas.style.transform='translate3d('+cam.x+'px,'+cam.y+'px,0) translate(-50%,-50%) scale('+(cam.z/raster)+')'
   $('.zoom-level').textContent=cam.z.toFixed(1)+'×'
   root.classList.toggle('detail',cam.z>1.12)
  }
  function preset(i){
   const wide=W/H,fac=clamp(wide/.55,.84,1.15)
   const z=[1,3.25*fac,2.05*fac,2.46*fac,1.87,3.5*fac][i]
   const y=[.5,.08,.226,.41,.72,.93][i]
   return limit({z,x:0,y:(.5-y)*z*h})
  }
  function stop(){
   cancelAnimationFrame(frame);clearTimeout(wait)
   if(playing){playing=false;sync()}
  }
  function resize(){
   const old=h,resume=playing?focus:-1
   stop()
   W=area.clientWidth;H=area.clientHeight
   h=Math.min(H,W*2.8);w=h/2
   // 按原稿分辨率建立合成层，避免浏览器把适屏缩略图再放大四次。
   raster=clamp((hd?1774:1024)/((window.devicePixelRatio||1)*h),1,4)
   canvas.style.height=h*raster+'px';canvas.style.width=w*raster+'px'
   draw(focus>=0?preset(focus):{z:cam.z,x:cam.x*h/old,y:cam.y*h/old})
   if(resume>=0)tour(resume===0?5:resume-1)
  }
  function travel(target,duration=360,done){
   cancelAnimationFrame(frame)
   const from=cam,to=limit(target),t0=performance.now()
   function step(t){
    const k=reduced()?1:clamp((t-t0)/duration,0,1),v=k*k*(3-2*k)
    draw({x:from.x+(to.x-from.x)*v,y:from.y+(to.y-from.y)*v,z:from.z+(to.z-from.z)*v})
    if(k<1)frame=requestAnimationFrame(step)
    else if(done)done()
   }
   step(t0)
  }
  function setShot(i){
   su?.hush()
   stop();focus=i;sync();travel(preset(i))
  }
  function tour(start=0){
   if(playing){stop();focus=-1;sync();return}
   stop();playing=true
   let n=start
   function next(){
    if(!playing)return
    focus=[1,2,3,4,5,0][n++];sync()
    travel(preset(focus),n===1?1050:1500,()=>{
     if(n===6){stop();return}
     wait=setTimeout(next,reduced()?1800:850)
    })
   }
   next()
  }
  function free(){
   su?.hush()
   stop()
   if(focus!==-1){focus=-1;sync()}
  }
  function zoom(z,x=0,y=0,animate=false){
   free()
   const factor=clamp(z,1,4)/cam.z
   const next=limit({z,x:x+(cam.x-x)*factor,y:y+(cam.y-y)*factor})
   if(next.z===1){focus=0;sync()}
   if(animate)travel(next,240);else draw(next)
  }
  function clearScreen(){
   su?.hush()
   root.classList.toggle('clean')
   for(let panel of root.querySelectorAll('.folio-header,.photo-tools,.wardrobe,.su-cast'))panel.inert=root.classList.contains('clean')
   resize()
  }
  function exit(){
   if(locked)return
   locked=true;stop()
   if(history.state?.portraitFrom)history.back()
   else go('home',true)
  }
  function run(k){
   lastTap=null;clearTimeout(tapTimer)
   if(k==='exit')return exit()
   if(k==='clean'||k==='restore')return clearScreen()
   if(k==='in'||k==='out')return zoom(cam.z*(k==='in'?1.34:1/1.34),0,0,true)
   if(k==='reset')return setShot(0)
   if(k==='pan'){su?.hush();return tour()}
   if(k.startsWith('shot'))return setShot(+k.slice(4))
   if(k.startsWith('look')){
    stop();const next=+k.slice(4)
    if(!allowed(next))return loadArt(next)
    history.replaceState(history.state,'','#portrait-'+c.room+'-'+next)
    loadArt(next)
   }
  }
  buttons.forEach(b=>listen(b,'click',()=>run(b.dataset.camera)))
  // 两根手指之间的点固定在原画同一位置，松开一根手指后重新计算拖动起点。
  const fingers=new Map()
  let touchStart=null,base=null,moved=false,began=0,following=false,gazeTimer=0
  function dropGaze(){
   clearTimeout(gazeTimer)
   if(following&&hint)sync()
   following=false
  }
  const pt=e=>{let r=area.getBoundingClientRect();return{x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}}
  function sample(){
   const [a,b]=fingers.values()
   return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}:{...a,len:1}
  }
  const anchor=()=>base={...sample(),cam}
  listen(area,'pointerdown',e=>{
   if(e.button!==0||fingers.size>=2)return
   clearTimeout(tapTimer);dropGaze()
   touchStart=su?.point(e)
   const interrupted=playing
   if(interrupted){free();lastTap=null}
   cancelAnimationFrame(frame)
   fingers.set(e.pointerId,pt(e))
   area.setPointerCapture(e.pointerId)
   if(fingers.size===1){moved=interrupted;began=performance.now()}
   else{moved=true;lastTap=null}
   anchor()
   if(hd&&!interrupted&&fingers.size===1&&$('.su-live').ariaPressed==='true'&&e.pointerType!=='mouse'){
    gazeTimer=setTimeout(()=>{
     following=true;lastTap=null
     if(hint)hint.textContent='视线跟随中 · 松手结束'
     su.track(e)
    },420)
   }
  })
  listen(area,'pointermove',e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,pt(e))
   if(following){su.track(e);return}
   const m=sample()
   if(!moved&&Math.hypot(m.x-base.x,m.y-base.y)<5)return
   dropGaze();moved=true;lastTap=null;free()
   const z=clamp(base.cam.z*m.len/base.len,1,4),ratio=z/base.cam.z
   draw({z,x:m.x+(base.cam.x-base.x)*ratio,y:m.y+(base.cam.y-base.y)*ratio})
  })
  function finish(e){
   if(!fingers.delete(e.pointerId))return
   if(following)moved=true
   dropGaze()
   if(fingers.size){moved=true;anchor();return}
   if(e.type!=='pointerup'||moved||performance.now()-began>410){
    if(cam.z===1){focus=0;sync()}
    return
   }
   const here=pt(e),now=performance.now()
   if(lastTap&&now-lastTap.time<(hd?266:320)&&Math.hypot(lastTap.x-here.x,lastTap.y-here.y)<35){
    lastTap=null
    if(cam.z>1.08)setShot(0);else zoom(2.55,here.x,here.y,true)
   }else{
    const hit=touchStart||su?.point(e)
    lastTap={...here,time:now}
    tapTimer=setTimeout(()=>{
     lastTap=null
     if(!su?.touch(e,hit))clearScreen()
    },hd?267:330)
   }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(area,event,finish)
  listen(area,'wheel',e=>{
   e.preventDefault();clearTimeout(tapTimer)
   const p=pt(e);zoom(cam.z*Math.exp(-e.deltaY*(e.deltaMode ? .04 : .0016)),p.x,p.y)
  },{passive:false})
  listen(document,'keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   const k=e.key
   const dir={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[k]
   if(dir){free();draw({z:cam.z,x:cam.x+dir[0]*40,y:cam.y+dir[1]*40})}
   else if(k==='Escape')run(root.classList.contains('clean')?'restore':'exit')
   else if(k==='='||k==='+')run('in')
   else if(k==='-')run('out')
   else if(k==='0')run('reset')
   else return
   e.preventDefault()
  })
  listen(document,'visibilitychange',()=>{if(document.hidden)stop()})
  listen(window,'resize',resize)
  resize();sync();loadArt(index)
  cleanup=()=>{
   loadToken++;dropGaze();su?.dispose();stop();clearTimeout(tapTimer);clearTimeout(notice);controller.abort();cleanup=()=>{}
  }
 }
 return {open,readRoute,dispose:()=>cleanup()}
})()
