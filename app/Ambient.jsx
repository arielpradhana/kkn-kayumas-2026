// Reusable contour lines, drawn at screen resolution.
export default function Ambient({variant=''}) {
 return <div className={'landscape '+variant} aria-hidden="true">
   <div className="hills"/>
   <div className="lamplight"/>
   <svg viewBox="0 0 1200 610" preserveAspectRatio="none" fill="none">
    {Array.from({length:20},(_,i)=><path key={i} vectorEffect="non-scaling-stroke"
     d={'M-60 '+(56+15*i)+' C 115 '+(66+9*i)+' 82 '+(290+7*i)+' 268 '+(302+7*i)+' S 510 '+(245+17*i)+' 686 '+(368+13*i)+' S 925 '+(410+8*i)+' 991 '+(297+11*i)+' S 1158 '+(104+16*i)+' 1320 '+(210+16*i)}/>)}
   </svg>
   {Array.from({length:17},(_,i)=><i key={i} style={{left:(2+i*37%97)+'%',top:(18+i*19%82)+'%',animationDelay:-i*1.6+'s',animationDuration:(9+i%7)+'s'}}/>)}
 </div>
}
