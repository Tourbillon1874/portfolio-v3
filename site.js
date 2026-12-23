'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const movie=$('#movie'),host=$('#host'),dialog=$('dialog'),wavebox=$('#wave div')
const ext='mp4'
const media=id=>'https://github.com/Tourbillon1874/portfolio-v3/releases/download/media-v1/'+id+'.mp4',clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':')
let en=new URLSearchParams(location.search).get('lang')==='en',voice=false,cc=true,macro=false,topic=2,mode='clip',active=null,home=null,activeLine=-1
const tr=(a,b)=>en?b:a
const put=(q,t)=>{if($(q).textContent!==t)$(q).textContent=t}
const select=(q,i)=>all(q).forEach((el,k)=>{el.classList.toggle('on',i===k);el.setAttribute('aria-pressed',i===k)})
const mark=()=>{
 $('#progress').style.width=100*scrollY/(document.body.scrollHeight-innerHeight)+'%'
 const line=innerHeight*.42
 const current=all('section').findIndex(s=>s.getBoundingClientRect().top<=line&&s.getBoundingClientRect().bottom>line)
 all('nav a').forEach((a,i)=>a.classList.toggle('on',i===current))
 if(!reduced)$('.heroArt').style.transform='translateY('+Math.min(80,scrollY*.11)+'px)'
}
addEventListener('scroll',mark,{passive:true})
addEventListener('resize',mark)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
if(!reduced){
 const c=$('#dust'),ctx=c.getContext('2d')
 c.width=900;c.height=900
 const drops=Array.from({length:104},()=>[Math.random()*900,Math.random()*900,Math.random()*2,Math.random()*10])
 function air(t){
  if(scrollY<innerHeight){
   ctx.clearRect(0,0,900,900)
   for(let [x,y,r,p] of drops){
    ctx.fillStyle='rgba(255,207,124,'+(.24+.22*Math.cos(t*.001+p))+')'
    ctx.beginPath();ctx.arc(x+18*Math.cos(p+t*.0005),(y+900-t*.01*(r+.5)%900)%900,r,0,Math.PI*2);ctx.fill()
   }
  }
  requestAnimationFrame(air)
 }
 air(0)
}
const films=[
 ['葡萄成熟时','When the Grapes Ripen','一盏灯，照亮雨夜归途。点歌词可跳播。','A single lamp leads the way home through the rain. Select a line to jump to it.'],
 ['一人，三种语言','One voice, three languages','同一场对话，从委屈转到狂喜，再切换英语和西班牙语。听音色，也看表情与口型。','A conversation shifts from heartbreak to delight, then into English and Spanish. Watch the expressions and lip sync as the voice carries through.']
]
const scenes=[[0,'中文 · 委屈','Mandarin · Disbelief'],[8.24,'中文 · 狂喜','Mandarin · Delight'],[14.39,'中文 · 冷面','Mandarin · Deadpan'],[29.75,'英语 · 试戏','English · Audition'],[41.3,'西班牙语 · 反转','Spanish · Reversal']]
function play(v){
 if(v===movie)host.pause()
 if(v===host)movie.pause()
 return v.play().catch(e=>{if(e.name!=='AbortError')throw e})
}
function setMovie(next){
 voice=next;movie.parentElement.classList.toggle('dialogue',voice);movie.pause();movie.poster='media/'+(voice?'voice':'rain')+'.webp'
 movie.src=media(voice?'voice':'rain');movie.muted=false;cc=true;drawMovie()
}
function drawMovie(){
 select('.score .tabs button',+voice)
 const meta=films[+voice]
 put('#filmTitle',meta[+en]);put('#filmDesc',meta[2+Number(en)])
 const data=voice?scenes:lyrics
 $('#lines').replaceChildren(...data.map(([t,...row])=>{
  const b=document.createElement('button')
  b.innerHTML='<code>'+clock(t)+'</code>'+row[+en+Number(!voice)]
  b.onclick=()=>{movie.currentTime=t+.004;play(movie)}
  return b
 }))
 activeLine=-1;$('#lines').scrollTop=0
 wavebox.innerHTML=voice?'':wave.map(h=>'<i style="height:'+Math.max(4,Math.min(100,h*1.35))+'%"></i>').join('')
 $('#wave').classList.toggle('plain',voice)
 $('#cc').hidden=voice
 movieUI()
}
function movieUI(){
 const t=movie.currentTime,d=t/(movie.duration||1)
 const i=voice?scenes.findLastIndex(r=>r[0]<=t):lyrics.findIndex(r=>r[0]<=t&&t<r[1])
 if(activeLine!==i){
  activeLine=i;select('#lines button',i)
  const b=$('#lines').children[i]
  if(b)$('#lines').scrollTop=b.offsetTop-$('#lines').offsetTop-54
 }
 const line=voice?(en?dialogue.find(r=>t>=r[0]&&t<r[1])?.[2]:''):cc&&i>=0?lyrics[i][2]+(en?'\n'+lyrics[i][3]:''):''
 put('#lyric',line||'')
 $('#scrub').value=d*10000
 put('#time',clock(t)+' / '+(voice?'00:49':'01:20'))
 for(let k=0;k<wavebox.children.length;k++)wavebox.children[k].classList.toggle('on',k<d*wave.length)
 put('#toggle',movie.paused?tr('▶ 播放','▶ Play'):tr('Ⅱ 暂停','Ⅱ Pause'))
 put('#sound',movie.muted?tr('开声','Unmute'):tr('静音','Mute'))
 put('#cc',cc?tr('关字幕','CC off'):tr('开字幕','CC on'))
}
$('#watch').onclick=()=>{if(voice)setMovie(false);movie.muted=false;movie.currentTime=0;play(movie);$('#film').scrollIntoView();if(innerWidth<=800)movie.scrollIntoView({block:'center'})}
$('#mvTab').onclick=()=>setMovie(false);$('#voiceTab').onclick=()=>setMovie(true)
$('#scrub').oninput=e=>{if(movie.duration)movie.currentTime=movie.duration*e.target.value/10000}
$('#cc').onclick=()=>{cc=!cc;movieUI()}
$('#sound').onclick=()=>{movie.muted=!movie.muted;movieUI()}
$('#toggle').onclick=$('#startMovie').onclick=()=>movie.paused?play(movie):movie.pause()
function expand(v){
 const resume=!v.paused;active=v;home=v.parentNode.parentNode
 $('#stage').append(v.parentNode);dialog.showModal();modalUI();if(resume)play(v)
}
function modalUI(){
 if(!active)return
 put('#elapsed',active===host?Math.floor(active.currentTime)+'s':clock(active.currentTime));put('#pause',active.paused?tr('▶ 播放','▶ Play'):tr('Ⅱ 暂停','Ⅱ Pause'))
 $('#seek').value=active.currentTime/(active.duration||1)*10000
}
$('#expand').onclick=()=>expand(movie)

