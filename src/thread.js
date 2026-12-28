// Row and column runs are the only information used by the deduction engine.
function runs(line){
 let out=[],n=0
 for(const x of [...line,0])if(x===1)n++;else if(n){out.push(n);n=0}
 return out
}
function puzzle(pattern){
 const rows=pattern.split('/'),n=rows.length
 if(rows.some(r=>r.length!==n))throw Error(pattern)
 const art=rows.join('').split('').map(v=>v==='#'?1:-1)
 const lines=Array.from({length:2*n},(_,i)=>Array.from({length:n},(_,j)=>i<n?i*n+j:j*n+i-n))
 const clues=lines.map(indices=>runs(indices.map(i=>art[i])))
 const options=clues.map(goal=>{
  const choices=[]
  for(let b=0;b<2**n;b++){
   let l=Array.from({length:n},(_,x)=>b&(1<<x)?1:-1)
   if(runs(l).join()==goal.join())choices.push(l)
  }
  return choices
 })
 function deduce(cells){
  let best
  lines.forEach((ids,k)=>{
   const fit=options[k].filter(row=>ids.every((id,i)=>!cells[id]||cells[id]===row[i]))
   if(!fit.length)throw Error('contradiction')
   ids.forEach((id,i)=>{
    const value=fit[0][i]
    if(!cells[id]&&fit.every(a=>a[i]===value)&&(!best||value>best.value))best={id,value,k}
   })
  })
  return best
 }
 return {n,lines,art,clues,deduce}
}
