// 苏曼 · 承重与姿态。以 887 × 1774 原画为坐标系，眼睑和表情跟随同一姿态。
const SumanLive=(()=>{
 const W=887,H=1774,pi=Math.PI
 const sat=n=>Math.max(0,Math.min(n,1)),smooth=n=>(n=sat(n),n*n*(3-2*n))
 function layer(parent,name,x,y,w,h,res=1){
  const canvas=document.createElement('canvas')
  canvas.width=w*res;canvas.height=h*res;canvas.className='su-layer '+name
  canvas.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*w/W+'%;height:'+100*h/H+'%'
  parent.append(canvas)
  return canvas
 }
 // 内眼角、眼裂上缘、外眼角、下缘和虹膜中心逐幅标定。闭眼时只扫过眼裂，不替换脸部。
 const eyes=[
 [[413,165,404,158,391,161,383,175,393,182,404,174,398,167],[438,153,443,140,456,133,469,134,462,147,449,150,453,140]],
 [[413,165,404,158,391,161,383,175,393,182,404,174,398,167],[438,153,443,140,456,133,469,134,462,147,449,150,453,140]],
 [[413,165,404,158,391,161,383,175,393,182,404,174,398,167],[438,153,443,140,456,133,469,134,462,147,449,150,453,140]],
 [[419,178,417,170,407,167,400,174,404,185,412,182,413,176],[439,170,443,154,458,150,473,151,465,165,453,167,458,159]]
 ]
 function face(holder,art,id){
  const canvas=layer(holder,'su-eyes',364,112,128,90,2)
  const g=canvas.getContext('2d')
  g.scale(2,2);g.translate(-364,-112)
  function eye(data,n,blink,x,y){
   const [a,b,c,d,e,f,h,i,j,k,l,m,u,v]=data
   const sign=n?1:-1,far=id===3&&!n
   g.save()
   if(Math.abs(x)+Math.abs(y)>.015&&blink<.99){
    // Keep the lashes and corners fixed. Only the visible part of the iris follows the pointer.
    g.save()
    g.beginPath();g.moveTo(a-sign,b)
    g.bezierCurveTo(c,d+2,e,f+2,h-sign*1.3,i+.7)
    g.bezierCurveTo(j,k-.6,l,m-.7,a-sign,b);g.clip()
    const dx=x*(far ? .92 : 2.18),dy=y*(far ? .45 : 1.08)
    g.beginPath();g.ellipse(u,v+1,far?5.8:9.7,9,-.25,0,pi*2);g.clip()
    g.beginPath();g.moveTo(a+dx,b+dy)
    g.bezierCurveTo(c+dx,d+dy+1.6,e+dx,f+dy+1.6,h+dx,i+dy)
    g.bezierCurveTo(j+dx,k+dy,l+dx,m+dy,a+dx,b+dy);g.clip()
    g.drawImage(art,368,119,119,72,368+dx,119+dy,119,72)
    g.restore()
   }
   if(blink>.005){
    const t=blink,lerp=(p,q)=>p+(q-p)*t
    const hx=h+sign*1.5,hy=i+t*1.7
    const ex=lerp(e,j),ey=lerp(f,k+.5),cx=lerp(c,l),cy=lerp(d,m+1)
    const shade=g.createLinearGradient(a,b,h,i)
    shade.addColorStop(0,id===3?'#efb29e':'#f6c0af')
    shade.addColorStop(.48,id===3?'#e2a18f':'#eeb19f')
    shade.addColorStop(.8,far?'#a55b54':'#dc9485')
    shade.addColorStop(1,far?'#673332':n?'#bb7468':'#ac5b55')
    g.globalAlpha=smooth(t*3)
    g.beginPath()
    g.moveTo(a-sign*.65,b+.75)
    g.bezierCurveTo(c-2*sign,d-6.5,e,f-8.3,hx+sign*2,hy-5.9)
    g.lineTo(hx+sign*2,hy+1)
    g.bezierCurveTo(ex,ey+1,cx,cy+1,a-sign*.65,b+.75)
    g.save()
    g.fillStyle=shade
    g.shadowColor=far?'#7e3d37':'#ab5551';g.shadowBlur=5.4;g.fill()
    g.shadowBlur=0;g.clip()
    const volume=g.createRadialGradient(u,v+3,0,u,v+3,far?10:16)
    volume.addColorStop(0,'#ffd6b938');volume.addColorStop(.48,'#e476692b')
    volume.addColorStop(.87,'#8f454675');volume.addColorStop(1,'#79323b76')
    g.fillStyle=volume;g.fillRect(368,119,119,72)
    g.restore()
    g.lineCap='round'
    g.beginPath();g.moveTo(a,b-2.2)
    g.bezierCurveTo(c,d-3.4,e,f-4,h,i-3)
    g.lineWidth=.72;g.strokeStyle='#9a494477';g.stroke()
    g.beginPath();g.moveTo(a-sign*.45,b+.6)
    g.bezierCurveTo(cx,cy+.8,ex,ey+.8,hx+sign*1.1,hy+.6)
    g.lineTo(hx+sign*(far?2.8:5.5),hy-3.1)
    g.bezierCurveTo(hx,hy-1.4,ex,ey-3.2,cx,cy-.95)
    g.quadraticCurveTo((cx+a)/2,(cy+b)/2,a-sign*.45,b+.6)
    g.shadowColor='#60132b';g.shadowBlur=2.5;g.fillStyle='#370f20';g.fill();g.shadowBlur=0
    g.beginPath();g.moveTo(a,b)
    g.bezierCurveTo(cx,cy,ex,ey,hx,hy)
    g.strokeStyle='#260c18';g.lineWidth=1.24;g.stroke()
    for(let q=0;q<5;q++){
     const p=.62+.082*q,r=1-p
     const X=a*r**3+3*cx*p*r*r+3*ex*r*p*p+hx*p**3,Y=b*r**3+3*cy*p*r*r+3*ey*r*p*p+hy*p**3
     g.beginPath();g.moveTo(X,Y)
     g.quadraticCurveTo(X+sign*2,Y+1.4*t,X+sign*(3+q*.4),Y+(4.6*t-2.4)-q*.62)
     g.lineWidth=.61+q*.077;g.stroke()
    }
   }
   g.restore()
  }
  return (blink,x,y,right=blink)=>{
   g.clearRect(364,112,128,90)
   eye(eyes[id][0],0,blink,x,y);eye(eyes[id][1],1,right,x,y)
  }
 }
 // 眼睑和腮红与颈部使用同一组变换。四幅图分别标注眼角、唇线和颧骨。
 function flush(g,id){
  for(const [x,y] of (id===3?[[417,192],[472,175]]:[[408,185],[466,158]])){
   g.save();g.translate(x,y);g.rotate(id===3?-.28:-.48);g.scale(1,.54)
   const r=g.createRadialGradient(0,0,1,0,0,22)
   r.addColorStop(0,'#f54c5c54');r.addColorStop(.54,'#fc5d6e2a');r.addColorStop(1,'#ff557000')
   g.fillStyle=r;g.fillRect(-24,-24,48,48);g.restore()
  }
 }
 function animate(holder,art,id,sample,portrait,onLight){
  const paint=face(holder,art,id),eyes=holder.querySelector('.su-eyes')
  const blush=layer(holder,'su-cheeks',366,133,161,90)
  const pink=blush.getContext('2d');pink.translate(-366,-133);flush(pink,id);blush.style.opacity=0
  const ctx=portrait.getContext('2d'),seated=holder.classList.contains('seat-rig')
  let rig=null,disposed=false
  function fallback(){
   if(disposed)return
   holder.dataset.renderer='light'
   onLight()
   rig=null
   for(const c of holder.querySelectorAll('.su-layer'))c.style.display=paused?'none':''
  }
  SuPuppet.open(holder,art,id,()=>!disposed,fallback).then(r=>{
   if(!r||disposed)return
   holder.dataset.renderer='model'
   rig=r;rig.canvas.style.display=paused?'none':'';onLight()
  }).catch(e=>{console.warn('苏曼模型加载失败，使用轻量动效',e);fallback()})
  let raf,then=0,born=performance.now(),blinkAt=born+1460,next=0,phase=0,paused=false
  let x=0,y=0,vx=0,vy=0,tx=0,ty=0,lastOver=0
  const watch=(u,v)=>{
   tx=.83*Math.tanh((u-435)/155);ty=.80*Math.tanh((v-160)/212);lastOver=performance.now()
  }
  const act=(part,px,py)=>{
   watch(px,py)
   blinkAt=performance.now()+3800
  }
  // 只对姿态做临界阻尼，重听或换触点时保留速度。嘴型始终按录音进度取值。
  const joints=['AngleZ','BrowLY','Cheek','Breath','BodyAngleX','ArmL','HandL','ArmR','HandR','Skirt','Leg','Ankle','HairFront','MouthForm']
  const pose=Object.fromEntries(joints.map(k=>[k,{value:0,v:0}]))
  function settle(p,dt){
   for(const key of joints){
    const q=pose[key],rate=key==='MouthForm'?42:key==='BrowLY'?28:id!==2&&key==='Skirt'?14:17
    const target=Math.max(-1,Math.min(1,p[key]||0)),err=q.value-target
    const j=q.v+rate*err,d=Math.exp(-rate*dt)
    q.value=target+(err+j*dt)*d;q.v=(q.v-rate*j*dt)*d
    p[key]=q.value
   }
  }
  function frame(now){
   raf=requestAnimationFrame(frame)
   if(now-then<13||document.hidden||paused)return
   const dt=Math.min((now-then)/1000,.045);then=now
   phase+=dt
   if(now-lastOver>1560){tx=.19*Math.sin(phase*1.5);ty=.1*Math.sin(phase*1.06)}
   vx+=((tx-x)*162-vx*21)*dt;vy+=((ty-y)*162-vy*21)*dt
   x+=vx*dt;y+=vy*dt
   let elapsed=now-blinkAt
   if(elapsed>270){blinkAt=now+[3620,4690,2900,5280,3180][next++%5];elapsed=-1}
   const blink=smooth(elapsed/93)*(1-smooth((elapsed-126)/139))
   const p=sample(now)
   const lid=p.cue?0:blink
   paint(Math.max(lid,1-p.EyeLOpen),p.gazeX??x,p.gazeY??y,Math.max(lid,1-p.EyeROpen))
   // 吸气稍短，呼气稍长。微风仅带动发梢与衣料，触摸不再施加冲量。
   const cycle=phase*1.38+.12*Math.sin(phase*.57)
   const breath=.65*Math.sin(cycle-.32)+.09*Math.sin(cycle*2)
   p.Breath+=breath*(1-.90*Math.abs(p.Breath))
   p.HairFront+=.22*Math.sin(cycle-.91)+.09*Math.sin(phase*1.91)
   p.Skirt+=.12*Math.sin(cycle-1.13)
   settle(p,dt)
   if(rig){
    const span=holder.getBoundingClientRect().width
    const sharp=span>720&&span*(window.devicePixelRatio||1)>1090
    const w=sharp?1330:887
    if(w!==rig.canvas.width){rig.canvas.width=w;rig.canvas.height=w*2}
   }
   const [a,b,c,d,ox,oy]=rig?rig.draw(p):[1,0,0,1,0,0]
   for(const [layer,l,t,w] of [[eyes,364,112,128],[blush,366,133,161]]){
    layer.style.transformOrigin=(449-l)/w*100+'% '+(160-t)/90*100+'%'
    layer.style.transform='translate('+100*ox/w+'%,'+100*oy/90+'%) matrix('+[a,b,c,d,0,0].join(',')+')'
   }
   blush.style.opacity=p.Cheek
   if(rig){
    rig.canvas.dataset.mouth=p.MouthOpenY.toFixed(3)
    rig.canvas.dataset.angle=p.AngleZ.toFixed(3)
   }
   // 全身构图或脸移出视野时，复用正在播放的这一帧，不再生成第二张脸。
   if(portrait.parentElement?.hidden===false){
    const r=holder.getBoundingClientRect(),px=r.left+r.width*.5,py=r.top+r.height*.096
    portrait.hidden=!seated&&px>65&&px<innerWidth-65&&py>114&&py<innerHeight-177&&r.width>612
    if(!portrait.hidden){
     ctx.setTransform(1,0,0,1,0,0)
     const k=(rig?.canvas.width||887)/887
     ctx.drawImage(rig?.canvas||art,336*k,(id===3?70:54)*k,206*k,206*k,0,0,206,206)
     ctx.save();ctx.translate(449-336+ox,160-(id===3?70:54)+oy);ctx.transform(a,b,c,d,0,0)
     ctx.drawImage(eyes,364-449,112-160,128,90);ctx.globalAlpha=p.Cheek
     ctx.drawImage(blush,366-449,133-160);ctx.restore()
    }
   }
  }
  function toggle(active){
   if(raf&&paused===!active)return
   paused=!active;cancelAnimationFrame(raf)
   for(const c of holder.querySelectorAll('.su-layer'))c.style.display=active?'':'none'
   if(active){then=0;raf=requestAnimationFrame(frame)}
   else portrait.hidden=true
  }
  return {watch,act,toggle,pick(x,y){
   return paused?null:rig?.draw.pick?.(x,y)
  },dispose(){
   disposed=true;cancelAnimationFrame(raf);rig?.draw.release()
   for(let c of holder.querySelectorAll('.su-layer'))c.remove()
  }}
 }
 // 手优先于躯干。回眸视角的腿、鞋、发梢和裙边另绘。
 const hands=[
 [[264,766,307,762,325,839,332,917,270,890,250,842],[587,621,620,620,644,650,625,696,592,658]],
 [[321,740,369,719,400,837,379,926,311,871],[480,278,566,284,621,336,623,390,581,366,537,339,489,348]],
 [[264,771,310,757,340,929,261,899],[501,133,562,134,581,222,524,258,507,202]],
 [[269,757,314,752,308,918,245,901,241,831],[627,762,664,767,696,859,682,929,627,943,613,823]]
 ]
 const fits=[
 [423,266,525,270,558,423,538,525,429,491,409,320],
 [374,264,548,264,601,379,565,506,384,504],
 [378,265,545,266,607,394,582,492,373,504],
 [341,408,391,347,443,360,452,259,570,275,600,387,556,495,373,496]
 ]
 const waists=[
 [321,594,435,500,575,502,625,718,586,871,547,759,445,881,316,882],
 [365,562,427,494,565,488,634,732,609,886,554,761,479,841,370,887],
 [322,693,403,494,565,485,645,835,605,887,567,761,478,851,348,906],
 [330,766,383,580,444,477,532,472,616,709,589,898,348,878]
 ]
 const hair=[
 [287,286,321,204,369,105,405,86,482,125,507,209,583,286,503,255,385,242,351,483,304,483,321,287,267,402,250,575,192,482,256,403,212,339],
 [270,282,333,195,367,114,412,83,480,122,505,181,583,290,521,267,375,260,315,299,283,444,242,576,186,508,239,380,217,346],
 [239,337,330,168,410,76,475,102,488,241,573,257,660,428,601,529,580,282,397,270,318,281,315,576,261,643,245,513,207,477,267,387],
 [330,225,351,144,429,92,533,156,609,234,584,296,524,243,409,249,361,450,300,604,235,515,273,421,248,389,308,319,292,289]
 ]
 function inside(poly,x,y){
  let yes=false
  for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
   const a=poly[i+1],b=poly[j+1]
   if((a>y)!==(b>y)&&x<(poly[j]-poly[i])*(y-a)/(b-a)+poly[i])yes=!yes
  }
  return yes
 }
 function part(id,x,y){
  if(x<0||x>W||y<0||y>H)return -1
  const shape=p=>inside(p,x,y),back=id===3
  const ellipse=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1
  if(hands[id].some(shape))return 2
  if(back?ellipse(456,177,66,76):ellipse(441,164,67,74))return 0
  if(shape(fits[id]))return 1
  if(shape(waists[id]))return 3
  if(ellipse(425,94,back?119:112,78)||shape(hair[id]))return 6
  if(back){
   if(shape([375,1446,438,1440,425,1633,326,1611])||shape([494,1501,551,1491,589,1611,567,1732,451,1700]))return 5
   if(shape([352,865,586,891,503,1110,552,1524,492,1544,436,1315,427,1487,372,1461,415,1115]))return 4
  }else{
   if(id===2){
    if(shape([341,1464,404,1464,415,1718,330,1714,313,1522])||shape([427,1469,495,1469,513,1721,425,1700]))return 5
    if(shape([353,881,493,820,566,753,608,840,534,1082,490,1503,348,1501,374,1191,421,1050]))return 4
   }else{
    if(shape([376,1465,476,1467,524,1676,481,1716,434,1662,400,1726,348,1701,354,1556]))return 5
    if(shape([310,869,445,845,550,750,581,879,507,1059,464,1415,480,1502,372,1503,393,1385,343,1151,365,1035]))return 4
   }
  }
  return -1
 }
 const lines=[["脸颊","含笑","我的脸，有这么好看吗？"],
  ["胸口","微怔","咦，你也听见我的心跳了？"],
  ["手","温柔","手给我，我带你去看夜景。"],
  ["腰臀","轻嗔","哎，别闹，裙子都要皱了。"],
  ["腿","俏皮","想跟我比谁走得快呀？"],
  ["脚","撒娇","穿了一天高跟鞋，借我靠一下。"],
  ["发梢","轻快","风把我的头发吹乱啦。"],
  ["脸颊","害羞","别这么看我，我会脸红的。"],
  ["胸口","低语","这条月亮项链，是我最喜欢的。"],
  ["手","依恋","说好了，牵住就别松开。"],
  ["腰臀","打趣","转个身给你看，满意了吧？"],
  ["腿","邀约","陪我去江边走走，好不好？"],
  ["脚","得意","这双鞋，可是我特意挑的。"],
  ["发梢","呢喃","帮我把头发别到耳后吧。"]]
 function session({host,root,area,listen,src,reduced,note,stopCamera}){
  let id=0,anim=null,muted=FX.muted(),hold,set=0,still=false,guest=false,stamp=-1
  const used=new Uint8Array(7)
  const voice=root.querySelector('.su-voice'),live=root.querySelector('.su-live')
  const dialog=document.createElement('button'),spark=document.createElement('span')
  const player=new Audio(),portrait=document.createElement('canvas')
  portrait.className='su-mini';portrait.width=portrait.height=206;portrait.hidden=true
  const cast=document.createElement('div')
  cast.className='su-cast';cast.setAttribute('role','group');cast.setAttribute('aria-label','切换与试听苏曼的声音')
  cast.innerHTML='<button data-cast="soft" aria-label="试听轻声版">轻声</button><button data-cast="su" aria-label="试听原版">原版</button>'
  let style='soft',current=null,pointed=null
  try{if(localStorage.getItem('mahjong-su-cast')==='su')style='su'}catch{}
  const pref=new URLSearchParams(location.search).get('voice')
  if(pref==='original'||pref==='soft')style=pref==='original'?'su':'soft'
  dialog.className='su-reply';dialog.type='button';dialog.hidden=true
  dialog.setAttribute('aria-live','polite')
  spark.className='su-pulse';spark.hidden=true
  root.append(dialog,spark,cast)
  const reel=document.createElement('button'),hint=root.querySelector('.su-help')
  reel.className='su-reel';reel.type='button';reel.hidden=true
  reel.title='连续欣赏苏曼的七个互动动作，轻触人物可随时接手'
  hint.after(reel)
  const gestures=()=>SuPose.tour[id]
  let index=-1,timer=0
  function indicate(){
   reel.setAttribute('aria-pressed',index>=0)
   reel.innerHTML=index<0?icon('play',13)+'动作连播':icon('pause',13)+'停止　'+(index+1)+'/7'
  }
  function endReel(){
   clearTimeout(timer);index=-1;indicate()
  }
  function advance(){
   if(++index===gestures().length){endReel();return}
   stamp=gestures()[index]
   const [x,y]=SuPose.marks[id][stamp]
   pointed={x,y,top:stamp===4||stamp===5};indicate();play(stamp)
  }
  function later(ms){
   clearTimeout(timer)
   if(index>=0)timer=setTimeout(advance,ms)
  }
  listen(reel,'click',()=>{
   if(host.getAttribute('aria-busy')==='true')return
   if(index>=0){hush();return}
   stopCamera();hush();advance()
  })
  indicate()
  const file=n=>src('assets/'+style+'-'+n+'.mp3')
  const label=()=>{
   for(const btn of cast.children)btn.setAttribute('aria-pressed',btn.dataset.cast===style)
   voice.innerHTML=icon(muted?'mute':'sound',16)+(muted?'静音':'语音')
   voice.setAttribute('aria-pressed',!muted)
   const light=host.dataset.renderer==='light'
   live.innerHTML='<i></i>'+(still||reduced()?'静态':light?'轻量':'动态')
   live.title=light?'轻量模式保留眨眼和视线，点造型可重新加载模型':'切换苏曼动态与静态'
   live.setAttribute('aria-pressed',!still&&!reduced())
   const enabled=!still&&!reduced()
   reel.hidden=!(enabled&&host.dataset.renderer==='model')
   if(reel.hidden&&index>=0)hush()
   hint.hidden=!reel.hidden
   anim?.toggle(enabled)
  }
  function hush(){
   endReel();++set;player.pause();clearTimeout(hold);dialog.hidden=true;spark.hidden=true
   current=null;cast.classList.remove('speaking')
  }
  function point(e){
   let a=host.getBoundingClientRect()
   const x=(e.clientX-a.left)*W/a.width,y=(e.clientY-a.top)*H/a.height
   const exact=anim?.pick(x,y)
   return {x,y,n:exact??part(id,x,y)}
  }
  function sample(now){
   const p={EyeLOpen:1,EyeROpen:1,MouthOpenY:0,MouthForm:0,AngleZ:0,Skirt:0,Breath:0,HairFront:0,Cheek:0}
   if(!current)return p
   // 只有确认正在播放时才读嘴型。静音或播放被阻止时保留表情和动作。
   const {track,start,silent}=current,speaking=!silent&&!player.paused&&!player.ended&&player.readyState>=2
   const t=silent?(now-start)/1000:player.currentTime
   if(t<0||t*1000>=track.ms||(!silent&&player.ended))return p
   const raw=t*SuSpeech.hz,j=Math.floor(raw),k=raw-j
   for(let a=0;a<track.p.length;a++){
    if(!speaking&&a===0)continue
    const v=track.p[a]
    p[SuSpeech.keys[a]]=(v[j]+((v[j+1]??v[j])-v[j])*k)/100
   }
   return SuPose.drive(p,id,current.n,t,track.ms/1000)
  }
  function fade(delay){
   clearTimeout(hold)
   hold=setTimeout(()=>dialog.hidden=true,delay)
  }
  listen(player,'playing',()=>{if(current&&!current.silent){cast.classList.add('speaking');clearTimeout(hold)}})
  listen(player,'waiting',()=>cast.classList.remove('speaking'))
  listen(player,'ended',()=>{cast.classList.remove('speaking');fade(940);later(490)})
  function play(n){
   player.pause();cast.classList.remove('speaking')
   const token=++set
   const {x,y,top}=pointed||{x:443,y:173,top:false}
   let [place,tone,speech]=lines[n]
   if(n%7===1&&id===3&&x>429)place='背影'
   if(style==='soft'){
    speech=SuSpeech.lines[n]
    tone=['好奇','低语','邀约','轻嗔','撒娇','倦意','轻快','害羞','期待','依恋','打趣','温柔','俏皮','呢喃'][n]
   }
   anim?.act(n%7,x,y)
   dialog.innerHTML='<small>'+icon('heart',13)+' 苏曼　·　'+place+'　'+tone+'</small><strong>'+speech+'</strong><span>'+icon(muted?'mute':'sound',16)+'</span>'
   dialog.prepend(portrait)
   const rect=host.getBoundingClientRect()
   const edge=rect.top+rect.height*.15
   dialog.style.setProperty('--face-edge',Math.min(innerHeight*.34,edge+12)+'px')
   dialog.classList.toggle('at-top',top)
   dialog.hidden=false;dialog.dataset.line=n;dialog.dataset.voice=style
   current={n,track:SuSpeech[style][n],silent:muted,start:performance.now()}
   fade(muted?3600:9200)
   later(muted?current.track.ms+490:current.track.ms+6200)
   if(!muted){
    player.src=file(n);player.volume=.9
    player.play().catch(()=>{
     if(token!==set)return
     current.silent=true;current.start=performance.now();later(current.track.ms+490)
     dialog.querySelector('small').textContent='语音未播放 · 点右侧重试';fade(3800)
    })
   }
  }
  function touch(e,hit=point(e)){
   if(!guest||host.getAttribute('aria-busy')==='true')return false
   const {x,y,n}=hit
   if(n<0)return false
   endReel();stamp=n+7*(used[n]++%2)
   pointed={x,y,top:e.clientY>innerHeight*.62||(n===5&&e.clientY>innerHeight*.43)}
   spark.hidden=false;spark.style.left=e.clientX+'px';spark.style.top=e.clientY+'px'
   if(!reduced())spark.animate([{opacity:.98,transform:'scale(.4)'},{opacity:0,transform:'scale(1.8)'}],{duration:570})
   play(stamp);return true
  }
  listen(dialog,'click',()=>{endReel();if(muted)voice.click();play(stamp)})
  for(const btn of cast.children)listen(btn,'click',()=>{
   if(!guest||host.getAttribute('aria-busy')==='true')return
   if(muted)voice.click()
   style=btn.dataset.cast
   try{localStorage.setItem('mahjong-su-cast',style)}catch{}
   if(pref==='original'||pref==='soft'){
    const u=new URL(location.href)
    u.searchParams.set('voice',style==='su'?'original':'soft')
    try{history.replaceState(history.state,'',u)}catch{}
   }
   label()
   if(stamp<0)stamp=0
   play(stamp)
  })
  listen(voice,'click',()=>{
   FX.act('sound');muted=FX.muted();label()
   if(muted){
    if(current&&!current.silent){current.silent=true;current.start=performance.now()-player.currentTime*1000}
    if(current)later(Math.max(0,current.track.ms-(performance.now()-current.start))+490)
    player.pause();set++;cast.classList.remove('speaking')
    if(!dialog.hidden)fade(3250)
   }
   if(!dialog.hidden)dialog.querySelector('span').innerHTML=icon(muted?'mute':'sound',16)
  })
  listen(live,'click',()=>{
   if(reduced()){
    if(dialog.hidden)note('已跟随减弱动效设置')
    else dialog.querySelector('small').textContent='已跟随减弱动效设置'
    return
   }
   still=!still;label()
  })
  listen(area,'pointermove',e=>{
   const {x,y,n}=point(e);anim?.watch(x,y)
   if(e.pointerType==='mouse')area.classList.toggle('talkable',n!==-1)
  })
  // iOS 需要在用户手势中取得播放许可。把首个无声采样与单击、双击判定分开。
  let ready=false
  listen(area,'pointerup',()=>{
   if(muted||ready||player.src)return
   ready=true
   player.src='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA=='
   player.play().catch(()=>{})
  })
  listen(area,'pointerdown',e=>{
   const {x,y}=point(e);anim?.watch(x,y)
  })
  listen(document,'visibilitychange',()=>{if(document.hidden)hush()})
  listen(window,'pagehide',hush)
  listen(matchMedia('(prefers-reduced-motion: reduce)'),'change',label)
  label()
  return {
   set(art,i){
    hush();anim?.dispose();anim=null;id=i;guest=true;stamp=-1;pointed=null
    host.dataset.renderer='loading'
    if(art.naturalWidth===W&&art.naturalHeight===H)anim=animate(host,art,i,sample,portrait,label)
    label()
   },
   point,touch,hush,track(e){const {x,y}=point(e);anim?.watch(x,y)},
   dispose(){hush();anim?.dispose();player.removeAttribute('src');player.load()}
  }
 }
 return {session,animate}
})()
