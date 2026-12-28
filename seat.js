// 苏曼牌桌。只消费已经成立的牌局事件，动作与音频都不结算牌局。
const SuTable=(()=>{
 const looks=['日常','滑肩','红裙','回眸']
 const auto=v=>v===100?3:suit(v)
 const look=()=>game()?.drape??auto(user().v)
 const file=s=>typeof DATA==='undefined'?s:DATA[s]
 const poster=i=>file('assets/seat-'+i+'.webp')
 const iconFor=i=>'<span class="avatar seat-end" aria-label="苏曼 · '+looks[i]+'" style="background-image:url('+poster(i)+')"></span>'
 const kinds=['吃','碰','杠','胡','暗杠','补杠','搭档胡','对手胡']
 // 倾头、重心、近臂、近腕、远臂、远腕、支撑腿。各姿态分别给出蓄力、主动作和回应。
 const keys=['AngleZ','BodyAngleX','ArmL','HandL','ArmR','HandR','Leg']
 const beats=[
  // 插袋。外侧翻袖接牌，轻碰时收肘，杠时肩带袖，胡时邀约展腕。
  [
   [[-.23,.09,-.16,-.1,.08,0,0],[.48,-.4,.64,.81,.24,.05,.2],[.21,-.18,.29,.3,.1,0,.08]],
   [[.12,-.11,.16,.3,0,0,0],[-.75,.46,-.62,-.55,-.31,-.15,-.24],[.44,.08,.22,.43,.11,.04,.08]],
   [[.4,.23,-.3,-.31,.1,0,0],[-.58,-.78,.78,.6,.53,.2,.45],[.37,-.38,.28,-.39,.26,.15,.16]],
   [[-.16,.18,-.21,-.25,.1,0,0],[.84,-.73,.94,.91,.72,.18,.49],[-.25,-.45,.64,.62,.31,.04,.28]]
  ],
  // 滑肩。指尖先触月牙，碰时后收，杠时放开，胡时一手向外另一手留在锁骨。
  [
   [[.1,.1,-.1,0,-.2,-.3,0],[-.49,-.3,.22,.36,.75,.87,.12],[.32,-.04,.05,-.09,.5,.42,0]],
   [[-.13,0,.12,.12,.23,.26,0],[.67,.38,-.38,-.45,-.86,-.68,-.23],[-.31,.08,.19,.17,.56,.73,-.1]],
   [[-.33,-.2,-.21,-.3,.55,.52,0],[.61,.77,.79,.81,-.72,-.67,-.53],[-.22,.37,.31,.53,.36,.66,-.21]],
   [[.24,-.22,.1,-.19,-.52,-.6,0],[-.88,.57,.9,.74,.88,.85,-.49],[.29,.31,.51,.63,.42,.79,-.27]]
  ],
  // 红裙。手沿耳侧收放，小幅歪头听牌，主手跟随腰部打开。
  [
   [[-.12,-.11,.12,.13,0,0,0],[.62,.35,-.46,-.61,0,0,-.15],[.27,.22,-.12,.08,0,0,-.05]],
   [[.09,.12,-.2,.12,0,0,0],[-.79,-.56,.62,.71,0,0,.31],[.24,-.12,.1,-.24,0,0,.09]],
   [[.38,.15,.22,-.19,0,0,0],[-.53,.86,-.69,-.72,0,0,-.46],[.59,.44,.26,.44,0,0,-.19]],
   [[-.45,.12,-.25,-.16,0,0,0],[.86,-.91,.92,.91,0,0,.61],[.38,-.42,.6,.45,0,0,.22]]
  ],
  // 回眸。视线和颈部先行，肩背随后，远侧手臂最后收势。
  [
   [[.15,-.13,-.12,0,.12,0,0],[-.61,.39,.46,.64,-.38,-.5,-.21],[.15,.26,.23,.26,-.1,-.21,-.08]],
   [[-.22,.05,.08,0,.05,0,0],[.76,-.61,-.47,-.58,.84,.68,.36],[-.38,-.21,.13,.29,.19,-.12,.14]],
   [[.35,.31,-.29,-.25,.12,.12,0],[-.77,-.82,.66,.7,-.72,-.78,.62],[.5,-.38,.18,-.21,.69,.46,.18]],
   [[-.39,-.13,-.18,-.23,.26,.08,0],[.92,.86,.93,.81,-.69,-.79,-.54],[.41,.5,.31,.43,.77,.82,-.2]]
  ]
 ]
 const offsets=[[.01,.025,.058,.105,.04,.08,0],[.03,.04,.075,.096,.021,0,.025],[.02,.01,.055,.087,.04,.07,0],[0,.05,.084,.099,.11,.151,.026]]
 const times=[1.83,1.92,2.46,2.99,2.59,2.21,2.92,2.38]
 const kindIndex=[0,1,2,3,2,2,3,1]
 const durations=[[.105,.32,.55,.91],[.054,.18,.43,.84],[.11,.262,.535,.9],[.086,.32,.61,.925],[.17,.35,.58,.925],[.065,.235,.475,.9],[.082,.27,.565,.90],[.087,.315,.57,.94]]
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>(x=clamp(x),x*x*(3-2*x))
 const arc=(x,a,b,c,d)=>ease((x-a)/(b-a))*(1-ease((x-c)/(d-c)))
 const zero=[0,0,0,0,0,0,0]
 function frame(id,n,t){
  const k=kindIndex[n],v=beats[id][k],q=durations[n],u=t/times[n],p={cue:true,MouthOpenY:0}
  const a=[zero,...v,zero],at=[0,...q]
  const win=k===3,lost=n===7
  function joint(j,lag=0){
   const f=(u-lag-offsets[id][j])/(1-offsets[id][j])
   let i=f<at[1]?0:f<at[2]?1:f<at[3]?2:3
   const value=a[i][j]+(a[i+1][j]-a[i][j])*ease((f-at[i])/(at[i+1]-at[i]))
   return value*(lost?(j===0?.96:.49):n===4?.81:n===5?.88:n===6&&j===0?-.85:1)
  }
  for(let j=0;j<keys.length;j++)p[keys[j]]=joint(j)
  const open=arc(u,0,q[1],q[2],.98)
  p.Ankle=-.69*joint(6,.059)
  p.HairFront=-.74*joint(0,.08)+.2*joint(1,.14)
  p.Skirt=-.76*joint(1,.071)+.14*joint(6,.12)
  p.Breath=arc(u,0,.13,.21,.45)*.79-arc(u,.23,.46,.48,.98)*.54
  p.BrowLY=(lost?-.64:k===1?.92:k===2?.65:.34)*arc(u,0,.14,.28,.68)
  p.Cheek=open*(win?.94:lost?.17:k===0?.57:.32)
  p.MouthForm=open*(lost?-.75:k===1?.18:win?.98:.71)
  // 看牌 → 回看搭档；补牌时会再低头一次。眨眼节奏独立于发音。
  const down=arc(u,0,.063,.14,.31)+(k===2?.8*arc(u,.36,.44,.49,.61):0)
  p.gazeY=.91*down-.29*open
  p.gazeX=(id===3?-.9:.7)*(open-down*.86)
  const b=[.23,.32,.17,.34,.29,.21,.22,.42][n],close=arc(t,b,b+.089,b+.132,b+.27)
  const smile=win?arc(u,.38,.49,.57,.74):0
  p.EyeLOpen=1-Math.max(close,smile*(id===3?.56:1),lost?.63*open:k===0?.22*open:0)
  p.EyeROpen=1-Math.max(close,smile*(id===3?1:.54),lost?.6*open:k===0?.24*open:0)
  return p
 }
 // 在既有轻声录音上标注入、出点。每次只播放一段，不拼接字词。
 const phrases=[[10,.81,.19,'好啦'],[0,.8,.14,'嗯？'],[1,1.26,.21,'嘘……你听'],[2,1.23,.38,'来，手给我'],[1,1.26,.34,'嘘……你听'],[10,.81,.27,'好啦'],[2,1.23,.31,'来，手给我'],[4,.81,.26,'慢一点']]
 const events=['默契','惊喜','期待','欢喜','会意','得意','雀跃','惋惜']
 let rig=null,owner=null,holder,portrait,id=-1,active=null,source,context,finalTimer,ready=false
 let serial=0,calling=null,reason=''
 function invite(kind){calling=kind?performance.now():null;reason=kind}
 const pool=new Map()
 function prime(){
  if(!window.AudioContext||FX.muted())return
  try{context??=new AudioContext()}catch{return}
  for(const [idx] of phrases){
   if(pool.has(idx))continue
   const path='assets/soft-'+idx+'.mp3'
   const get=async()=>{
    if(location.protocol==='file:'&&typeof DATA==='undefined')await SuPuppet.prepare(id)
    const url=typeof DATA!=='undefined'?DATA[path]:location.protocol==='file:'?window.SuFiles[path]:path
    const r=await fetch(url)
    if(!r.ok)throw Error('speech')
    return context.decodeAudioData(await r.arrayBuffer())
   }
   pool.set(idx,get().catch(()=>{pool.delete(idx);return null}))
  }
 }
 function hush(){
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
 }
 function cancel(){
  clearTimeout(finalTimer);hush();active=null;calling=null
  if(holder)delete holder.dataset.action
  if(owner&&!owner.done&&$('.seat-note b')){
   $('.seat-note b').textContent=owner.tone
   $('.seat-note p').textContent=owner.speech
  }
  const cap=$('.seat-caption')
  if(cap)cap.hidden=true
 }
 function speak(cue){
  if(FX.muted()||!context||active!==cue)return
  const [idx,len,lag]=phrases[cue.n]
  Promise.all([context.resume(),pool.get(idx)]).then(([,buffer])=>{
   if(active!==cue||!buffer||FX.muted())return
   const dt=(performance.now()-cue.start)/1000
   if(dt>lag+.44||context.state!=='running')return
   const s=context.createBufferSource(),gain=context.createGain()
   const start=context.currentTime+Math.max(.015,lag-dt)
   gain.gain.setValueAtTime(.96,start)
   gain.gain.setValueAtTime(.96,start+len-.064)
   gain.gain.linearRampToValueAtTime(0,start+len)
   s.buffer=buffer;s.connect(gain);gain.connect(context.destination)
   s.onended=()=>{if(source===s)source=null;gain.disconnect()}
   s.start(start,0,len);source=s;cue.speech=start
  }).catch(()=>{})
 }
 const idle=()=>({Breath:0,Skirt:0,HairFront:0,EyeLOpen:1,EyeROpen:1,MouthOpenY:0})
 function sample(now){
  if(!active){
   const p=idle(),m=owner?.face
   if(m){p.MouthForm=[0,.72,.37,.18,-.72,.56][m];p.BrowLY=[0,.18,.07,.53,-.55,.13][m]
    p.Cheek=[0,.21,.64,.08,.18,.41][m];p.AngleZ=[0,.065,-.16,-.04,.14,.14][m]}
   if(calling!=null){
    const t=(now-calling)/1000
    // 先回望，再抬手。四种造型保留各自的支撑侧和手腕延迟。
    const e=ease(t/.73),h=ease((t-.14)/.88),f=ease((t-.24)/.91)
    const gentle=reason==='loss',reach=reason==='warm'||reason==='hand',listen=reason==='tape'
    const wave=arc(t,.88,1.28,1.47,2.4)
    p.gazeY=.48*(1-e);p.gazeX=-.14*e;p.Cheek=.54*e;p.MouthForm=.69*e;p.BrowLY=.25*e
    p.AngleZ=[.41,-.37,.46,-.51][id]*e+.052*Math.sin(t*1.6)
    p.BodyAngleX=[-.38,.32,-.31,.43][id]*h
    p.ArmL=[.55,.17,.68,.49][id]*h;p.HandL=[.64,.27,.71,.35][id]*f
    p.ArmR=[.19,.55,0,-.45][id]*h;p.HandR=[.08,.76,0,-.39][id]*f
    if(gentle){p.gazeY+=.45*wave;p.BrowLY=-.4*e;p.AngleZ-=.26*wave;p.MouthForm=.24*e}
    if(reach){p.ArmL+=.17*wave;p.HandL+=.21*wave;p.Cheek=.8*e}
    if(listen){p.AngleZ*=-1;p.ArmL*=.5;p.HandL*=-.68;p.gazeX+=.6*wave}
   }
   return p
  }
  const {start,n,speech}=active,t=(now-start)/1000
  if(t<0)return idle()
  if(t>=times[n]){if(!owner.done)cancel();return idle()}
  const p=frame(id,n,t)
  if(source&&context.state==='running'&&speech!=null&&!FX.muted()){
   const u=context.currentTime-speech,[i,len]=phrases[n]
   if(u>=0&&u<len){
    const v=SuSpeech.soft[i].p[0],raw=u*SuSpeech.hz,j=Math.floor(raw)
    p.MouthOpenY=(v[j]+(v[j+1]-v[j])*(raw-j))*.01*clamp((len-u)/.058)
   }
  }
  return p
 }
 function dispose(){
  cancel();serial++;rig?.dispose();rig=null;owner=null;id=-1;holder=null;portrait=null;ready=false
 }
 function update(){
  if(!holder)return
  const motion=!document.documentElement.classList.contains('fx-reduced')
  if(FX.muted())hush()
  if(!motion&&active&&!owner.done)cancel()
  rig?.toggle(motion)
  holder.classList.toggle('lit',motion&&holder.dataset.renderer==='model')
  if(portrait)portrait.hidden=!(ready&&motion&&holder.dataset.renderer==='model')
 }
 function render(g){
  const i=look()
  return '<div class="player-art"></div><div class="seat-note">'+
   btn('wardrobe','<span>'+looks[i]+'</span>'+icon('next',14),'seat-dress','切换苏曼造型 · '+looks[i])+
   btn('chat','<span class="seat-face"></span><b>'+g.tone+'</b><p>'+g.speech+'</p>'+(g.feedback?'<small>'+g.feedback+'</small>':''),'bubble with-face')+
   '<div class="seat-caption" hidden aria-live="polite"></div></div>'
 }
 function mount(){
  const next=look()
  if(owner!==game()||id!==next){
   dispose();owner=game();id=next
   const token=serial
   if(owner.drape==null&&[40,80,100].some(v=>v>user().v&&v-user().v<=6))SuPuppet.prepare(next+1).catch(()=>{})
   holder=document.createElement('div');holder.className='seat-rig';holder.dataset.look=id
   const img=new Image();img.alt='苏曼 · '+looks[id];img.src=poster(id);holder.append(img)
   portrait=document.createElement('canvas');portrait.width=portrait.height=206
   img.decode().then(()=>{
    if(token!==serial)return
    rig=SumanLive.animate(holder,img,id,sample,portrait,()=>{if(token===serial){ready=true;update()}})
    update()
   }).catch(()=>{if(token===serial){holder.dataset.renderer='light';img.src=file('assets/p0-'+Math.min(id,2)+'.webp')}})
   prime()
  }
  $('.figure').prepend($('.player-art'))
  $('.player-art').append(holder)
  const face=$('.seat-face')
  face.style.backgroundImage='url("'+poster(id)+'")';face.append(portrait)
  update()
 }
 function fire(n,partner=false){
  if(!holder||owner!==game())return
  cancel()
  const cue={n,start:performance.now()}
  active=cue;holder.dataset.action=kinds[n]
  const cap=$('.seat-caption')
  cap.textContent=phrases[n][3];cap.hidden=false
  const b=$('.seat-note b');b.textContent=events[n]+' · '+kinds[n]
  if(partner)$('.seat-note p').textContent=['这张我接啦。','这对可算等到了。','等我补一张。'][Math.min(n,2)]
  rig?.act(0,440,500)
  prime();speak(cue)
  return times[n]*1000
 }
 function finish(r){
  const g=game()
  if(!holder||owner!==g||r.p<0||S.fast||document.hidden||document.documentElement.classList.contains('fx-reduced'))return false
  const winner=r.p%2===0
  $('.stage').classList.add('curtain')
  for(const el of document.querySelectorAll('.table header,.stage .interact,.stage .figure,.seat-note,.felt>*'))el.inert=true
  $('.seat-note p').textContent=r.p===2?'这一局，算咱俩一起赢的。':winner?'说好了，下局还跟你一队。':'我可没认输，再陪我一局。'
  $('.seat-note small')?.remove()
  const panel=document.createElement('div')
  panel.className='seat-verdict'
  const lines=r.bonus.map(([label])=>label).filter(label=>label!=='基础胡牌')
  const detail=winner?(lines.length?lines.join(' · '):r.t!=null?'胡 '+MJ.name(r.t):'组队胡牌'):'下一局，还和你一队'
  panel.innerHTML='<b>'+detail+'</b><span>好感度　'+g.begin+' → '+user().v+'</span>'+btn('tally','查看结算 '+icon('next',16),'primary')
  $('.love strong').textContent=user().v
  $('.love .meter i').style.width=user().v+'%'
  $('.love div>i').textContent=STAGES[stage(user().v)]
  $('.ahead').textContent=g.begin===100?'倾心已达成 · 本局结束':'本局好感 +'+(user().v-g.begin)
  $('.felt').append(panel)
  FX.won(r)
  finalTimer=setTimeout(()=>{if(owner===g&&view==='table')tally()},(times[active?.n??3]+.1)*1000)
  return true
 }
 function tally(){
  if(view!=='table'||!game()?.done)return
  FX.stop();dispose();table()
 }
 function wardrobe(){
  const pinned=game().drape!=null
  modal('苏曼 · 牌桌造型','<div class="seat-grid">'+looks.map((name,i)=>
   btn('dress:'+i,'<img src="'+poster(i)+'" alt=""><span>'+name+'</span>',look()===i?'selected':'')).join('')+
   '</div><p class="muted">选定后本局保持该造型，好感和奖励照常结算。跟随好感时，40 点滑肩，80 点红裙，100 点回眸。</p>'+
   btn('dress:4',pinned?'恢复跟随好感':'✓ 已跟随好感','secondary wide')+
   (fourTrial?'':btn('tryFour','试打吃、碰、杠、胡 '+icon('next',16),'primary wide'))+
   (fourTrial?'':'<p class="muted">试打使用独立进度，退出后可继续原局。</p>'))
 }
 function change(n){
  const g=game()
  if(n===4)delete g.drape;else g.drape=n
  save();close();table()
 }
 function tryFour(){
  const u=new URL(location.href)
  u.searchParams.set('demo','suman');u.searchParams.set('look',String(view==='table'&&S.id===0?look():0));u.hash='table'
  location.href=u.href
 }
 function redeal(){
  const prev=game()?.drape??null
  S=trial();start(-1,true,true,prev)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(owner?.done)tally();else cancel()}})
 window.addEventListener('pagehide',()=>{if(owner?.done)tally();else cancel()})
 return {look,invite,iconFor,render,mount,fire,finish,tally,cancel,dispose,wardrobe,change,tryFour,redeal,update,frame,times}
})()