$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{active.pause();home.prepend(active.parentNode);active=home=null}
$('#pause').onclick=()=>active.paused?(active===host?playHost():play(movie)):active.pause()
$('#seek').oninput=e=>{if(active===host)mode='full';if(active.duration)active.currentTime=active.duration*e.target.value/10000}
const lessons=[
 [70.67,81.54,'种子','Seeds','哪一次运镜，值得再试？','Which move deserves another take?','在 H3 里我会记录运镜平稳、重力和惯性可信的种子，换场景时优先复测。切换初始扰动，观察示意轨迹和落点。','I save H3 seeds that give me steady camera moves and convincing motion. Change the initial conditions here to compare simulated trajectories.'],
 [105.63,133.71,'选模','Models','单镜细节，还是整批稳定？','One great shot or a reliable batch?','我会把候选模型放进同一批镜头里。特写看材质，跨镜头看一致性，最后再决定哪个版本进主流程。','I run candidates on the same set of shots. I check texture in close-ups and consistency across scenes before choosing a production model.'],
 [173.96,188.13,'采样','Sampling','五步定镜，三步刻画','Five steps for motion, three for detail','低分辨率确定构图和运镜，高分辨率补回发丝、皮肤和材质。点选步数看降噪过程。','I block the camera move and composition at low resolution, then switch to high resolution for hair, skin and texture. Pick a step in the denoising study.'],
 [258.79,269.50,'音画同步','Sync','让画面贴合每一句话','Fit the picture to the voice','按完整语句切分配音。生成前补静音，对齐 H3 的帧数网格，生成后裁掉补帧，保留原来的停顿。','I split speech at sentence boundaries, pad with silence to match the H3 frame grid, then trim the extra frames to preserve the original pauses.'],
 [277.08,302.88,'云端队列','Queue','把夜班交给队列','Let the queue run overnight','脚本预审后分派镜头，云端巡检异常、续跑、质检收片。按我使用 RTX 5090 的经验，每卡每小时约生成两分钟视频。','Agents check scripts, dispatch shots, resume interrupted tasks and verify the renders. In my RTX 5090 runs, a card produced roughly two minutes of video per hour.'],
 [344.88,378.67,'曲线','Curves','曲线和像素','Curves and pixels']
]
let step=6,seed=0,model=0,frames=125,cards=6,linked=false
const visual=$('#visual'),tools=$('#tools')
const range=(a,b,v,t)=>'<small>'+t+'</small><input type="range" aria-label="'+t+'" min="'+a+'" max="'+b+'" value="'+v+'"><output></output>'
function buttons(labels,n,fn){
 tools.replaceChildren(...labels.map((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{linked=false;fn(i)};return b}))
 select('#tools button',n)
}
function lesson(){
 delete visual.dataset.phase
 const data=lessons[topic]
 select('#topics button',topic)
 put('#topicNo','H3　 /　0'+(topic+1));put('#point',data[4+Number(en)]);put('#reason',data[6+Number(en)])
 if(topic===0){
  buttons(['A','B','C'].map(i=>tr('轨迹 ','Path ')+i),seed,i=>{seed=i;lesson()})
  const points=[.7,1,1.3].map((v,j)=>Array.from({length:101},(_,k)=>{
   const f=k/100
   return [35+f*510,207-Math.abs(Math.sin(f*Math.PI*(1.5+v)))*v*(175-125*f)+Math.sin(k*.68)*[6,0,2][j]]
  }).map(r=>r.join(',')).join(' L'))
  visual.innerHTML='<svg viewBox="0 0 580 250"><g stroke="#64776b" opacity=".4">'+Array.from({length:12},(_,i)=>'<path d="M'+(35+46*i)+' 25v190"/>').join('')+'<path d="M25 207H560"/></g>'+points.map((p,j)=>'<path id="path'+j+'" d="M'+p+'" stroke="'+(j===seed?'#f4c179':'#486355')+'" fill="none" stroke-width="'+(j===seed?3:1)+'"/>').join('')+'<circle r="8" fill="#fff4d5"><animateMotion repeatCount="indefinite" dur="4s" calcMode="linear"><mpath href="#path'+seed+'"/></animateMotion></circle></svg>'
 }else if(topic===1){
  const options=[
   ['官方底模','Base model','批量主力','Batch work','在我的批量测试里，官方版本跨场景最稳，作为对照基准。','The original was the most consistent across my batches. It remains my baseline.','studio'],
   ['微调底模','Fine-tune','专项测试','Detail tests','部分微调版能提升单镜细节，放进长队列后，我会复查人物、运镜和材质漂移。','Some fine-tunes win on detail. I then check for drift in faces, movement and surfaces across a longer run.','portrait'],
   ['VBVR','VBVR','提示词遵循','Prompt fidelity','我保留了原有加速方案，加入 VBVR，让动作和镜头指令更容易落实。','I kept my original acceleration setup and added VBVR to improve adherence to action and camera cues.','heron']
  ]
  const row=options[model]
  buttons(options.map(x=>x[+en]),model,i=>{model=i;lesson()})
  visual.innerHTML='<div class="models"><img src="media/'+row[6]+'.webp" alt=""><div><small>'+tr('选型笔记','MODEL NOTES')+'</small><h3>'+row[2+Number(en)]+'</h3><p>'+row[4+Number(en)]+'</p></div></div>'
 }else if(topic===2){
  buttons([1,2,3,4,5,6,7,8],step-1,i=>sample(i+1))
  visual.innerHTML='<div id="sampling"><canvas id="sample" width="450" height="800"></canvas><div><small>PASS　01　/　02</small><div class="big">5 + 3</div><div class="stack">'+('<i></i>'.repeat(8))+'</div><small id="pass"></small></div></div>'
  sample(step)
 }else if(topic===3){
  tools.innerHTML=range(22,345,frames,tr('音频帧数','Audio frames'))
  function grid(){
   const k=Math.ceil((frames-5)/17),total=5+17*k,pad=total-frames
   put('#tools output',frames+' f')
   visual.innerHTML='<div class="graph"><small>24 FPS　 /　 5 + 17k</small><div class="big">5 + 17 × '+k+' = '+total+'</div><div class="gridLine"><i style="flex:'+frames+'"></i><b style="flex:'+pad+'"></b></div><p>'+tr('原声 '+(frames/24).toFixed(2)+' 秒　 /　补 '+pad+' 帧静音　 /　裁去 '+(pad/24).toFixed(3)+' 秒','Voice '+(frames/24).toFixed(2)+' s　 /　Pad '+pad+' frames　 /　Trim '+(pad/24).toFixed(3)+' s')+'</p></div>'
  }
  $('#tools input').oninput=e=>{linked=false;delete visual.dataset.phase;frames=+e.target.value;grid()};grid()
 }else{
  tools.innerHTML=range(1,12,cards,tr('显卡数量','GPU count'))
  function queue(){
   put('#tools output',cards+' GPU')
   visual.innerHTML='<div class="graph"><small>RTX 5090　 ×　'+cards+'</small><div class="big">≈ '+(cards*48)+' <small>MIN / 24 H</small></div><div class="stack">'+Array.from({length:12},(_,i)=>'<i class="'+(i<cards?'live':'')+'" style="animation-delay:-'+i*.23+'s"></i>').join('')+'</div><p>'+tr('满载生成量估算，排期还要为重试留余量。','Estimated raw output at full load. Allow extra time for retries.')+'</p></div>'
  }
  $('#tools input').oninput=e=>{linked=false;cards=+e.target.value;queue()};queue()
 }
}
const portrait=new Image()
portrait.onload=()=>{if(topic===2)sample(step)}
portrait.src='media/portrait.webp'
function sample(s){
 step=s;select('#tools button',s-1)
 put('#pass',s<=5?tr('低分辨率 · 构图与运镜','LOW RES · MOTION'):tr('高分辨率 · 纹理与光泽','HIGH RES · TEXTURE'))
 put('#sampling small','PASS　0'+(s<=5?1:2)+'　/　02')
 all('#sampling i').forEach((el,i)=>el.classList.toggle('live',i<s))
 if(!portrait.naturalWidth)return
 const c=$('#sample'),ctx=c.getContext('2d')
 ctx.filter='blur('+[28,20,14,10,7,3,1,0][s-1]+'px)';ctx.drawImage(portrait,-10,-10,470,820);ctx.filter='none'
 ctx.fillStyle='#eee8ce';ctx.globalAlpha=(8-s)*.052
 if(s<8)for(let i=0;i<42000;i++)ctx.fillRect(Math.random()*450,Math.random()*800,2,2)
 ctx.globalAlpha=1
}
let wingAuto=false
function finishBird(){
 if(mode!=='bird')return
 host.pause();mode='clip';wingAuto=false
 $('.hostDock').prepend(host.parentNode);$('#commentary').hidden=true
 host.currentTime=lessons[topic][0]
}
function hostUI(){
 const t=host.currentTime
 const sub=en?captions.findLast(r=>r[0]<=t)?.[1]:zh.find(r=>r[0]<=t&&r[1]>t)?.[2]
 put('#speech',host.dataset.started?sub||'':'')
 put('#mobileSub',host.dataset.started?sub||'':'')
 if(mode==='bird'){
  put('#words',sub||'')
  if(wingAuto&&t>=352&&t<359){y=80+54*Math.sin((t-352)*2.1);wing()}
  if(wingAuto&&t>=373.45){macro=true;imageMode();wingAuto=false}
 }
 const data=lessons[mode==='bird'?5:topic]
 if(!host.paused&&mode!=='full'&&t>=data[1])host.pause()
 if(linked&&!host.paused&&!host.seeking&&mode==='clip'&&t>=data[0]&&t<=data[1]){
  if(topic===1){
   const next=t<123.75?1:0
   if(model!==next){model=next;lesson()}
  }
  if(topic===4){
   const n=t<293.29?1:t<299.83?Math.round(1+9*(t-293.29)/6.54):12
   if(n!==cards){cards=n;lesson()}
  }
  if(topic===3){
   const stage=t<262.25?0:t<267.04?1:2
   $('#visual').dataset.phase=stage
  }
 }
 if(linked&&!host.paused&&mode==='clip'&&topic===2){
  const s=Math.max(1,Math.min(8,t<182.83?1+Math.floor(5*(t-173.96)/8.87):6+Math.floor(3*(t-182.83)/5.3)))
  if(step!==s)sample(s)
 }
 put('#birdTalk',mode==='bird'&&!host.paused?tr('Ⅱ　暂停讲解','Ⅱ　Pause commentary'):tr('▶　听这段讲解','▶　Play commentary'))
 put('#excerpt',mode!=='bird'&&!host.paused?tr('Ⅱ 暂停','Ⅱ Pause'):tr('▶ 精选口播','▶ Excerpt')+' · '+Math.round(lessons[topic][1]-lessons[topic][0])+'s')
}
function playHost(){
 const data=lessons[mode==='bird'?5:topic]
 if(mode!=='full'&&(host.currentTime<data[0]-.02||host.currentTime>=data[1]))host.currentTime=data[0]
 linked=true;host.dataset.started='1';play(host)
}
function startClip(){finishBird();mode='clip';host.currentTime=lessons[topic][0];playHost()}
$('#talk').onclick=()=>host.paused?playHost():host.pause()
$('#excerpt').onclick=()=>host.paused||mode==='bird'?startClip():host.pause()
$('#full').onclick=()=>{finishBird();mode='full';host.currentTime=0;expand(host);playHost()}
$('#birdTalk').onclick=()=>{
 if(mode==='bird'){if(host.paused)playHost();else host.pause();return}
 mode='bird';wingAuto=true;macro=false;imageMode();$('#mag').value=1;wing()
 $('#commentary').hidden=false;$('#dock').append(host.parentNode)
 host.currentTime=lessons[5][0];playHost()
 $('#commentary').scrollIntoView({block:'start'})
}
$('#dismiss').onclick=finishBird
$('#zoomHost').onclick=()=>{finishBird();expand(host)}
host.src=media('host')
for(const v of [movie,host]){
 const update=()=>{v.parentElement.classList.toggle('playing',!v.paused);if(v===movie)movieUI();else hostUI();modalUI()}
 for(const e of ['timeupdate','seeked','play','pause','loadedmetadata','ended'])v.addEventListener(e,update)
 if(v.requestVideoFrameCallback){
  const frame=()=>{update();v.requestVideoFrameCallback(frame)}
  v.requestVideoFrameCallback(frame)
 }
}

