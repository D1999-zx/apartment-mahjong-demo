// 牌桌上的主动行为只在等待玩家决定时出现，手牌、好感和挑战均由原牌局管理。
const Invite=(()=>{
 let alarm,quick=!!(new URLSearchParams(location.search).get('invite')==='1'),twice=null
 const lines={
  idle:['等你开口','雨还没停。陪我去趟录音室？'],
  hand:['悄悄回握','这次，换我牵你去录音室吧。'],
  loss:['替你解围','连输两局了。陪我去听会儿雨？'],
  warm:['记得牵手','上次是你先伸手。今天换我？'],
  tape:['记得录音','你按下播放的那一秒，我还记得。再听一次？']
 }
 const ready=()=>view==='table'&&S.id===0&&game()?.id===0&&!game().done&&!dlg.open&&!document.hidden&&MJ.ready(game().m)&&!!$('.live-seat')
 function clear(){
  clearTimeout(alarm)
  $('.su-invite')?.remove()
  SuTable.invite(false)
 }
 function show(k,explicit=false){
  if(!ready()||!lines[k])return
  const g=game()
  if(!explicit&&(S.quietInvite||g.invited||S.fast))return
  clear()
  if(!explicit){g.invited=true;save()}
  const card=document.createElement('section')
  card.className='su-invite';card.dataset.kind=k;card.setAttribute('aria-live','polite')
  const [tone,line]=lines[k]
  card.innerHTML='<b>'+icon('heart',14)+' 苏曼 <i>· '+tone+'</i></b><p>'+line+'</p><div>'+
   btn('invite:stay','先打牌','stay')+btn('invite:join','去录音室 '+icon('next',15),'accept')+'</div>'
  $('.live-seat').append(card);SuTable.invite(k)
 }
 function arm(){
  clearTimeout(alarm)
  if(!ready()||$('.su-invite')||S.fast||S.quietInvite||game().invited)return
  const u=user(),g=game(),soon=quick&&fourTrial
  const kind=twice===g?'hand':u.streak>=2?'loss':u.lastNight===1?'warm':u.lastNight===2?'tape':'idle'
  alarm=setTimeout(()=>{
   if(game()!==g||!ready())return
   if($('.burst')||$('.seat-rig[data-action]')){arm();return}
   quick=false;show(kind)
  },soon?1500:kind==='hand'?1800:kind==='loss'?4100:12000)
 }
 function menu(){
  const eligible=game()?.id===0&&!game().done&&MJ.ready(game().m)&&view==='table'
  modal('苏曼 · 主动邀约','<p>'+(eligible?'选择一种情境，立即查看她的反应。':'到苏曼的牌桌等她开口，或直接体验番外。')+'</p><div class="stack">'+
   (eligible?Object.keys(lines).map(k=>btn('invite:'+k,lines[k][0],'secondary')).join(''):btn('invite:trial','进入红裙邀约试打','secondary'))+
   btn('after:open','直接看《下播以后》','primary')+'</div>')
 }
 function act(key){
  if(key==='settings'){S.quietInvite=!S.quietInvite;save();setting();return}
  if(key==='menu')return menu()
  if(key==='trial'){
   const u=new URL(location.href);u.searchParams.set('demo','suman');u.searchParams.set('invite','1')
   u.searchParams.set('look','2');u.hash='table';location.href=u.href;return
  }
  if(key==='stay'||key==='join'){
   if(!$('.su-invite'))return
   clear();game().invited=true;save()
   if(key==='join')Night.open()
   else{
    $('.seat-note b').textContent='苏曼 · 点头'
    $('.seat-note p').textContent='好，这手牌我陪你打完。'
    arm()
   }
   return
  }
  close();show(key,true)
 }
 document.addEventListener('visibilitychange',()=>document.hidden?clear():arm())
 window.addEventListener('pagehide',clear)
 return {arm,clear,act,hand:()=>{twice=game()}}
})()

