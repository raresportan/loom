for(const [title,pattern] of tale){
 const {n,art,deduce}=puzzle(pattern),cells=Array(n*n).fill(0)
 for(let i=0;i<art.length;i++){
  const move=deduce(cells)
  if(!move){console.log('STUCK',title,i);process.exitCode=1;break}
  if(move.value!==art[move.id])throw Error(title)
  cells[move.id]=move.value
 }
}
