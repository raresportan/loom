const $=q=>document.querySelector(q),dialog=$('dialog')
function resize(){$('#stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1440,innerHeight/900)+')'}
onresize=resize;resize()
const fresh=()=>({k:0,mode:'intro',cells:Array(25).fill(0),undo:[],mute:false})
let s=window.saved||fresh(),cover=true,tool=1,drag,loom,page=0,ac,tick=0
function save(){window.webkit?.messageHandlers.save.postMessage(JSON.stringify(s))}
function wake(){ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}
function pluck(hz,d=.35,v=.045,delay=0){
 if(!ac||s.mute)return
 const g=ac.createGain(),a=ac.currentTime+delay
 g.connect(ac.destination);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.009);g.gain.exponentialRampToValueAtTime(.00001,a+d)
 for(const ratio of [1,2.001]){
  let o=ac.createOscillator();o.frequency.value=hz*ratio;o.connect(g);o.start(a);o.stop(a+(ratio===1?d:d*.25))
 }
}
const notes=[196,220,261.63,293.66,329.63,392,440,523.25]
setInterval(()=>{
 if(!ac||document.hidden||s.mute)return
 let k=tick++%32
 if(k%8===0)pluck([130.81,110,98,87.31][k/8],3.4,.03)
 let i=[2,4,5,7,0,5,4,0,1,2,4,6,0,4,2,1,0,3,5,6,0,5,3,0,1,2,3,5,4,0,2,0][k]
 if(i)pluck(notes[i],1.6,.017)
},430)
const btn=(a,t,cl='')=>'<button class="'+cl+'" data-act="'+a+'">'+t+'</button>'
const num=k=>String(k+1).padStart(2,'0')
function soundLabel(){$('#music').textContent=s.mute?'♫  Off':'♫  On'}
function render(){
 drag=null;soundLabel()
 const [title,pattern,story,result,object]=tale[s.k]
 let html
 if(cover){
  html='<main class="cover"><article><h1>The Fox<i>and the</i>Loom</h1>'+btn('start',s.mode==='intro'?'Begin the tale':'Continue','primary')+(s.mode==='intro'?'':'<nav>'+btn('intro','Prologue')+btn('new','New game')+'</nav>')+'</article></main>'
 }else if(s.mode==='intro'){
  html='<main class="cover"><article><small>✦ &nbsp; A tale in fifteen weavings &nbsp; ✦</small><h2>The missing<br>winter</h2><p>The night Gran vanished, a red fox ran out of her house with winter between its teeth.</p><p>Now the river is drying up. You have her loom, a spool of thread and until the last bucket runs dry.</p>'+btn('weave','Find the fox','primary')+'</article></main>'
 }else if(s.mode==='end'){
  html='<main class="cover end"><article><small>✦ &nbsp; Epilogue &nbsp; ✦</small><h2>The first thaw</h2><p>Come spring, the river reaches the mill again. Gran and you walk up to the old pine. In the space beneath her name you carve a hundred tiny pairs of hands.</p><p>Every autumn the village gathers to mend the mittens. And every winter, a little fox sleeps under the rowan tree with absolutely nothing to carry.</p><small>The end</small><nav>'+btn('book','The tale')+btn('home','Title screen')+'</nav></article></main>'
 }else{
  let done=s.mode==='reveal'
  html='<main class="'+(done?'complete':'')+'"><aside><small>✦ &nbsp; Weaving '+num(s.k)+' of 15</small><h2>'+(done?object:title)+'</h2><p>'+(done?result:story)+'</p><div class="divider"></div>'+(done?btn('next',s.k===14?'Come home':'Follow the thread','primary'):'<div class="tools">'+btn('sew','✦ Stitch',tool===1?'active':'')+btn('mark','× Empty',tool===-1?'active':'')+btn('undo','Undo')+'</div><p class="status"></p>'+btn('help','How to play','primary')+btn('hint','Hint')+btn('reset','Reset'))+'</aside><section id="frame"><div class="linen"><div id="board"></div></div></section><footer>'+btn('home','Title screen')+btn('book','The tale')+'</footer></main>'
 }
 $('#view').innerHTML=html
 if($('#board'))buildBoard()
}
function buildBoard(){
 loom=puzzle(tale[s.k][1])
 const {n,clues,art}=loom,b=$('#board'),done=s.mode==='reveal'
 const max=k=>Math.max(...clues.slice(k,k+n).map(c=>c.length))
 let unit=done?Math.floor(510/n):Math.min(96,Math.floor((603-26*Math.max(max(0),max(n)))/n))
 let digit=Math.min(32,Math.floor(unit*.51))
 b.style.setProperty('--unit',unit+'px');b.style.setProperty('--digit',digit+'px')
 const dim='repeat('+n+','+unit+'px)'
 b.style.gridTemplateColumns=(done?'':(max(0)*digit+12)+'px ')+dim
 b.style.gridTemplateRows=(done?'':(max(n)*digit*1.04+12)+'px ')+dim
 function label(k){return '<div class="number '+(k>=n?'vertical':'')+'" id="l'+k+'">'+(clues[k].length?clues[k]:[0]).map(x=>'<span>'+x+'</span>').join('')+'</div>'}
 let html='<div class="stamp">❖</div>'
 for(let j=0;j<n;j++)html+=label(n+j)
 for(let i=0;i<art.length;i++){
  const y=Math.floor(i/n),x=i%n
  if(!x)html+=label(y)
  const color=['#4588ae','#448351','#ca2911','#d39021','#b56618','#2a7556','#d7a224','#b36a2d','#196769','#bd7624','#c53d20','#d8892c','#467bb0','#d93421','#e45716'][s.k]
  let style=(x===0?'border-left-width:1px;':'')+(y===0?'border-top-width:1px;':'')
  if(done)style+='--yarn:'+((x+2*y)%5===0?'#e1a032':color)
  html+='<div data-id="'+i+'" style="'+style+'" class="square"></div>'
 }
 b.innerHTML=html
 loom.tiles=[...b.querySelectorAll('.square')]
 update()
}
function update(message){
 let {lines,clues,tiles,n}=loom
 tiles.forEach((el,i)=>el.className='square'+(s.cells[i]===1?' sewn':s.cells[i]===-1&&s.mode==='play'?' mark':''))
 if(s.mode!=='play')return
 let met=0
 lines.forEach((line,k)=>{
  let ok=runs(line.map(i=>s.cells[i])).join()===clues[k].join()
  $('#l'+k).classList.toggle('met',ok);$('#l'+k).classList.remove('focus')
  if(ok)met++
 })
 $('.status').textContent=message||(s.k===0?(!$('#l2').classList.contains('met')?'Each number is a run of stitches. Fill all five squares in the row marked 5.':'Now fill the column marked 5. All the other rows and columns should have just one stitch.'):'Leave a gap between runs. Marking empty squares is optional.  ·  '+met+' / '+(2*n)+' lines')
}
function remember(){
 s.undo.push(s.cells.slice())
 if(s.undo.length>100)s.undo.shift()
}
function finish(){
 if(loom.art.every((v,i)=>(s.cells[i]===1)===(v===1))){
  s.mode='reveal';s.undo=[];render()
  ;[0,2,4,5,7].forEach((i,j)=>pluck(notes[i],1.7,.05,j*.14))
 }else update()
 save()
}
function hint(){
 let wrong=s.cells.findIndex((v,i)=>v&&v!==loom.art[i])
 if(wrong>=0){
  update('This square conflicts with the pattern. Erase it by repeating the same mark.')
  loom.tiles[wrong].classList.add('tip');return
 }
 let {id,k,value}=loom.deduce(s.cells),n=loom.n
 update((k<n?'Row ':'Column ')+(k%n+1)+' · Every way to fit these numbers '+(value===1?'needs a stitch here.':'leaves this square empty. Mark it with ×.'))
 loom.tiles[id].classList.add('tip');$('#l'+k).classList.add('focus')
}
function show(title,contents,actions=''){
 dialog.innerHTML='<h3>'+title+'</h3>'+contents+actions+btn('close','Close')
 if(!dialog.open)dialog.showModal()
}
function book(){
 let last=s.k-(s.mode==='play'?1:0)
 if(last<0)return show('The missing winter','<p>A fox took winter the night Gran vanished. Follow the thread to bring them home. Each picture adds a page here.</p>')
 const [title,,a,b]=tale[page]
 show(num(page)+' · '+title,'<p>'+a+'</p><p>'+b+'</p>',(page>0?btn('prev','← Earlier'):'')+(page<last?btn('later','Later →'):''))
}
function action(a){
 if(drag)return
 pluck(392)
 if(a==='sound'){s.mute=!s.mute;soundLabel();save();return}
 if(a==='close'){dialog.close();return}
 if(a==='help')return show('Reading the loom','<p>A number tells you how many squares to stitch together. Read rows from left to right and columns from top to bottom.</p><div class="line">2 1 &nbsp; → &nbsp; <b>✦</b><b>✦</b><b>×</b><b>✦</b><b>×</b></div><p>Separate groups by at least one empty square. A zero means the whole line is empty. A faded clue matches for now.</p><p>Click or drag to stitch. Right-click or choose Empty to mark a gap. Repeat to erase. The picture reveals itself when every stitch is in place.</p>')
 if(a==='new')return show('Start again?','<p>This replaces your saved story and all fifteen weavings.</p>',btn('confirm','Start over'))
 if(a==='intro')return show('The missing winter','<p>The night Gran vanished, a red fox ran out of her house with winter between its teeth.</p><p>Now the river is drying up. You have her loom, a spool of thread and until the last bucket runs dry.</p>')
 if(a==='book'){page=Math.max(0,s.k-(s.mode==='play'?1:0));return book()}
 if(a==='prev'||a==='later'){page+=a==='prev'?-1:1;return book()}
 if(a==='home')cover=true
 if(a==='start')cover=false
 if(a==='confirm'){dialog.close();s={...fresh(),mute:s.mute};cover=false}
 if(a==='weave'||a==='next'){
  if(a==='next'&&s.k===14)s.mode='end'
  else{
   if(a==='next')s.k++
   s.mode='play';tool=1;s.cells=puzzle(tale[s.k][1]).art.map(()=>0);s.undo=[]
  }
 }
 if(a==='mark'||a==='sew')tool=a==='mark'?-1:1
 if(a==='hint')return hint()
 if(a==='reset'){remember();s.cells.fill(0)}
 if(a==='undo'&&s.undo.length)s.cells=s.undo.pop()
 render();save()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button){wake();action(button.dataset.act)}
})
function stitch(id){
 if(drag.seen.has(id))return
 drag.seen.add(id);s.cells[id]=drag.value
 pluck(notes[id%8],.27,.032);update()
}
onpointerdown=e=>{
 const cell=e.target.closest('.square')
 if(!cell||s.mode!=='play'||drag||dialog.open)return
 wake();e.preventDefault()
 let id=+cell.dataset.id,value=e.button===2||e.ctrlKey?-1:tool
 remember();drag={value:s.cells[id]===value?0:value,seen:new Set(),last:id}
 stitch(id)
}
onpointermove=e=>{
 const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.square')
 if(!cell||!drag)return
 const id=+cell.dataset.id,n=loom.n,from=drag.last
 let step=(id%n===from%n?n:Math.floor(id/n)===Math.floor(from/n)?1:0)*Math.sign(id-from)
 if(step)for(let i=from+step;i!==id;i+=step)stitch(i)
 stitch(id);drag.last=id
}
onblur=onpointerup=onpointercancel=()=>{if(drag){drag=null;finish()}}
oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(dialog.open||drag||e.repeat)return
 wake()
 if(e.key==='m')return action('sound')
 if(e.key==='Escape')return action(cover?'start':'home')
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){
  if(cover)return action('start')
  if(s.mode==='intro')return action('weave')
  if(s.mode==='reveal')return action('next')
 }
 if(!cover&&s.mode==='play'){
  let a={h:'hint',z:'undo',x:'mark',s:'sew','?':'help'}[e.key]
  if(a)action(a)
 }
}
render()
