export default function Title({children}){
 let start=0
 return <h2 aria-label={children}>{children.split(' ').map((word,index)=>{
   const base=start;start+=word.length
   return <span key={index} aria-hidden="true">{index>0?' ':''}<span className="jelly">{[...word].map((letter,i)=><i style={{'--i':base+i}} key={i}>{letter}</i>)}</span></span>
 })}</h2>
}
