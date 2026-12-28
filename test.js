function test(){
 const assert=(v,why)=>{if(!v)throw Error(s.k+' '+why)}
 const click=a=>$('[data-act="'+a+'"]').click()
 function paint(id,button=0){
  onpointerdown({target:loom.tiles[id],button,preventDefault(){}})
  onpointerup()
 }
 click('start');click('weave')
 for(let k=0;k<15;k++){
  assert(s.k===k&&s.mode==='play','start')
  click('help');click('close')
  click('hint');assert($('.tip'),'hint')
  paint(0,2);click('undo');assert(s.cells[0]===0,'undo')
  s=JSON.parse(JSON.stringify(s));render()
  assert($('#board').offsetWidth<650&&$('#board').offsetHeight<650,'bounds')
  assert($('aside').getBoundingClientRect().bottom<$('footer').getBoundingClientRect().top,'text')
  const {art}=loom
  art.forEach((v,i)=>{if(v===1)paint(i)})
  assert(s.mode==='reveal','finish')
  click('book');click('close');click('next')
 }
 assert(s.mode==='end','epilogue')
 click('home');click('new');click('confirm');click('weave')
 click('home')
 return '15 weavings complete'
}