// The wing, its ribs and its handle share one cubic control point.
const svg=$('#bird'),handle=$('#knob'),NS='http://www.w3.org/2000/svg'
for(let i=0;i<16;i++){
 const p=document.createElementNS(NS,'path')
 p.setAttribute('d','M0 0V68');p.setAttribute('transform','rotate('+22.5*i+')')
 $('#wheel').append(p)
}
let x=94,y=43
function wing(){
 handle.setAttribute('aria-valuenow',Math.round(y))
 $('#feathers').setAttribute('d','M227 138 C'+x+' '+y+' 100 148 61 153 Q82 168 118 157 Q113 166 99 172 Q129 181 157 164 Q152 173 142 179 Q215 191 227 138Z')
 $('#barbs').innerHTML=Array.from({length:4},(_,i)=>'<path d="M211 '+(139+i*5)+' Q'+(x*.48+97+i*3)+' '+(y*.42+82+i*13)+' '+(93+26*i)+' '+(151+5*i)+'"/>').join('')
 $('#control').setAttribute('d','M227 138L'+x+' '+y);handle.setAttribute('transform','translate('+x+' '+y+')')
 const z=+$('#mag').value,w=500/z,h=400/z
 const cx=(227+3*x+300+61)/8,cy=(138+3*y+444+153)/8
 svg.setAttribute('viewBox',[Math.max(0,cx-w/2),Math.max(0,cy-h/2),w,h].join(' '))
 put('#scale',z+'×')
}
handle.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();wingAuto=false;y=Math.max(20,Math.min(195,y+(['ArrowUp','ArrowLeft'].includes(e.key)?-6:6)));wing()
}
handle.onpointerdown=e=>{wingAuto=false;handle.setPointerCapture(e.pointerId);e.preventDefault()}
handle.onpointermove=e=>{
 if(!handle.hasPointerCapture(e.pointerId))return
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 x=Math.max(24,Math.min(220,p.x));y=Math.max(20,Math.min(195,p.y));wing()
}
$('#reset').onclick=()=>{wingAuto=false;x=94;y=43;$('#mag').value=1;wing()}
$('#mag').oninput=wing
function imageMode(){
 $('#real').src='media/bird'+(macro?2:1)+'.webp';$('#real').classList.toggle('macro',macro)
 $('#real').alt=macro?tr('羽毛微距','Feather macro'):tr('写实鹈鹕','Realistic pelican')
 put('#macro',macro?tr('← 返回全景','← Back to pelican'):tr('查看羽毛微距 ↗','Feather close-up ↗'))
}
$('#macro').onclick=()=>{wingAuto=false;macro=!macro;imageMode()}
wing()
const sets=[
 [['arch01','海岸 · 远景','Coast · Approach'],['arch03','展廊 · 纵深','Gallery · Depth'],['arch04','檐下 · 借景','Eaves · Framing']],
 [['street_wipe','街角 · 立面更新','Street · Renewal'],['prod_lightcut','产品 · 材质切换','Product · Finish']]
]
let set=0,roll=false,clips=[],manualWalk=false
function galleryLabels(){
 put('#sync',roll?tr('Ⅱ　暂停','Ⅱ　Pause'):tr('▶　同步播放','▶　Play together'))
 put('#walk',set?tr('街角的立面与桌上的器物，靠遮挡和光线变化完成转场。','An occlusion reshapes a street corner. A change of light reveals a new finish.'):tr('从海岸看建筑体量，走进展廊看木拱的节奏，再回望檐下的山。','Read the building against the coast, follow the timber arches, then look back at the mountains through the eaves.'))
 all('figcaption').forEach((e,i)=>e.textContent=sets[set][i][1+Number(en)])
}
function stopWalk(){
 roll=false;clips.forEach(v=>v.pause());galleryLabels()
}
function gallery(i){
 stopWalk();manualWalk=true;set=i;select('#sets button',set);$('#position').value=0;put('#pct','0%')
 $('#gallery').innerHTML=sets[set].map(([id])=>'<figure><video playsinline muted preload="metadata" poster="media/'+id+'.webp" src="'+media(id)+'"></video><figcaption></figcaption></figure>').join('')
 clips=all('#gallery video');galleryLabels()
}
all('#sets button').forEach((b,i)=>b.onclick=()=>gallery(i))
function stepWalk(){
 if(!roll)return
 const v=clips[0],r=v.currentTime/v.duration||0
 $('#position').value=Math.round(r*1000);put('#pct',Math.round(r*100)+'%')
 if(v.ended){stopWalk();return}
 for(const c of clips.slice(1))if(!c.seeking&&Math.abs(c.currentTime/c.duration-r)>.045)c.currentTime=r*c.duration
 requestAnimationFrame(stepWalk)
}
$('#sync').onclick=async()=>{
 manualWalk=true;if(roll){stopWalk();return}
 const group=clips
 await Promise.all(group.map(v=>v.readyState?null:new Promise(ok=>v.addEventListener('loadedmetadata',ok,{once:true}))))
 if(group!==clips)return
 const duration=Math.max(...clips.map(c=>c.duration))
 for(const c of clips){c.currentTime=$('#position').value>=975||lastPosition>=0?0:$('#position').value*c.duration/1000;c.playbackRate=c.duration/duration;play(c)}
 lastPosition=-1;roll=true;galleryLabels();stepWalk()
}
$('#position').oninput=e=>{
 manualWalk=true;lastPosition=-1
 stopWalk();const r=e.target.value/1000
 put('#pct',Math.round(r*100)+'%')
 for(const c of clips)if(c.duration)c.currentTime=Math.min(r*c.duration,c.duration-.045)
}
function fitHost(){
 document.documentElement.style.setProperty('--native',Math.min(540,864/devicePixelRatio)+'px')
}
fitHost();addEventListener('resize',fitHost)
function language(){
 document.documentElement.lang=tr('zh-CN','en')
 document.title=tr('肖人杰 · AI 技术美术作品集','Renjie Xiao · AI Technical Artist')
 put('#language',tr('EN','中文'))
 all('[data-en]').forEach(el=>{el.dataset.zh??=el.textContent;el.textContent=tr(el.dataset.zh,el.dataset.en)})
 $('#topics').replaceChildren(...lessons.slice(0,5).map((r,i)=>{
  const b=document.createElement('button');b.textContent=r[2+Number(en)]
  b.onclick=()=>{topic=i;lesson();startClip();if(innerWidth<=800)$('#topics').scrollIntoView({block:'start'})};return b
 }))
 drawMovie();lesson();hostUI();imageMode();galleryLabels();modalUI();mark()
}
$('#language').onclick=()=>{en=!en;language()}
gallery(0);setMovie(false);language()
manualWalk=reduced
// Scrub the three views together as the gallery enters. Manual input takes over.
let lastPosition=-1
function scrollWalk(){
 if(manualWalk||roll||!clips.every(c=>c.duration))return
 const r=Math.max(0,Math.min(1,(innerHeight-$('#gallery').getBoundingClientRect().top)/innerHeight))
 if(!r||Math.abs(r-lastPosition)<.016)return
 lastPosition=r;$('#position').value=r*1000;put('#pct',Math.round(r*100)+'%')
 clips.forEach(c=>c.currentTime=r*(c.duration-.045))
}
addEventListener('scroll',scrollWalk,{passive:true})

