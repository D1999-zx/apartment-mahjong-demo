const $=s=>document.querySelector(s), root=$('#page'), dlg=$('#overlay')
const patterns={
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 collapse:'M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 portrait:'M3 8h3l2-4h8l2 4h3v12H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 lens:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5m-5-3a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 pause:'M8 5v14M16 5v14',
 heart:'M12 21 3.8 13C-3 5 6 0 12 6 18 0 27 5 20.2 13Z',
 film:'M3 4h18v16H3z M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4M7 12h10',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 key:'M14 13a6 6 0 1 0-3-3L2 19v3h4v-3h3v-3h2z M17 7h.1',
 settings:'M9 3H4m16 0h-5M4 12h9m7 0h-1M4 21h2m6 0h8M9 3a3 3 0 1 0 6 0 3 3 0 1 0-6 0M13 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 21a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 help:'M8.5 9a3.5 3.5 0 1 1 6 2.5Q12 13 12 15M12 18h.01M12 2a10 10 0 1 0 .01 0Z',
 back:'m14 5-7 7 7 7', next:'m9 5 7 7-7 7',skip:'m4 6 6 6-6 6m9-12 6 6-6 6',
 close:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5L20 6',play:'M7 4v16l13-8Z',
 cards:'M6 5H3v16h13v-3M9 2h12v15H9ZM15 6v7m-3-6h6v4h-6Z',
 sparkle:'M11 3Q12 12 20 13 12 14 11 22 10 14 2 13 10 12 11 3M19 1v6m-3-3h6',
 users:'M2 20v-2a6 6 0 0 1 12 0v2M8 3a4 4 0 1 1-.01 0M16 4a4 4 0 0 1 0 7M17 13q5 1 5 7',
 menu:'M4 6h16M4 12h16M4 18h16',
 mute:'M4 9h4l5-5v16l-5-5H4ZM17 9l5 6m0-6-5 6',
 sound:'M2 10v4M7 6v12M12 3v18M17 7v10M22 10v4',
 chat:'M20 4H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4v4l5-4h7a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2ZM7 11h.01M12 11h.01M17 11h.01'
}
const icon=(key,size=19)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['heart','play'].includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${patterns[key]}"/></svg>`
const btn=(act,cap,cls='',label='')=>`<button type="button" data-go="${act}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${cap}</button>`
const pic=(i,j=0)=>'assets/c'+i+'-'+j+'.webp', bodyArt=(i,v)=>'assets/p'+i+'-'+suit(v)+'.webp'
const avatar=(i,cls='')=>`<img class="avatar ${cls}" alt="${CAST[i].name}" src="${pic(i)}">`
const pad=i=>String(i).padStart(2,'0')
const blank=()=>({id:0,users:CAST.map((_,i)=>({open:i<2,v:1,films:[],wins:0,games:0})),game:null,lesson:true,fast:false,wallet:{balance:0,records:[]}})
const trying=new URLSearchParams(location.search).get('demo')==='suman'
const preset=new URLSearchParams(location.search).get('look')
const fourTrial=trying&&/^[0-3]$/.test(preset)
function trial(){
 let data=blank()
 data.users[0].v=fourTrial?[10,46,82,100][Number(preset)]:35
 if(data.users[0].v===100){data.users[0].films=[0];data.users[2].open=true}
 return data
}
let preview=new URLSearchParams(location.search).get('demo')==='album'
let key='mahjong-dates-v3'+(preview?'-sample':''), S, storeOK=true, timer=null, toastTimer, yScroll=0, view='', selected=-1, talkIndex=0, mode='', pending=0
try{S=trying?trial():JSON.parse(localStorage.getItem(key))}catch{}
if(!S){
 S=blank()
 if(preview){S.users[0].v=100;S.users[0].films=[0];S.users[2].open=true;S.lesson=false}
}
// 旧存档保留解锁和牌桌状态，只补钱包。
S.wallet??={balance:0,records:[]}
function save(){if(trying)return;try{localStorage.setItem(key,JSON.stringify(S))}catch{if(storeOK){storeOK=false;toast('当前浏览器无法保存，进度仅在本次打开时有效')}}}
const who=()=>CAST[S.id],user=()=>S.users[S.id],game=()=>S.game
const names=()=>['你','陆骁',who().name,'周屿']
function toast(msg){let n=$('#notice');clearTimeout(toastTimer);n.textContent=msg;n.classList.add('on');toastTimer=setTimeout(()=>n.classList.remove('on'),2400)}
function modal(title,html,cls=''){
 Invite.clear();FX.stop();SuTable.cancel();clearTimeout(timer);mode=cls
 dlg.className=cls;dlg.innerHTML=`<section class="panel"><div class="modalhead"><h2>${title}</h2>${btn('dismiss',icon('close',23),'circle','关闭')}</div>${html}</section>`
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function close(keepRoute=false){
 if(!keepRoute&&/^#(recharge|unlock-270[3-6])$/.test(location.hash))history.replaceState(null,'','#home')
 shop.order=null;mode='';if(dlg.open)dlg.close();dlg.innerHTML='';schedule();Invite.arm()}
function go(to,replace=false){
 $('#notice').classList.remove('on');close();if(view==='home'&&$('.roster'))yScroll=$('.roster').scrollTop
 if(location.hash!=='#'+to)history[replace?'replaceState':'pushState'](null,'','#'+to)
 render()
}
function render(){
 Invite.clear();Night.dispose();Portrait.dispose();SuTable.dispose();FX.stop();clearTimeout(timer)
 let route=location.hash.slice(1)
 if(['after','after-choose','after-hand','after-radio'].includes(route)){view='after';Night.mount(route);return}
 if(Portrait.readRoute(route))return
 if(route==='showcase'){view='showcase';FX.studio();return}
 view=['table','album'].includes(route)?route:'home'
 if(view==='table'){
  if(!game()&&!user().open){S.id=0;save()}
  if(!game()){start(-1,S.lesson);return}
  else{S.id=game().id;table();return}
 }
 if(view==='album')album()
 else {
  const match=/^unlock-(270[3-6])$/.exec(route)
  if(match){S.id=CAST.findIndex(c=>c.room===match[1]);talkIndex=0;save()}
  home()
  if(match){$('.person.active').scrollIntoView({block:'nearest'});buy()}
  if(route==='recharge')wallet()
 }
}
window.addEventListener('popstate',()=>{close(true);render()})
const skip=(label='演示跳过')=>btn('skip',icon('skip',16)+label,'pill skip')
const help=()=>btn('rules',icon('help',22),'circle','玩法说明')
const back=(a='home')=>btn(a,icon('back',25),'circle','返回大厅')
const bar=v=>`<div class="meter"><i style="width:${v}%"></i></div>`
function home(){
 const c=who(),u=user(),i=S.id,g=game(),open=u.open
 root.className='home'
 root.innerHTML=`<div class="cover"><img src="${pic(i)}" alt="${c.name}"></div>
 <header><h1><img src="assets/logo.webp" alt="爱情公寓麻将"><em>成人版</em></h1><nav>${trying?btn('endTrial','退出试打','pill'):skip()}${help()}${btn('settings',icon('settings',19),'circle','设置')}</nav></header>
 <div class="intro"><div class="featured"><div class="room"><i></i> ROOM ${c.room} <i></i></div>
 ${btn('fx:visit',icon('sparkle',17)+'表情与特效','stage-link','苏曼表情与特效演示')}${btn('photo',icon('expand',16)+(i===0?'动态互动':'看大图'),'photo-link',(c.id===0?'动态互动 · ':'')+'全屏查看'+c.name)}</div>
 <div class="heroName"><strong>${c.name}</strong><span>${c.job}　·　${c.age} 岁</span></div>
 ${btn('say',icon('chat',20)+'<span>'+(talkIndex%2?chatAt(i,u.v).speech:c.line)+'</span>','line')}
 <div class="homeLove">${open?icon('heart',18)+'<b>好感度</b><strong>'+u.v+'</strong><small>/ 100</small>'+bar(u.v)+'<span>'+STAGES[stage(u.v)]+'</span>':icon('lock',16)+'任一搭档首次满好感，可按顺序解锁'}</div>
 </div>
 <aside><div class="asideHead"><h2>${icon('users',22)}选择搭档 <small>${S.users.filter(x=>x.open).length}/6</small></h2>${walletButton()}</div>
 <div class="roster">${CAST.map((c,k)=>{
  let x=S.users[k]
  return btn('pick:'+k,`<img src="${pic(k)}" alt=""><span class="name">${c.name} ${k<2?'<small>免费</small>':''}</span><span class="sub">${x.open?icon('heart',14)+' <b>'+x.v+'</b> / 100':'<span class="cost">¥'+PRICE/RATE+' / '+PRICE+' 心动币</span>'}</span><i>${k===i?icon('check',18):x.open?icon('next'):icon('lock')}</i>`,'person'+(k===i?' active':'')+(!x.open?' locked':''))
 }).join('')}</div>
 <div class="footnote">${icon('sparkle',15)} 首次满好感，解锁下一位搭档</div></aside>
 <div class="actions">${btn('album',icon('film',22)+'约会影集'+(u.films.length?' <small>'+u.films.length+'/4</small>':''),'secondary')}${btn(open?(g&&g.id===i?'resume':'start'):'buy',(open?icon('cards',24):icon('key',22))+(open?g&&g.id===i?'继续对局':u.v===100&&u.films.length<4?'选择约会':'组队开局':'解锁搭档')+icon('next'),'primary')}</div>`
 let roster=$('.roster');roster.scrollTop=yScroll
 roster.onscroll=()=>yScroll=roster.scrollTop
}
function pick(i){yScroll=$('.roster').scrollTop;S.id=i;talkIndex=0;save();home()}
const PRICE=120, RATE=10, PACKS=[6,12,24,48]
const coin='<span class="coin" aria-hidden="true">'+icon('heart',12)+'</span>'
let shop={target:null,pack:12,order:null}
function walletButton(){
 return btn('wallet',coin+'<b>'+S.wallet.balance+'</b><span class="addFunds">充值 ＋</span>','funds','余额 '+S.wallet.balance+' 心动币，去充值')
}
function shopHero(id){
 let c=CAST[id]
 return `<div class="shopHero"><img src="${pic(id)}" alt="${c.name}"><div><small>ROOM ${c.room}</small><strong>${c.name}</strong><span>${c.job} · ${c.age} 岁</span></div></div>`
}
function buy(){
 let c=who(),order=S.users.filter((u,k)=>!u.open&&k<=S.id).length
 shop.target=c.id;shop.order=null
 if(user().open)return modal('已解锁'+c.name,shopHero(c.id)+'<p>这位搭档已开放，无需再次购买。</p>'+btn('start','和她组队','primary wide'),'shop')
 let b=S.wallet.balance,can=b>=PRICE
 modal('解锁搭档',`${shopHero(c.id)}
 <div class="priceLine"><strong>单人解锁</strong><b>¥${PRICE/RATE} <em>或</em> ${PRICE} 心动币</b></div>
 <div class="balanceLine"><span>${coin} 余额 <b>${b}</b> 心动币</span>${btn('refill','去充值 '+icon('next',14),'plain')}</div>
 <div class="stack payOptions">
 ${btn(can?'spend':'pay',can?'用 '+PRICE+' 心动币解锁':'¥'+PRICE/RATE+' 直接购买','primary')}
 ${btn(can?'pay':'refill',can?'¥'+PRICE/RATE+' 直接购买':'还差 '+(PRICE-b)+' 心动币 · 去充值','secondary')}
 </div>
 <p class="alternative">再有 ${order} 位搭档首次满好感，即可免费解锁${c.name}。</p>
 <div class="demoFoot"><small>模拟支付，不会扣款</small>${btn('free',icon('skip',14)+'跳过支付','plain')}</div>`,'shop buySheet')
}
function wallet(fromRole=false,choice){
 if(!fromRole)shop.target=null
 shop.order=null
 let c=CAST[shop.target],b=S.wallet.balance,due=PRICE-b
 shop.pack=choice??(c&&due>0?PACKS.find(x=>x*RATE>=due):12)
 modal('心动币充值',`<div class="balanceCard"><div><small>当前余额</small><div>${coin}<strong>${b}</strong> 心动币</div></div>${btn('records','收支明细 '+icon('next',14),'plain')}</div>
 ${c?`<div class="forWho">${avatar(c.id)}<span>解锁${c.name}需 ${PRICE} 币<br><small>${due>0?'还差 '+due+' 币':'余额充足，可直接返回解锁'}</small></span>${btn('buy','返回解锁','plain')}</div>`:''}
 <div class="priceLine"><strong>选择金额</strong><small>¥1 = ${RATE} 心动币</small></div>
 <div class="packs">${PACKS.map(x=>`<button type="button" data-go="pack:${x}" aria-pressed="${x===shop.pack}" class="pack"><strong>${coin}${x*RATE}<small>币</small></strong><span>¥${x}</span>${x===shop.pack?'<i>'+icon('check',14)+'</i>':''}</button>`).join('')}</div>
 <div class="priceLine"><small>充值后余额</small><b>${b+shop.pack*RATE} 心动币</b></div>
 ${btn('deposit','充值 ¥'+shop.pack+' · 获得 '+shop.pack*RATE+' 币','primary wide')}
 <div class="demoFoot"><small>仅演示，不会扣款</small>${btn('fastFunds',icon('skip',15)+'跳过支付到账','plain')}</div>`,'shop rechargeSheet')
}
function ledger(){
 let list=S.wallet.records
 modal('收支明细',`<div class="balanceLine"><span>${coin} 当前余额</span><b>${S.wallet.balance} 心动币</b></div>
 <div class="ledger">${list.length?list.map(row=>{
 let d=new Date(row.time),title=row.kind==='deposit'?'充值 ¥'+row.cash:'解锁'+CAST[row.id].name
 let amount=row.kind==='cash'?'¥'+row.cash:(row.delta>0?'+':'')+row.delta+' 币'
 return `<div><span><b>${title}</b><small>${pad(d.getMonth()+1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} · ${row.skip?'演示跳过':row.kind==='cash'?'模拟直购':row.kind==='deposit'?'模拟充值':'余额购买'}</small></span><span><b class="${row.delta>0?'credit':''}">${amount}</b><small>余额 ${row.balance} 币</small></span></div>`
 }).join(''):'<p class="muted">暂无记录。充值或购买搭档后可在这里查看。</p>'}</div>
 ${btn('backFunds','返回充值','secondary wide')}`,'shop')
}
function checkout(kind,skip=false){
 let id=shop.target,credit=kind==='deposit',use=kind==='spend'
 if(!credit&&(id!==S.id||user().open))return buy()
 if(use&&S.wallet.balance<PRICE)return wallet(true)
 if(credit&&!PACKS.includes(shop.pack))return
 let cash=credit?shop.pack:use?0:PRICE/RATE,delta=credit?cash*RATE:use?-PRICE:0
 shop.order={kind,id,cash,delta,skip}
 if(skip)return settle()
 modal(credit?'确认充值':'确认购买',`<div class="bill">
 <div><span>${credit?'到账数量':'解锁搭档'}</span><b>${credit?delta+' 心动币':CAST[id].name}</b></div>
 <div><span>支付方式</span><b>${use?'心动币余额':'模拟支付'}</b></div>
 <div><span>支付后余额</span><b>${S.wallet.balance+delta} 心动币</b></div>
 <div><span>本次支付</span><strong>${use?PRICE+' 心动币':'¥'+cash}</strong></div></div>
 <p class="muted">${credit?'仅增加演示余额，购买搭档需要单独确认。':'仅解锁所选搭档，初始好感 1 点。'}本次演示不会产生真实扣款。</p>
 <div class="row">${btn('cancelOrder','取消','secondary')}${btn('settle',use?'确认解锁':'确认模拟支付','primary')}</div>
 ${btn('settleSkip',icon('skip',14)+'跳过确认，模拟成功','plain wide')}`,'shop')
}
function settle(){
 let o=shop.order
 if(!o)return
 shop.order=null
 let {kind,id,delta}=o,deposit=kind==='deposit'
 if(!deposit&&(S.id!==id||S.users[id].open))return buy()
 if(S.wallet.balance+delta<0)return buy()
 S.wallet.balance+=delta
 if(!deposit)S.users[id].open=true
 S.wallet.records.unshift({...o,time:Date.now(),balance:S.wallet.balance})
 save()
 if(view==='album')album();else home()
 if(deposit){
  let c=CAST[id],remain=PRICE-S.wallet.balance
  modal('充值成功',`<div class="receipt">${coin}<strong>+${delta} 心动币</strong><span>当前余额 ${S.wallet.balance} 币</span></div>
  ${c?'<p class="muted">尚未购买'+c.name+'。'+(remain>0?'还差 '+remain+' 心动币。':'余额已足够，返回后可确认解锁。')+'</p>':''}
  <div class="stack">${btn(c?'buy':'dismiss',c?'返回解锁'+c.name:'完成','primary')}${btn('records','查看收支明细','plain')}</div>`,'shop')
 }else{
  let c=CAST[id]
  modal('已解锁'+c.name,`${shopHero(id)}<p>“${c.talk[0]}”</p><p class="muted">${kind==='cash'?'模拟支付 ¥'+o.cash:'已用 '+PRICE+' 心动币'} · 余额 ${S.wallet.balance} 心动币</p><div class="stack">${btn('start','和'+c.name+'组队开局','primary')}${btn('dismiss','稍后再玩','plain')}</div>`,'shop')
 }
}
function album(){
 const c=who(),u=user(),v=u.v
 root.className='album'
 root.innerHTML=`<header>${back()}<h2>约会影集</h2>${skip()}</header>
 <div class="albums"><div class="albumcard"><img src="${pic(c.id)}" alt="${c.name}"><div><small>ROOM ${c.room}　/　${c.job}</small><h2>${c.name}</h2><b>${icon('heart',17)} ${u.open?v+' / 100':'未解锁'}</b></div></div>
 <section>${c.id===0?Night.card():''}<div class="asideHead"><h2>我们的约会</h2><span>已收藏　<b>${pad(u.films.length)}</b> / 04</span></div>
 <p>${v<100?'好感达到 100 赠送首段影片，之后可任选一段挑战。':u.films.length===4?'所有约会均已收藏，随时可以重温。':'任选一张锁定封面，和她再赢一局就能解锁。'}</p>
 <div class="films">${c.films.map(([title],j)=>{
  let mine=u.films.includes(j),active=game()?.id===S.id&&game().target===j&&!game().done
  return btn('film:'+j,`<div class="still"><img src="${pic(c.id,j)}" alt=""><i>${icon(mine?'play':'lock',19)}</i></div><div><small>EP. 0${j+1}　/　00:12</small><strong>${title}</strong><span>${mine?'已收藏 · 点击播放':j===0?'好感达到 100 解锁':active?'挑战进行中':'组队胜利 1 次'}</span></div>${icon('next')}`,'episode'+(mine?' mine':''))
 }).join('')}</div>
 ${btn(u.open?'normal':'buy',u.open?(v<100?'继续提升好感':'自由对局'):'解锁搭档','secondary wide')}
 </section></div>`
}
function episode(j){
 let c=who(),u=user(),name=c.films[j][0]
 if(!u.open)return buy()
 if(u.films.includes(j)){
  modal(name,`<video playsinline autoplay muted data-go="toggle" preload="auto" poster="${pic(c.id,j)}" src="assets/v${c.id}-${j}.mp4"></video><div class="player">${btn('toggle','暂停','plain')}<input type="range" min="0" step=".05" max="12" value="0" aria-label="播放进度"><small>00:00 / 00:12</small></div><div class="row">${btn('album',icon('skip')+'跳过播放','secondary')}${btn('album','返回影集','primary')}</div>`,'movie')
  let video=$('video'),control=$('.player button'),slider=$('.player input'),clock=$('.player small')
  video.onpause=()=>control.textContent=video.ended?'重播':'播放'
  video.onplay=()=>control.textContent='暂停'
  video.ontimeupdate=()=>{slider.value=video.currentTime;clock.textContent='00:'+pad(Math.floor(video.currentTime))+' / 00:12'}
  slider.oninput=()=>video.currentTime=Number(slider.value)
  video.play().catch(()=>control.textContent='播放')
  $('video').onerror=()=>{let p=document.createElement('p');p.textContent=c.films[j].slice(1).join(' ');$('video').after(p)}
  return
 }
 if(u.v<100)return modal(name,`<p>还差 ${100-u.v} 点好感。${j?'满好感后可指定这段影片，再赢一局即可解锁。':'满好感就能直接观看这段影片。'}</p><div class="stack">${btn('normal','和'+c.name+'组队','primary')}${btn('max','跳过积累，直接满好感','secondary')}</div>`)
 pending=j
 modal('约好这一场',`<img class="banner" alt="${name}" src="${pic(c.id,j)}"><h3>${name}</h3><p>与${c.name}对抗陆骁和周屿。你或她先胡牌，就能解锁本段。失利可以重试。</p><div class="stack">${btn('challenge:'+j,'组队挑战','primary')}${btn('instant:'+j,icon('skip')+'跳过对局，直接胜利','secondary')}</div>`)
}
const values={吃:2,碰:3,杠:5,暗杠:6,补杠:2}
function earn(value,g){
 let u=user(),before=u.v
 u.v=Math.min(100,before+value)
 if(before<100&&u.v===100){
  u.films.push(0)
  let next=S.users.findIndex(x=>!x.open)
  if(next>=0)S.users[next].open=true
  if(g){g.film=0;g.newId=next}
  return '已收藏首段影片'+(next>=0?'，解锁了'+CAST[next].name:'')
 }
 if(stage(before)<stage(u.v))return '新互动 · '+GIFTS[stage(u.v)]
 return ''
}
function gain(label,amount){
 let g=game(),msg=earn(amount,g)
 g.scores.push([label,amount]);if(msg&&!g.done)g.feedback=msg
}
function start(target=-1,lesson=false,force=false,pin=fourTrial?Number(preset):null){
 if(!user().open)return buy()
 if(target>=0&&(user().v<100||user().films.includes(target)))return go('album')
 let g=game()
 if(g&&!g.done&&!force){
  if(g.id===S.id&&g.target===target)return go('table')
  return modal('已有进行中的牌局',`<p>和${CAST[g.id].name}的牌局还未结束。换桌将放弃原局，已获得的好感保留。</p><div class="stack">${btn('replace:'+target,'换桌开局','primary')}${btn('resume','继续原局','secondary')}</div>`)
 }
 let m=MJ.create(lesson,fourTrial&&S.id===0)
 selected=-1
 S.game={id:S.id,target,m,begin:user().v,scores:[],...chatAt(S.id,user().v),done:false,film:-1,newId:-1}
 if(S.id===0&&pin!=null)S.game.drape=pin
 S.lesson=false;save();go('table')
}
function finish(r,sim=false){
 let g=game();if(g.done)return
 clearTimeout(timer)
 let win=r.p===0||r.p===2,u=user()
 if(S.id===0)g.finalDrape=SuTable.look()
 $('#notice').classList.remove('on');g.done=true;g.sim=sim;g.result=r;u.games++
 if(win)u.wins++
 if(S.id===0&&!sim)u.streak=r.p===1||r.p===3?(u.streak||0)+1:0
 if(g.begin!==100){
  gain('完局',3)
  if(win)for(let [k,v] of r.bonus)gain(k,v)
 }
 if(win&&g.target>0&&!u.films.includes(g.target)){u.films.push(g.target);g.film=g.target}
 save();if(S.id===0&&SuTable.finish(r))return
 table();FX.won(r)
}
function fake(what){
 close()
 if(!game()||game().done)return
 let p={win:0,lose:1,draw:-1,mate:2}[what]
 finish({p,bonus:p===0?[['基础胡牌',12],['自摸',4],['清一色',10]]:p===2?[['基础胡牌',12],['碰碰胡',8]]:[]},true)
}
function schedule(){
 clearTimeout(timer)
 let g=game()
 if(view!=='table'||!g||g.done||dlg.open||MJ.ready(g.m))return
 timer=setTimeout(()=>{
  if(g!==game()||g.done||view!=='table'||dlg.open)return
  let m=g.m,previous=m.recent;MJ.advance(m)
  if(m.phase==='end')finish(m.result)
  else{save();table();FX.rival(m,previous)}
 },S.fast?38:g.m.phase==='discard'?490:220)
}
function refresh(){
 selected=-1
 let m=game().m
 if(m.phase==='end')return finish(m.result)
 save();table()
}
function useOp(idx){
 let g=game(),m=g.m,o=m.opts[idx];g.feedback=''
 if(!o||!MJ.ready(m)||m.turn!==0||g.done)return
 close()
 let kind=o.kind,before=user().v
 MJ.perform(m,0,o)
 // 补牌与杠在同一轮渲染内结算，跳过动画不再触发摸牌。
 if(m.phase==='supplement')MJ.advance(m)
 if(kind!=='胡'){
  if(user().v<100)gain(kind+' · '+MJ.name(o.t),values[kind])
  g.tone=who().tone+' · '+(kind==='杠'?'明杠':kind)+(before<100?' +'+(user().v-before):'')
  g.speech=({吃:'接得漂亮。咱俩果然合拍。',碰:'碰到一块了。你也在等这张？',杠:'好一手！看看补进来什么牌。',补杠:'凑齐了！这次可别放跑它。',暗杠:'你藏得真好，连我都没猜到。'})[kind]
  g.face=FX.react(kind,user().v,before)
  if(S.id===0&&kind==='杠')g.speech='这张，等很久了吧？'
  if(stage(user().v)>stage(before)||S.id!==0&&g.begin<100)g.speech=chatAt(S.id,user().v).speech
 }
 refresh()
 if(kind!=='胡'&&!g.done)FX.played(o,before)
}
function chooseOp(kind){
 let m=game().m
 let choices=m.opts.map((o,i)=>[o,i]).filter(([o])=>o.kind===kind)
 if(choices.length===1)return useOp(choices[0][1])
 modal('选择'+kind+'牌组合',`<div class="stack">${choices.map(([o,i])=>btn('op:'+i,[...o.need,o.t].sort((a,b)=>a-b).map(t=>tile(t)).join(''),'combo secondary')).join('')}${btn('pass','跳过，放弃'+kind+'牌','plain')}</div>`)
}
function select(n){
 let m=game().m;if(m.turn||m.phase!=='discard')return
 if(n===selected){MJ.discard(m,n);refresh()}else{selected=n;table()}
}
function suggest(){
 let s=game().m.seats[0];selected=s.h.indexOf(MJ.hint(s.h,s.m));table()
}
const touchNames=['击掌','牵手','拂发','靠肩','脸颊','拥抱']
const touchText=[
 ['说好啦，这把一起赢。','听到没，刚好同一拍！','击掌之后，记得看我一眼。','下局也把掌心留给我。','这一次，想慢一点松开。','约定好了，每晚都和你一队。'],
 ['','手心好暖。','说好只牵一下的呀。','别松开，让我再靠近些。','别让他们看见我脸红。','刚才是你牵我，这次换我。'],
 ['','','这缕头发又跑到眼前了。','发梢是不是有点香？','你一靠近，我就忘了该打哪张。','以后也帮我整理头发，好吗？'],
 ['','','','借你的肩膀歇一会儿。','你的肩膀，比沙发舒服。','我想这样靠着你，看天亮。'],
 ['','','','','被你发现了，脸颊是有点烫。','掌心贴近一点，我喜欢这样。'],
 ['','','','','','再抱一会儿，这一局可以晚点开始。']
]
function touch(k){
 let g=game(),v=user().v,s=stage(v),ok=s>=k;g.feedback=''
 g.tone=(ok?who().tone+' · '+['客气','轻快','含笑','耳语','害羞','亲昵'][s]:'嗔怪 · '+LEVELS[k]+' 好感开放')
 g.speech=ok?touchText[k][s]:'讨厌，等你赢了我再说吧。'
 if(ok&&g.lastTouch===k&&g.repeat!==true){g.speech=who().talk[s];g.repeat=true}else g.repeat=false
 g.face=ok?[1,2,2,5,2,5][k]:4
 if(ok&&k===1&&g.lastTouch===1&&S.id===0)Invite.hand()
 g.lastTouch=k;save();close();table()
}
function moments(){
 let v=user().v
 modal('心动进度',`<p>${who().name}　·　好感 ${v} / 100　·　${STAGES[stage(v)]}</p>
 <div class="steps">${LEVELS.map((l,i)=>btn('touch:'+i,`<b>${pad(l)}</b><span>${STAGES[i]}　·　${GIFTS[i]}</span>${icon(v>=l?'heart':'lock',16)}`,v>=l?'unlocked':'')).join('')}</div><p class="muted">点选互动，或轻触立绘上的手、头发、肩膀和脸颊。触碰不会增加好感。</p>${v<100?btn('nextLevel','跳过至 '+LEVELS[stage(v)+1]+' 好感','primary wide'):btn('album','查看约会影集','primary wide')}`)
}
function tile(t,cls='',n=null){
 let label=MJ.name(t),k=t%9+1,s=Math.floor(t/9)
 let dots=[[],[4],[1,7],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8],[0,1,2,4,6,7,8],[0,1,2,3,5,6,7,8],[0,1,2,3,4,5,6,7,8]][k]
 let art=s===0?`<span>${label[0]}<b>萬</b></span>`:`<svg viewBox="0 0 32 46"><text x="2" y="12" font-family="Arial" font-weight="900" font-size="14" fill="${s===2?'#07654e':'#233364'}">${k}</text>${dots.map((p,i)=>{
 let color=(i===0&&k%2||p===4)?'#cf2740':s===2||i%3===2?'#028460':'#193468',x=7+(p%3)*9,y=18+Math.floor(p/3)*10
 return s===1?`<circle cx="${x}" cy="${y}" r="${k===1?9:3.95}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${k===1?5:1.65}" fill="#fff8df"/>`:`<rect x="${x-2.7}" y="${y-4}" width="5.4" height="8" rx="1.4" fill="${color}"/><path d="M${x-2} ${y}h4" stroke="#faf7cc" stroke-width=".85"/>`
 }).join('')}</svg>`
 return n===null?`<i class="tile ${cls}" title="${label}">${art}</i>`:btn('tile:'+n,art,'tile '+cls,label)
}
const river=(a,count=6)=>a.slice(-count).map(t=>tile(t,'tiny')).join('')
const sets=s=>s.m.map(b=>'<div class="meld">'+b.tiles.map(t=>tile(t,'tiny')).join('')+'</div>').join('')
function board(){
 const {m,target}=game(),mine=m.seats[0],able=!m.turn&&m.phase==='discard',react=m.phase==='react',opts=m.opts
 let ops=Array.from(new Set(opts.map(x=>x.kind))).reverse().map(k=>btn('act:'+k,k+(values[k]&&user().v<100?'<small>+'+values[k]+'</small>':''),'op '+(k==='胡'?'hu':''))).join('')
 let hint=react?names()[m.last.from]+(opts.length===4&&fourTrial?' · ':' 打出 ')+MJ.name(m.last.t):able?(selected<0?'轮到你出牌':'打出 '+MJ.name(mine.h[selected])):names()[m.turn]+(m.phase==='discard'?' 正在选牌':' 摸牌中…')
 if(able&&selected>=0){let h=mine.h.slice();h.splice(selected,1);let w=MJ.wait(h,mine.m);if(w.length)hint='听 '+w.map(MJ.name).join('、')}
 let seats=[3,2,1].map(p=>`<div class="seat ${p===2?'partner':''} ${p===m.turn?'turn':''}"><b>${p===2?'搭档':'对手'} · ${names()[p]}</b><div>${river(m.seats[p].r,5)||'<small>暂无弃牌</small>'}</div></div>`).join('')
 return `<div class="felt"><div class="tableinfo"><span>${target>0?'挑战 · '+who().films[target][0]:fourTrial&&S.id===0?btn('redeal','↻ 重发试打牌','redeal'):trying?'苏曼试打局':m.teaching?'初遇局 · 2V2':'双人组队 · 2V2'}</span><span>余牌 <b>${m.wall.length}</b></span>${btn('river','全部牌河 '+icon('next',14),'plain')}</div>
 <div class="seats">${seats}</div>
 <div class="played">${sets(mine)||'<span>我的弃牌</span>'}<div>${river(mine.r,5)}</div></div>
 <div class="move"><strong>${hint}</strong><div>${ops}${react?btn('pass','过','quiet'):able?btn('hint','提示','quiet')+btn('discard','出牌','op send'+(selected===-1?' dim':'')):''}</div></div>
 <div class="hand">${mine.h.map((t,n)=>tile(t,(n===selected?'raised ':'')+(m.drawn!=null&&n===mine.h.length-1?'drawn':''),n)).join('')}</div>
 <div class="quick">${btn('rules','计分规则')}${btn('auto',S.fast?'恢复常速':'加速对局')}${btn('win',icon('skip',14)+'跳过 · 直接赢')}</div></div>`
}
let closer=matchMedia('(max-width:800px)').matches
try{const pref=localStorage.getItem('mahjong-camera');if(pref!==null)closer=pref==='near'}catch{}
function table(){
 const c=who(),u=user(),g=game(),s=stage(u.v),v=u.v
 root.className='table'
 let next=s<5?LEVELS[s+1]+' 点解锁 '+GIFTS[s+1]+' · 差 '+(LEVELS[s+1]-v)+' 点':g.target>0?'本局胜利解锁《'+c.films[g.target][0]+'》':'倾心已达成 · 约会影集 '+u.films.length+' / 4'
 if(g.done){SuTable.dispose();result();return}
 root.innerHTML=`<header>${back()}<div class="love"><div>${icon('heart',19)}<b>${c.name}</b> <span>好感度 <strong>${v}</strong> / 100</span><i>${STAGES[s]}</i></div>${bar(v)}${btn('moments',next+icon('next',14),'ahead')}</div>${skip('跳过')}</header>
 <div class="stage${closer?' nearer':''}${S.id===0?' live-seat':''}"><div class="figure">${S.id===0?'':`<img alt="${c.name} · ${v<40?'日常外套':v<80?'外套滑肩':c.dress}" src="${bodyArt(c.id,v)}">`}
 ${[2,4,3,5,v<20?0:1].map((k,j)=>btn('touch:'+k,'','zone z'+j,touchNames[k])).join('')}</div>
 ${S.id===0?SuTable.render(g):'<button class="bubble" data-go="chat"><b>'+g.tone+' '+icon('chat',13)+'</b><p>'+g.speech+'</p>'+(g.feedback?'<small>'+g.feedback+'</small>':'')+'</button>'}
 <div class="interact">${btn('photo',icon('expand',16)+'大图','glass bigview',(c.id===0?'动态互动 · ':'')+'全屏查看'+c.name)}${btn('waist',icon('lens',17)+(closer?'全身':'半身'),'glass')}${btn('moments',icon('heart',17)+'互动','glass')}${btn('album',icon('film',17)+'影集','glass')}${FX.side(S.id===0)}</div>
 </div>${board()}`
 if(S.id===0)SuTable.mount()
 FX.preferences();schedule();Invite.arm()
}
function result(){
 let g=game(),u=user(),r=g.result,w=r.p===0||r.p===2,f=g.film
 let title=r.p===-1?'本局流局':w?'组队胜利':'惜败一局'
 let line=(g.sim?'演示结算 · ':'')+(r.p===-1?'牌墙已空':names()[r.p]+(r.from===r.p||r.bonus.some(b=>b[0]==='自摸')?'自摸':'胡牌'))+(r.p===2?'':'　·　搭档 '+who().name)
 let unlocked=f>=0?btn('film:'+f,`<img alt="" src="${pic(S.id,f)}"><span>新影片已收藏<b>${who().films[f][0]}</b></span>${icon('play',25)}`,'prize'):''
 root.innerHTML=`<div class="end"><section class="panel"><div class="modalhead">${back()}<b>${g.target>0?'约会挑战':'牌局结算'}</b>${btn('home','跳过 '+icon('skip',14),'plain')}</div>
 ${r.p>=0?'<div class="victory-box">'+(S.id===0?SuTable.iconFor(g.finalDrape??SuTable.look()):avatar(S.id)):S.id===0?FX.portrait(5,'draw-face'):''}
  <div class="outcome ${w?'won':''}"><h2>${title}</h2><span>${line}</span></div>${r.p>=0?'</div>':''}
 ${r.h?`<div class="reveal">${[...r.h,...g.m.seats[r.p].m.flatMap(b=>b.tiles)].map(t=>tile(t,'tiny')).join('')}</div>`:''}
 <div class="points">${icon('heart')} 好感度　${g.begin} → ${u.v}<b>${g.begin===100?'已满':'+'+(u.v-g.begin)}</b></div>
 ${g.scores.length?'<div class="scorelist">'+g.scores.map(([k,x])=>'<span>'+k+' +'+x+'</span>').join('')+'</div>':''}
 ${g.scores.reduce((v,a)=>v+a[1],g.begin)>100?'<small>好感上限 100，超出部分不结转</small>':''}
 <p class="quote">“${w||f===0?who().talk[stage(u.v)]:'这局没关系。下局，还坐我对面吧。'}”</p>
 ${unlocked}
 ${g.newId>=0?btn('meet:'+g.newId,avatar(g.newId)+'新搭档 · '+CAST[g.newId].name+' 已解锁'+icon('next'),'met'):''}
 <div class="row">${btn(u.v===100&&u.films.length<4&&!(g.target>0&&!w)?'home':'album',u.v===100&&u.films.length<4&&!(g.target>0&&!w)?'返回大厅':'约会影集','secondary')}${btn(g.target>0&&!w?'challenge:'+g.target:u.v===100&&u.films.length<4?'album':'normal',g.target>0&&!w?'重新挑战':u.v===100&&u.films.length<4?'选择下一段':'再来一局','primary')}</div>
 ${fourTrial&&S.id===0?btn('redeal','↻ 重发吃碰杠胡试打牌','secondary wide'):''}
 ${u.v<100?btn('max','跳过积累 · 好感直达 100','plain wide'):u.films.length<4?btn('normal','再来一局 · 自由对局','plain wide'):''}</section></div>`
}
function skips(){
 let active=view==='table'&&game()&&!game().done,idx=S.users.findIndex(x=>!x.open)
 modal('演示跳过',`<p>${who().name} · ${user().open?'好感 '+user().v+' / 100':'待解锁'}${preview?' · 独立体验存档':''}</p>
 <div class="stack">
  ${btn('invite:menu',icon('heart')+'苏曼 · 主动邀约与互动番外','secondary')}
  ${btn('fx:visit',icon('sparkle')+'苏曼 · 表情与牌桌演出','secondary')}
  ${!fourTrial?btn('tryFour','苏曼 · 吃碰杠胡四选试打','secondary'):btn('redeal','重发吃碰杠胡试打牌','secondary')}
  ${trying?btn('fx:try','重试明杠 · 回到 35 好感','secondary')+btn('endTrial','退出试打 · 返回原存档','secondary'):''}
  ${FX.settings()}
  ${active&&user().v<100?btn('plus','好感 +1 · 预览逐点对白','secondary'):''}
 ${active?btn('win','直接赢下本局','primary')+'<div class="row">'+btn('mate','搭档胡牌','secondary')+btn('lose','模拟失败','secondary')+btn('draw','模拟流局','secondary')+'</div>':''}
 ${!user().open?btn('free','直接解锁'+who().name,'primary'):user().v<100?btn('nextLevel','跳至下一阶段 · '+LEVELS[stage(user().v)],'secondary')+btn('max','好感直达 100 · 赠送首段影片','secondary'):btn('album','前往约会影集','secondary')}
 ${idx>=0?btn('unlock:'+idx,'解锁下一位 · '+CAST[idx].name,'secondary'):''}
 ${user().open?btn('lesson','重发可吃、碰、杠的开场牌','secondary'):''}
 ${active?btn('random','跳过开场 · 随机发牌','secondary'):''}
 </div><p class="muted">${trying?'试打进度仅本次有效。':'跳过会保存进度。'}重新发牌会结束当前牌局，保留已获得的好感。</p>`)
}
function jump(max,one=false){
 if(!user().open||user().v===100)return
 let v=user().v,d=one?1:(max?100:LEVELS[stage(v)+1])-v
 let g=game(),same=g&&g.id===S.id
 let message=earn(d,same?g:null)
 if(same){
  g.scores.push(['演示跳过',d]);g.feedback=message;g.face=FX.react('',user().v,v);Object.assign(g,chatAt(S.id,user().v))
 }
 save();close();render()
 if(user().v===100){
  modal('好感已满',`<img class="banner" src="${pic(S.id)}" alt=""><p>${message}。</p><div class="stack">${btn('film:0',icon('play')+'播放《'+who().films[0][0]+'》','primary')}${btn('album','选择下一段约会','secondary')}${btn('dismiss',view==='table'?'跳过，返回牌桌':'跳过，稍后再看','plain')}</div>`)
 }else if(message&&view!=='table')toast(message)
}
function rules(){
 modal('玩法与计分',`<h3>你和搭档一队，先胡就赢</h3>
 <p>按你、陆骁、搭档、周屿的顺序轮转。万、筒、条各 36 张。点击手牌选中，再点一次或点「出牌」。听牌时会提示可胡的牌。表面显示各家最近的弃牌，点「全部牌河」可查看明牌。</p>
 <h3>吃碰杠即时增加好感</h3><div class="scorelist"><span>吃 +2</span><span>碰 +3</span><span>明杠 +5</span><span>暗杠 +6</span><span>补杠 +2</span></div>
 <p>只能吃上家，碰、杠可以接任意一家。胡优先于碰杠，碰杠优先于吃，同级按出牌顺序就近。吃碰后出一张，杠后补一张。</p>
 <h3>我方胡牌，奖励叠加</h3>
 <p>四组顺子或刻子加一对将，杠算一组。也可以胡七对。所有人完局 +3，只有我方获胜才加下列奖励。</p>
 <div class="scorelist">${['基础胡牌 +12','自摸 +4','断幺九 +4','碰碰胡 +8','杠上开花 +6','清一色 +10','七对 +12'].map(t=>'<span>'+t+'</span>').join('')}</div>
 <h3>解锁搭档</h3><p>在大厅选择锁定的搭档，花 ¥12 直接购买，或点击「充值」后用 120 心动币解锁。支付仅供演示。也可以通过满好感免费解锁。</p><h3>好感达到 100</h3><p>赠送首段约会影片，按序解锁一位搭档。之后先选择锁定的封面，再组队赢一局。重复观看无需重打。</p>${btn('dismiss','知道了','primary wide')}`)
}
function setting(){
 modal('游戏设置',`<p>${trying?'试打进度仅本次有效':preview?'进度保存在此浏览器的独立满好感体验存档中':'进度保存在此浏览器中'}。支付仅作界面演示。</p><div class="stack">${FX.settings()}${btn('wallet',coin+'充值 · 余额 '+S.wallet.balance+' 心动币','secondary')}${btn('invite:settings','苏曼主动邀约　'+(S.quietInvite?'关闭':'开启'),'secondary')}${btn('auto','AI 出牌速度　'+(S.fast?'快速':'正常'),'secondary')}${trying?btn('endTrial','退出试打 · 返回原存档','secondary'):btn('reset','重置当前演示进度','secondary')}${btn('dismiss','返回','primary')}</div>`)
}
function rivers(){
 let m=game().m
 modal('全部牌河',m.seats.map((s,p)=>`<h3>${names()[p]} · ${p%2===0?'我方':'对手'}　${s.h.length} 张手牌</h3><div class="alltiles">${river(s.r,108)||'暂无弃牌'}</div><div class="alltiles">${sets(s)}</div>`).join('')+btn('dismiss','返回牌桌','primary wide'))
}
function act(a){
 let [cmd,val]=a.split(':'),n=Number(val)
 if(cmd==='after')return Night.act(val)
 if(cmd==='invite')return Invite.act(val)
 Invite.clear();queueMicrotask(Invite.arm)
 if($('.curtain')){
  if(cmd==='tally'||a==='fx:cancel')SuTable.tally()
  return
 }
 if(!['tile','hint','discard','pass'].includes(cmd))SuTable.cancel()
 FX.stop()
 switch(cmd){
 case 'wardrobe':SuTable.wardrobe();break
 case 'dress':SuTable.change(n);break
 case 'tryFour':SuTable.tryFour();break
 case 'redeal':SuTable.redeal();break
 case 'fx':FX.act(val);break
 case 'photo':if(view==='table'&&S.id===0)Portrait.open(0,SuTable.look());else Portrait.open();break
 case 'waist':closer=!closer;try{localStorage.setItem('mahjong-camera',closer?'near':'far')}catch{}table();break
 case 'endTrial':{const u=new URL(location.href);u.searchParams.delete('demo');u.searchParams.delete('look');u.searchParams.delete('invite');u.hash='home';location.href=u.href;break}
 case 'toggle':{let t=$('video');if(t.paused)t.play().catch(()=>{});else t.pause();break}
 case 'home':case 'album':go(cmd);break
 case 'pick':pick(n);break
 case 'dismiss':close();break
 case 'say':talkIndex++;pickLine();break
 case 'start':if(user().v===100&&user().films.length<4)go('album');else start(-1,S.lesson);break
 case 'normal':start(-1,S.lesson);break
 case 'resume':S.id=game().id;go('table');break
 case 'replace':start(n,false,true);break
 case 'lesson':start(game()?.id===S.id&&!game().done?game().target:-1,true,true);break
 case 'random':start(game().target,false,true);break
 case 'film':episode(n);break
 case 'challenge':start(n,false);break
 case 'instant':if(game()&&!game().done&&(game().id!==S.id||game().target!==n)){return modal('换桌挑战',`<p>将结束原局，保留获得的好感，并直接赢下本次挑战。</p>${btn('confirmWin:'+n,'确认跳过并获胜','primary wide')}`)}start(n,false,true);fake('win');break
 case 'confirmWin':start(n,false,true);fake('win');break
 case 'moments':moments();break
 case 'chat':{
  let g=game(),c=chatAt(S.id,user().v);g.feedback=''
  if(g.speech===c.speech){g.speech=who().talk[stage(user().v)];if(c.speech===g.speech)g.speech=who().line;g.tone=who().tone}
  else Object.assign(g,c)
  g.face=[0,2,1,5,2,1][stage(user().v)];save();table();break
 }
 case 'touch':touch(n);break
 case 'river':rivers();break
 case 'buy':buy();break
 case 'wallet':wallet();break
 case 'refill':wallet(true);break
 case 'pack':if(PACKS.includes(n)){wallet(true,n);dlg.querySelector('[data-go="pack:'+n+'"]').focus({preventScroll:true})}break
 case 'records':ledger();break
 case 'backFunds':wallet(true,shop.pack);break
 case 'pay':checkout('cash');break
 case 'spend':checkout('spend');break
 case 'deposit':checkout('deposit');break
 case 'fastFunds':checkout('deposit',true);break
 case 'settle':settle();break
 case 'settleSkip':if(shop.order){shop.order.skip=true;settle()}break
 case 'cancelOrder':{let order=shop.order;shop.order=null;if(order?.kind==='deposit')wallet(true,shop.pack);else buy();break}
 case 'free':case 'unlock':{
  let id=cmd==='unlock'?n:S.id
  S.users[id].open=true;save();close();render();toast('已解锁'+CAST[id].name);break
 }
 case 'meet':S.id=n;yScroll=0;save();go('home');$('.person.active').scrollIntoView({block:'nearest'});break
 case 'settings':setting();break
 case 'auto':S.fast=!S.fast;save();if(view==='table')table();else setting();break
 case 'reset':modal('重新开始',`<p>将清除当前演示存档内的好感、角色、影片、番外记忆、牌局、心动币余额和收支明细。此操作不可撤销。</p>${btn('confirm','确认重置','primary wide')}`);break
 case 'confirm':S=blank();yScroll=0;talkIndex=0;save();go('home',true);break
 case 'rules':rules();break
 case 'skip':skips();break
 case 'win':case 'lose':case 'draw':case 'mate':fake(cmd);break
 case 'plus':jump(false,true);break
 case 'max':case 'nextLevel':jump(cmd==='max');break
 case 'act':chooseOp(val);break
 case 'op':useOp(n);break
 case 'hint':suggest();break
 case 'pass':close();MJ.pass(game().m);refresh();if(!game().done)FX.rival(game().m);break
 case 'tile':select(n);break
 case 'discard':if(selected>=0)select(selected);else toast('先选一张手牌，或点提示');break
 }
}
function pickLine(){$('.line span').textContent=talkIndex%2?chatAt(S.id,user().v).speech:who().line}
document.addEventListener('click',e=>{let b=e.target.closest('[data-go]');if(b)act(b.dataset.go);else if(e.target===dlg)close()})
dlg.addEventListener('cancel',e=>{e.preventDefault();close()})
save();render()
