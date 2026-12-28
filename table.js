// 三门 108 张。座位按出牌顺序排列，0 和 2 为一队。
const MJ = (() => {
 const range=n=>Array.from({length:n},(_,i)=>i)
 const sort=a=>a.sort((x,y)=>x-y)
 const name=t=>'一二三四五六七八九'[t%9]+'万筒条'[Math.floor(t/9)]
 function counts(a){let c=Array(27).fill(0);for(let t of a)c[t]++;return c}
 function remove(a,t){let i=a.indexOf(t);if(i<0)throw Error('牌不存在 '+name(t));a.splice(i,1)}
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function create(teaching=false,four=false){
  let wall=shuffle(range(108).map(i=>i%27)),seats=range(4).map(()=>({h:[],m:[],r:[]}))
  if(teaching){
   // 四选试打：吃一二三、碰三万、杠三万或用三万胡，仍由下方同一套规则判定。
   let example=four?[0,1,2,2,2,5,6,7,9,10,11,19,19]:[0,1,2,2,2,3,4,5,14,15,16,26,7]
   for(let t of example)remove(wall,t)
   seats[0].h=sort(example);remove(wall,2);seats[3].r.push(2)
  }
  for(const s of seats)if(!s.h.length)s.h=sort(wall.splice(0,13))
  let g={wall,seats,turn:0,last:null,phase:'draw',opts:[],queued:null,history:[],teaching}
  if(teaching)reaction(g,3,2)
  if(teaching&&four&&g.opts.length!==4)return create(teaching,four)
  return g
 }
 function sets(c,triples){
  let i=c.findIndex(v=>v);if(i===-1)return true
  if(c[i]>=3){c[i]-=3;let ok=sets(c,triples);c[i]+=3;if(ok)return true}
  if(!triples && i%9<7 && c[i+1] && c[i+2]){
   c[i]--;c[i+1]--;c[i+2]--
   let ok=sets(c,false);c[i]++;c[i+1]++;c[i+2]++;return ok
  }
  return false
 }
 function judge(h,m=[],self=false,kong=false){
  if(h.length!==14-3*m.length)return null
  let c=counts(h),seven=!m.length&&c.every(x=>x%2===0),normal=false,triples=false
  if(!seven)for(let i=0;i<27;i++)if(c[i]>=2){
   c[i]-=2
   if(sets(c,false)){normal=true;if(m.every(b=>b.kind!=='吃')&&sets(c,true))triples=true}
   c[i]+=2
  }
  if(!seven&&!normal)return null
  let all=h.concat(m.flatMap(b=>b.tiles)),result=[['基础胡牌',12]]
  if(self)result.push(['自摸',4])
  if(kong)result.push(['杠上开花',6])
  if(seven)result.push(['七对',12])
  if(triples)result.push(['碰碰胡',8])
  if(all.every(t=>Math.floor(t/9)===Math.floor(all[0]/9)))result.push(['清一色',10])
  if(all.every(t=>t%9!==0&&t%9!==8))result.push(['断幺九',4])
  return result
 }
 function wait(h,m){
  let c=counts(h.concat(m.flatMap(x=>x.tiles)))
  return range(27).filter(t=>c[t]<4&&judge(h.concat(t),m))
 }
 function options(g,p,from,t){
  let s=g.seats[p],c=counts(s.h),a=[]
  if(judge(s.h.concat(t),s.m))a.push({kind:'胡',t,need:[],rank:3})
  if(c[t]>=3&&g.wall.length)a.push({kind:'杠',t,need:[t,t,t],rank:2})
  if(c[t]>=2)a.push({kind:'碰',t,need:[t,t],rank:2})
  if((from+1)%4===p)for(let j=t-2;j<=t;j++){
   if(j<0||j%9>=7||Math.floor(j/9)!==Math.floor(t/9))continue
   let need=[j,j+1,j+2].filter(i=>i!==t)
   if(need.every(i=>c[i]))a.push({kind:'吃',t,need,rank:1})
  }
  return a
 }
 function hint(h,m){
  let c=counts(h),low=Infinity,pick
  for(let i of new Set(h)){
   let rest=h.slice();remove(rest,i)
   let near=n=>Math.floor((i+n)/9)===Math.floor(i/9)?c[i+n]||0:0
   let score=(c[i]-1)*4+(near(-1)+near(1))*2+near(-2)+near(2)+(i%9===0||i%9===8?-1:0)
   if(near(-1)&&near(1)||near(1)&&near(2)||near(-1)&&near(-2))score+=5
   if(c[i]>=3)score+=5
   if(score<low){low=score;pick=i}
  }
  let best=0
  for(const i of new Set(h)){
   let rest=h.slice();remove(rest,i)
   let w=wait(rest,m).length
   if(w>best){pick=i;best=w}
  }
  return pick
 }
 function win(g,p,from,t,kong=false){
  let s=g.seats[p],self=p===from,h=self?s.h.slice():sort(s.h.concat(t))
  let bonus=judge(h,s.m,self,kong)
  if(!bonus)throw Error('无效胡牌')
  g.phase='end';g.result={p,from,t,bonus,h};g.opts=[];g.queued=null
 }
 function reaction(g,from,t){
  g.phase='react';g.last={from,t};g.recent=undefined;g.history.push([from,t]);g.queued=null;g.opts=[]
  let priority=0
  for(let step=1;step<=3;step++){
   let p=(from+step)%4,ops=options(g,p,from,t)
   if(p===0){g.opts=ops.map(o=>({...o,priority:o.rank*5-step}));continue}
   if(!ops.length)continue
   let best=ops[0],order=best.rank*5-step
   if(order<=priority)continue
   let chance=best.kind==='杠'||best.kind==='胡'?1:best.kind==='碰'?[0,.84,.65,.47][p]:[0,.46,.36,.24][p]
   if(Math.random()<chance){g.queued={p,op:best};priority=order}
  }
  g.opts=g.opts.filter(o=>o.priority>priority)
  if(g.opts.length){g.turn=0;g.phase='react'}else pass(g)
 }
 function pass(g){
  g.opts=[]
  if(g.queued){let {p,op}=g.queued;g.queued=null;perform(g,p,op)}
  else{g.turn=(g.last.from+1)%4;g.phase='draw'}
 }
 function perform(g,p,o){
  let s=g.seats[p],{kind,t,need}=o
  g.opts=[];g.queued=null;g.turn=p
  if(kind==='胡'){win(g,p,g.phase==='react'?g.last.from:p,t,g.afterKong&&g.phase!=='react');return}
  if(g.phase==='react')g.seats[g.last.from].r.pop()
  for(let tile of need)remove(s.h,tile)
  if(kind==='补杠'){
   let b=s.m.find(b=>b.kind==='碰'&&b.tiles[0]===t);b.tiles.push(t);b.kind=kind
  }else s.m.push({kind,tiles:sort(g.phase==='react'?need.concat(t):need.slice())})
  g.recent={p,kind,t};g.last=null;g.drawn=null;g.afterKong=false
  g.phase=kind.includes('杠')?'supplement':'discard'
 }
 function discard(g,i){
  let p=g.turn,s=g.seats[p],t=s.h[i]
  if(g.phase!=='discard'||t===undefined)throw Error('未到出牌')
  s.h.splice(i,1);sort(s.h);s.r.push(t);g.afterKong=false;g.drawn=null;reaction(g,p,t)
 }
 function advance(g){
  let p=g.turn,s=g.seats[p]
  if(g.phase==='draw'||g.phase==='supplement'){
   if(!g.wall.length){g.phase='end';g.result={p:-1,bonus:[]};return}
   let t=g.wall.pop();g.drawn=t;s.h.push(t);g.opts=[]
   g.afterKong=g.phase==='supplement';g.phase='discard'
   if(judge(s.h,s.m,true,g.afterKong))g.opts.push({kind:'胡',t})
   if(g.wall.length){
    let c=counts(s.h)
    for(let x=0;x<27;x++)if(c[x]===4)g.opts.push({kind:'暗杠',t:x,need:[x,x,x,x]})
    for(let b of s.m)if(b.kind==='碰'&&c[b.tiles[0]])g.opts.push({kind:'补杠',t:b.tiles[0],need:[b.tiles[0]]})
   }
   if(p&&g.opts.length)perform(g,p,g.opts[0])
  }else if(g.phase==='discard'&&p!==0)discard(g,s.h.indexOf(hint(s.h,s.m)))
 }
 const ready=g=>g.phase==='end'||(!g.turn&&['discard','react'].includes(g.phase))
 return {create,advance,perform,pass,discard,ready,judge,hint,wait,name,counts}
})()
if(typeof module!=='undefined')module.exports=MJ
