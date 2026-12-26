// 苏曼 · 表情与牌桌演出。仅展示已经发生的事件，不改牌面、奖励或存档。
const FX = (()=>{
 const moods=['常态','开心','害羞','惊讶','轻嗔','撒娇','眨眼','看牌','眨眼轻笑']
 const lines=['我下播了。这里还缺搭档吗？','听到没，刚好同一拍！','被你发现了，脸颊是有点烫。','这张……你怎么猜到的？','讨厌，等你赢了我再说吧。','再抱一会儿，这一局可以晚点开始。']
 const titles=['吃','碰','杠','胡'],codes=['chi','peng','gang','hu']
 const dress=['日常','滑肩','红裙']
 const media=window.matchMedia('(prefers-reduced-motion: reduce)')
 let prefs={mute:false,reduce:false},clip=null,expires,labMood=0,outfit=0,line=lines[0],returnTo='home'
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('mahjong-fx-1')))}catch{}
 const quiet=()=>media.matches||prefs.reduce||navigator.deviceMemory<=1
 const audioFiles=Object.fromEntries(codes.map(k=>{
  const file='assets/fx-'+k+'.wav'
  let sound=new Audio();sound.preload='auto';sound.src=typeof DATA==='undefined'?file:DATA[file]
  return [k,sound]
 }))
 // 任一表情层加载失败时显示已有静态立绘，牌局继续。
 for(const part of ['2701-portrait','2701-brow','2701-eyes','2701-lips','fx-type']){
  const im=new Image(),path='assets/'+part+'.webp'
  im.onerror=()=>document.documentElement.classList.add(part==='fx-type'?'no-type':'fx-fallback')
  im.src=typeof DATA==='undefined'?path:DATA[path]
 }
 const speaker=()=>icon(prefs.mute?'mute':'sound',17)+(prefs.mute?'静音':'音效')
 const motion=()=>icon('sparkle',16)+(quiet()?'减弱动效':'完整动效')
 const tool=(kind,text)=>btn('fx:'+kind,text,'glass fx-'+kind)
 const controls=()=>tool('sound',speaker())+tool('motion',motion())
 function preferences(){
  document.documentElement.classList.toggle('fx-reduced',quiet())
  for(let b of document.querySelectorAll('.fx-sound')){b.innerHTML=speaker();b.setAttribute('aria-pressed',!prefs.mute)}
  for(let b of document.querySelectorAll('.fx-motion')){b.innerHTML=motion();b.setAttribute('aria-pressed',!quiet())}
 }
 function stop(){
  clearTimeout(expires)
  if(clip){clip.pause();clip.currentTime=0;clip=null}
  document.querySelectorAll('.burst,.skipfx,.last-look').forEach(e=>e.remove())
  document.querySelectorAll('.glance,.change-look').forEach(e=>e.classList.remove('glance','change-look'))
 }
 media.addEventListener('change',()=>{stop();preferences()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 // 生成的三张透明图集共用 3×3 网格。眼部有独立的闭眼帧，不改嘴部。
 function face(i,cls=''){
  return '<span class="expression '+cls+'" style="--mx:'+i%3*50+'%;--my:'+Math.floor(i/3)*50+'%" role="img" aria-label="苏曼 · '+moods[i]+'"><i class="brow"></i><i class="eyes"></i><i class="lips"></i></span>'
 }
 const mask=(v,i=0)=>face(i,'mask look'+suit(v))
 const portrait=(i=0,cls='')=>face(i,'portrait '+cls)
 const moodAfter=(kind,v,before)=>before<80&&v>=80?2:kind==='吃'?1:kind==='碰'?3:before<40&&v>=40?1:3
 function react(kind,v,before){
  let idx=moodAfter(kind,v,before)
  if(stage(v)>stage(before))idx=[0,2,1,5,2,1][stage(v)]
  return idx
 }
 const settings=()=>'<div class="prefbar">'+controls()+'</div>'
 function side(suman){
  return (suman?tool('visit',icon('sparkle',17)+'演出'):'')+tool('sound',speaker())
 }
 const glyph=n=>'<i class="mark" data-name="'+titles[n]+'" style="background-position:'+n%2*100+'% '+Math.floor(n/2)*100+'%" aria-hidden="true"></i>'
 function burst({kind,tiles=[],draw=null,actor='你',points=0,limit=false,winner=true,team=false,from=0,to=0,ai=false,preview=false}){
  const label=kind==='杠'?'明杠':kind
  const n=kind.includes('杠')?2:titles.indexOf(kind),code=codes[n]
  const host=$('.studio-scene')||$('.victory-box')||$('.stage')
  if(!host||!code)return
  stop()
  const reduced=quiet(),fast=!preview&&S.fast
  let span=fast?640:ai?830:n===3?2350:preview?2700:n===2?2080:1620
  if(!prefs.mute&&!fast&&!ai){
   clip=audioFiles[code];clip.volume=.67
   clip.play().catch(()=>{})
  }
  const result=n===3
  const amount=ai?'':limit?'好感已满':points?'好感 +'+points:''
  const owner=result?(winner?'我方':'对手')+' · '+actor+(team?'胡牌':'自摸'):ai?actor+' · '+label:label
  const desc=result?(winner?'组队胜利':'对手获胜'):amount
  const addition=draw==null?'':'<span class="extra">补</span>'+tile(draw,'supply')
  const sparks=Array.from({length:16},(_,i)=>'<i style="--angle:'+i*22.5+'deg;--dist:'+(52+i%4*11)+'%;--wait:'+i%3*62+'ms"></i>').join('')
  const content='<div role="status" class="burst '+code+(fast||ai?' swift':'')+(winner?'':' rival')+'" style="--life:'+span+'ms">'+
   '<div class="ripple"></div><div class="flecks">'+sparks+'</div>'+glyph(n)+
   '<div class="caption"><div class="fx-title">'+owner+(desc?' <strong>'+desc+'</strong>':'')+'</div>'+
   (result?'':'<div class="fx-tiles">'+tiles.map((t,j)=>tile(t,'f'+j)).join('')+addition+'</div>')+'</div></div>'
  host.insertAdjacentHTML('beforeend',content)
  if(!ai&&!fast)host.insertAdjacentHTML('beforeend',btn('fx:cancel',icon('skip',14)+'跳过演出','skipfx'))
  if(!reduced&&!fast&&!ai){
   if(from!==to&&!result){
    const figure=host.querySelector('.figure')||host.querySelector('.model')
    if(figure){
     figure.classList.add('change-look')
     figure.insertAdjacentHTML('beforeend','<span class="last-look"><img alt="" src="'+bodyArt(0,from*40)+'">'+mask(from*40,7)+'</span>')
    }
   }
   if(n===2||n===0)host.classList.add('glance')
  }
  expires=setTimeout(stop,span)
 }
 function played(o,before){
  let m=game().m,b=m.seats[0].m.findLast(b=>b.kind===o.kind&&b.tiles.includes(o.t))
  if(!b)return
  burst({kind:o.kind,tiles:b.tiles,draw:o.kind.includes('杠')?m.drawn:null,
   points:user().v-before,limit:before>=100,from:S.id===0?suit(before):0,to:S.id===0?suit(user().v):0})
 }
 function won(r){
  if(r.p<0)return
  burst({kind:'胡',actor:names()[r.p],team:r.from!==r.p&&!r.bonus.some(b=>b[0]==='自摸'),winner:r.p%2===0})
 }
 function rival(m,previous){
  let o=m.recent
  if(!o||!o.p||o===previous||S.fast||$('.burst:not(.swift)'))return
  let b=m.seats[o.p].m.findLast(b=>b.kind===o.kind&&b.tiles.includes(o.t))
  if(b)burst({kind:o.kind,tiles:b.tiles,actor:names()[o.p],ai:true})
 }
 function studio(){
  const v=outfit*40
  root.className='studio'
  const slot=(value,label,active,cls='')=>btn('fx:'+value,label,cls+(active?' chosen':''))
  root.innerHTML=`<div class="studio-wrap">
   <header>${btn('fx:leave',icon('back',24),'circle','返回')}<b>牌桌演出</b><nav>${controls()}</nav></header>
   <div class="studio-scene">
    <div class="model"><img src="${bodyArt(0,v)}" alt="苏曼 · ${dress[outfit]}">${mask(v,labMood)}</div>
    <div class="looks">${dress.map((d,i)=>slot('dress'+i,d,i===outfit)).join('')}</div>
    <div class="studio-caption">${portrait(labMood)}<div><b>苏曼 <span>·　${moods[labMood]}</span></b><p>${line}</p></div></div>
   </div>
   <section class="console">
    <h2>独立表情 <small>01 — 06</small></h2>
    <div class="moods">${moods.slice(0,6).map((name,i)=>slot('mood'+i,portrait(i,'swatch')+name,labMood===i)).join('')}</div>
    <h2>牌局反馈 <small>点击重播</small></h2>
    <div class="cues">${titles.map((name,i)=>btn('fx:cue'+i,glyph(i)+'<span>'+['顺子 +2','刻子 +3','明杠 +5','我方胡牌'][i]+'</span>',codes[i],name)).join('')}</div>
    <div class="variations">${['暗杠 +6','补杠 +2','搭档胡','对手胡'].map((v,i)=>btn('fx:cue'+(i+4),v)).join('')}</div>
    ${btn('fx:try',icon('cards',21)+'试打明杠　35 → 40 好感'+icon('next',17),'primary wide')}
    <small>试打使用独立进度，不会改变原牌局</small>
   </section></div>`
  preferences()
 }
 function demo(i){
  const kind=['吃','碰','杠','胡','暗杠','补杠','胡','胡'][i]
  const tiles=[[0,1,2],[13,13,13],[2,2,2,2],[],[25,25,25,25],[6,6,6,6],[],[]][i]
  const draw=[null,null,15,null,8,21,null,null][i]
  const phrase=['接得漂亮。咱俩果然合拍。','碰到一块了。你也在等这张？','这张，等很久了吧？','说好了，下一局还和你一队。','你藏得真好，连我都没猜到。','凑齐了！这次可别放跑它。','今晚这场，算咱俩一起赢的。','我可没认输，再陪我一局。']
  labMood=[1,3,1,1,3,5,1,4][i];line=phrase[i]
  studio()
  burst({kind,tiles,draw,actor:i===6?'苏曼':i===7?'周屿':'你',team:i!==3,points:values[kind],winner:i!==7,preview:true})
 }
 function actFx(a){
  if(a==='sound'||a==='motion'){
   if(a==='sound')prefs.mute=!prefs.mute
   else if(media.matches||navigator.deviceMemory<=1)toast('已跟随设备减少动态效果')
   else prefs.reduce=!prefs.reduce
   try{localStorage.setItem('mahjong-fx-1',JSON.stringify(prefs))}catch{}
   preferences();return
  }
  if(a==='visit'){returnTo=view;go('showcase');return}
  if(a==='leave'){go(returnTo);return}
  if(a==='try'){
   const u=new URL(location.href)
   u.searchParams.set('demo','suman');u.hash='table'
   if(location.search===u.search){S=trial();go('table')}else location.href=u.href
   return
  }
  if(a.startsWith('cue'))return demo(+a.slice(-1))
  if(a.startsWith('mood')){labMood=+a.slice(-1);line=lines[labMood];studio()}
  if(a.startsWith('dress')){outfit=+a.slice(-1);studio()}
 }
 preferences()
 return {studio,stop,act:actFx,settings,side,portrait,mask,react,played,won,rival,preferences}
})()