// 《下播以后》独立于四段挑战影片。只记录完成的结局及最近的选择。
const Night=(()=>{
 const title=['下播以后','掌心的雨','第一个听众']
 const score=[{"dur":9.84,"lines":[[0.02,3.16,"好啦，今天的节目就到这里。"],[3.36,5.25,"现在，听你的。"],[5.5,9.48,"先牵我的手，还是先听那段录音？"]]},{"dur":12.32,"lines":[[0.1,1.73,"来，手给我。"],[3.04,5.43,"你手怎么这么凉？"],[5.83,8.68,"牵好啦，不许松手哦。"],[9.2,11.87,"再借我握一会儿。"]]},{"dur":13,"lines":[[0.12,2.19,"等我戴好耳机。"],[3.94,5.74,"好，按一下。"],[5.92,8.78,"嘘……你听，心跳得好快。"],[9.37,12.49,"这段我没播，想让你第一个听。"]]}]
 const final=['先牵我的手，还是先听那段录音？','雨停了。她的手还留在你手心。','耳机里的那句悄悄话，只有你听过。']
 let movie,scene=0,origin='',scroll=0,pendingOrigin=''
 const progress=()=>S.users[0].nights||[]
 const asset=(i,ext)=>{let f='assets/after-'+i+'.'+ext;return typeof DATA==='undefined'?f+(location.protocol==='file:'?'':'?v=23'):DATA[f]}
 function card(){
  return btn('after:open','<img alt="" src="'+asset(0,'webp')+'"><span><small>苏曼 · 互动番外</small><b>下播以后</b></span><em>结局 '+progress().length+'/2</em>'+icon('play',18),'night-link')
 }
 function open(){
  pendingOrigin=view;scroll=root.scrollTop
  go('after')
 }
 const backLabel=()=>origin==='table'?'回到牌桌':origin==='album'?'返回影集':'返回大厅'
 function leave(){
  dispose()
  if(origin&&history.state?.night===origin){history.back();return}
  go('home',true)
 }
 function off(){
  if(movie){
   const frame=$('.night-frame')
   if(frame){
    frame.classList.remove('inspecting')
    frame.onpointerdown=frame.onpointermove=frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=null
   }
   const v=movie;movie=null;v.lens=null
   v.pause();v.removeAttribute('src');v.load();v.remove()
  }
 }
 function dispose(){off();if(root.classList.contains('after')){root.style.removeProperty('--night-picture');delete root.dataset.step;delete root.dataset.scene}}
 function mount(route){
  origin=pendingOrigin||history.state?.night||'';pendingOrigin=''
  history.replaceState({night:origin},'',location.href)
  root.className='after'
  root.innerHTML='<div class="night-layout"><div class="night-visual"><div class="night-frame"><img alt="苏曼在深夜的录音室"><div class="night-hot"></div></div></div>'+
   '<div class="night-info"><nav>'+btn('after:exit',icon('back',21),'night-tool',backLabel())+
   '<div><b>下播以后</b><small>苏曼　/　互动番外</small></div>'+btn('after:sound','','night-tool')+'</nav>'+
   '<div class="night-lines" aria-live="polite"></div><div class="night-buttons"></div></div></div>'
  sound()
  if(route==='after-choose'||document.documentElement.classList.contains('fx-reduced')&&route==='after')still(0)
  else play(route==='after-hand'?1:route==='after-radio'?2:0)
 }
 function sound(){
  const b=$('[data-go="after:sound"]'),m=FX.muted()
  b.innerHTML=icon(m?'mute':'sound',20);b.setAttribute('aria-label',m?'开启声音':'静音')
  if(movie)movie.muted=m
 }
 function art(i,step){
  off();scene=i;root.dataset.step=step;root.dataset.scene=i
  const frame=$('.night-frame'),img=frame.querySelector('img')
  const cover=step==='video'?0:i
  img.src=asset(cover,'webp');img.alt=['苏曼朝你伸手，桌上放着一副耳机','你与苏曼十指交握','苏曼戴着耳机，播放键已亮起'][cover]
  root.style.setProperty('--night-picture','url("'+img.src+'")')
  $('.night-hot').replaceChildren()
 }
 function lines(label,text,sub=''){
  $('.night-lines').innerHTML='<div class="night-kicker"><span></span>'+label+'</div><p>'+text+'</p>'+(sub?'<small>'+sub+'</small>':'')
 }
 const action=(k,text,cls='')=>btn('after:'+k,text,'night-act '+cls)
 const bar=msg=>{$('.night-buttons').innerHTML=msg}
 function still(i,failed=false){
  art(i,'still')
  const u=S.users[0]
  if(i&&!failed){
   u.nights=Array.from(new Set([...progress(),i]));u.lastNight=i;save()
  }
  if(!i){
   $('.night-hot').innerHTML=[1,2].map(n=>btn('after:'+n,'<i></i><span>'+(progress().includes(n)?'<b class="seen">✓ </b>':'')+(n===1?'牵住她的手':'一起听录音')+'</span>','night-pick choose-'+n)).join('')
   lines('苏曼 · 轻声问你',final[0],failed?'片头暂时无法播放，仍可选择分支。':'轻触她的掌心或桌上的耳机')
   bar(action('intro',icon('play',13)+(failed?'重试片头':'重看片头'),'subtle')+action('exit',backLabel(),'subtle'))
  }else{
   lines((failed?'静帧预览':'结局 '+progress().length+' / 2')+'　·　'+title[i],final[i],failed?'短片暂时无法播放，重试成功后可点亮结局。':'')
   bar(action('replay',icon('play',15)+(failed?'重试':'重播'),'subtle')+action('choose','重新选择')+action('exit',backLabel(),'gold'))
  }
 }
 // Anchor the crop in the video, independent of the device aspect ratio.
 function detailLens(v,i){
  const frame=$('.night-frame'),control=$('[data-go="after:lens"]')
  const bound=(x,a,b)=>Math.max(a,Math.min(b,x))
  let active=false,manual=null,drag=null,pose
  const move=(t,a,b)=>{const x=bound((t-a)/(b-a),0,1);return x*x*(3-2*x)}
  function follow(t){
   if(i===0)return [.247,.633-.07*move(t,4.34,6.4),2.05]
   if(i===1){const reach=move(t,.7,3.8);return [.275+.122*reach,.582+.021*reach,1.88]}
   const lift=move(t,1.16,3.29),tap=move(t,3.82,5.27),release=move(t,6.2,7.81)
   return [.257+.068*lift+.29*tap-.107*release,.604-.325*lift+.46*tap-.112*release,1.9+.28*tap-.81*release]
  }
  function paint(t){
   if(!active||v!==movie)return
   let [x,y,scale]=manual||follow(t)
   const half=.5/scale
   x=bound(x,half,1-half);y=bound(y,half,1-half)
   pose=[x,y,scale]
   v.style.transform='translate('+((.5-x)*scale*100)+'%,'+((.5-y)*scale*100)+'%) scale('+scale+')'
  }
  function toggle(){
   active=!active;drag=manual=null
   frame.classList.toggle('inspecting',active)
   control.setAttribute('aria-pressed',String(active))
   control.textContent=active?'全景':'手部特写'
   control.setAttribute('aria-label',active?'恢复完整画面':'手部特写，放大后可拖动')
   if(active)paint(v.currentTime)
   else v.style.removeProperty('transform')
  }
  frame.onpointerdown=e=>{
   if(!active||e.button!==0||!e.isPrimary||e.target.closest('button'))return
   const box=frame.getBoundingClientRect()
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:box.width,h:box.height,pose}
   frame.setPointerCapture(e.pointerId)
  }
  frame.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const [x,y,s]=drag.pose,dx=(e.clientX-drag.x)/drag.w,dy=(e.clientY-drag.y)/drag.h
   if(Math.abs(dx)+Math.abs(dy)<.006&&!manual)return
   manual=[x-dx/s,y-dy/s,s];paint(v.currentTime)
  }
  frame.onlostpointercapture=frame.onpointercancel=frame.onpointerup=()=>{drag=null}
  v.lens=toggle
  control.setAttribute('aria-pressed','false')
  if(new URLSearchParams(location.search).get('detail')==='1')toggle()
  return paint
 }
 function play(i){
  art(i,'video')
  const v=movie=document.createElement('video'),clip=score[i]
  v.setAttribute('aria-label','苏曼 · '+title[i])
  v.playsInline=true;v.controls=false;v.disablePictureInPicture=true;v.muted=FX.muted()
  v.setAttribute('playsinline','');v.preload='auto'
  $('.night-frame').insertBefore(v,$('.night-hot'))
  lines(i?'苏曼 · '+title[i]:'00:17　·　录音室',clip.lines[0][2])
  const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60))
  bar('<div class="night-rail"><time>0:00</time><input aria-label="短片进度" type="range" value="0" min="0" max="'+clip.dur+'" step="0.04"><time>'+clock(Math.round(clip.dur))+'</time></div>'+
    action('pause',icon('pause',15)+'暂停')+action('slow','慢放 ½×')+action('lens','手部特写')+action('skip',i?'跳至结局':'跳至选择','gold'))
  const slider=$('.night-rail input'),now=$('.night-rail time'),subtitle=$('.night-lines p')
  const state=()=>{
   if(movie!==v)return
   $('[data-go="after:pause"]').innerHTML=v.paused?icon('play',15)+'播放':icon('pause',15)+'暂停'
   if(!v.paused)$('.night-start')?.remove()
  }
  const inspect=detailLens(v,i)
  let holding=false,lastLine
  const sync=t=>{
   if(movie!==v)return
   inspect(t)
   if(!holding)slider.value=String(t)
   slider.style.setProperty('--pos',(100*t/clip.dur)+'%')
   now.textContent=clock(t)
   const say=clip.lines.find(([a,b])=>t>=a-.05&&t<b+.08)?.[2]||''
   if(say!==lastLine){subtitle.textContent=say||'　';lastLine=say}
  }
  const frame=(ts,m)=>{
   if(movie!==v)return
   sync(m.mediaTime);v.requestVideoFrameCallback(frame)
  }
  if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(frame)
  slider.addEventListener('pointerdown',()=>{holding=true})
  for(const type of ['pointerup','pointercancel','lostpointercapture','change'])slider.addEventListener(type,()=>{holding=false})
  slider.oninput=()=>{const pos=Math.min(clip.dur-.04,+slider.value);if(v.readyState>=1)v.currentTime=pos;sync(pos)}
  // Decode the ending artwork behind the first moving frame, before the video is removed.
  if(i)v.addEventListener('playing',()=>{
   if(movie===v)$('.night-frame>img').src=asset(i,'webp')
  },{once:true})
  v.onplay=v.onpause=state
  v.onseeked=v.ontimeupdate=()=>sync(v.currentTime)
  v.onended=()=>{if(movie===v)still(i)}
  v.onerror=()=>{if(movie===v)still(i,true)}
  v.src=asset(i,'mp4')
  resume(v)
 }
 function resume(v){
  v.play().catch(e=>{
   if(movie!==v||e.name==='AbortError')return
   if(e.name==='NotAllowedError'){
    $('[data-go="after:pause"]').innerHTML=icon('play',15)+'播放'
    $('.night-hot').innerHTML=btn('after:pause',icon('play',20)+'播放'+(scene?title[scene]:'片头'),'night-start')
   }else still(scene,true)
  })
 }
 function act(k){
  if(k==='open')return open()
  if(view!=='after')return
  if(k==='exit')return leave()
  if(k==='sound'){FX.act('sound');sound();return}
  if(k==='choose')return still(0)
  if(k==='intro')return play(0)
  if(k==='replay')return play(scene)
  if(k==='1'||k==='2')return play(+k)
  if(movie&&k==='pause'){if(movie.paused)resume(movie);else movie.pause()}
  if(movie&&k==='lens')return movie.lens()
  if(movie&&k==='slow'){
   const slow=movie.playbackRate===1
   movie.playbackRate=slow?.5:1
   const b=$('[data-go="after:slow"]');b.setAttribute('aria-pressed',String(slow));b.textContent=slow?'恢复 1×':'慢放 ½×'
  }
  if(movie&&k==='skip')still(scene)
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='after')leave()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)movie?.pause()})
 window.addEventListener('pagehide',()=>movie?.pause())
 window.addEventListener('popstate',()=>{
  if(view==='after'&&origin){
   const prev=origin
   requestAnimationFrame(()=>{if(view===prev)root.scrollTop=scroll})
  }
 })
 return {open,card,mount,dispose,act}
})()
