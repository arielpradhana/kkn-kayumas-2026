'use client'
import {useEffect,useRef} from 'react'
import {Music2} from 'lucide-react'

// A single four-second timeline. The bean is drawn at the same scale and
// coordinates as its counterpart in the 742 × 739 Kayumas sticker.
function Emblem(){
 return <div className="seed-pin" aria-hidden="true">
  <div className="seed-rise">
   <div className="seed-art">
    <svg className="seed" viewBox="0 0 742 739" fill="none">
     <defs>
      <linearGradient id="honey" x1="0" y1="0" x2=".33" y2="1">
       <stop stopColor="#ffcb46"/><stop offset=".5" stopColor="#ee9820"/><stop offset="1" stopColor="#b9550d"/>
      </linearGradient>
     </defs>
     <g stroke="#fffaf0" strokeWidth="7" strokeLinejoin="round">
      <path fill="url(#honey)" d="M338 179C267 218 254 325 336 368C277 283 382 262 338 179Z"/>
      <path fill="url(#honey)" transform="rotate(180 341 273)" d="M338 179C267 218 254 325 336 368C277 283 382 262 338 179Z"/>
     </g>
    </svg>
    {['peak','leaf-left','leaf-right','clasp','united'].map(piece=>
     <img key={piece} alt="" className={'fragment '+piece} src="/img/crest.webp" fetchPriority="high" draggable="false"/>)}
   </div>
  </div>
 </div>
}

// Botanical silhouettes framing the valley. Veins, nodes and cherries follow
// the same branch so each layer can travel at its own speed.
function CoffeeBranch({side}){
 return <div className={'branch '+side}><svg viewBox="0 0 400 450" fill="currentColor" aria-hidden="true">
  <path d="M-24 475Q137 323 140 71Q156 351 -8 475Z"/>
  {[[72,374,-6,1.25],[113,277,-21,1.18],[132,192,-26,.99],[139,119,-34,.71],[140,94,-91,.70],[136,163,-151,.8],[118,256,-154,1.04],[78,356,-160,1.12]].map(([x,y,a,k],i)=>
   <g transform={'translate('+x+' '+y+') rotate('+a+') scale('+k+')'} key={i}>
    <path d="M-2 0C15 -17 20 -34 48 -39C86 -51 94 -33 119 -28C143 -23 138 -10 177 8C143 8 121 33 86 30C48 27 39 14 23 11L-2 2Z"/>
    <g fill="none" stroke="var(--vein)" strokeWidth="1.6"><path d="M3 0 Q68 -27 155 3M35 -10Q62 -7 85 23M59 -11Q97 -6 108 16M88 -11Q115 -7 127 8M23 -7Q49 -31 66 -36M48 -12Q68 -29 91 -32M82 -12Q100 -22 112 -21"/></g>
   </g>)}
   {[[131,182,11],[112,189,12],[146,201,14],[120,208,14],[107,303,17],[76,298,13],[94,278,11],[130,290,11],[126,323,10]].map(([x,y,r],i)=>
    <g key={i}><circle cx={x} cy={y} r={r} fill="#bc3b16" stroke="currentColor" strokeWidth="2"/><circle cx={x-r*.32} cy={y-r*.45} r={r*.17} fill="#ffc57f"/></g>)}
 </svg></div>
}
function Valley(){
 return <div className="valley" aria-hidden="true">
  <div className="daylight"/>
  <svg className="wisps" viewBox="0 0 1440 640" preserveAspectRatio="none" fill="currentColor">
   <path d="M-60 188H427L301 181Q267 165 218 169C194 152 154 153 128 170L60 178Z M264 200H478L381 196ZM52 238H260L143 234Z"/>
   <path d="M1580 252H1013L1096 245Q1138 233 1186 235Q1242 197 1305 227L1363 229L1400 240Z M916 242H1083L988 238ZM1106 271H1379L1180 266Z"/>
  </svg>
  <div className="flock">{[0,1,2].map(i=><svg key={i} viewBox="0 0 60 24" fill="currentColor"><path d="M0 3Q15 0 30 13Q41 -1 60 2Q43 6 31 22Q15 7 0 3Z"/></svg>)}</div>
  <svg className="range" viewBox="0 0 1440 540" preserveAspectRatio="none">
   <defs>
    <linearGradient id="ridgeInk" x2="0" y2="1"><stop stopColor="#d67535"/><stop offset=".77" stopColor="#f6b35f"/></linearGradient>
    <linearGradient id="ridgeRed" x2=".12" y2="1"><stop stopColor="#b43c1d"/><stop offset="1" stopColor="#d87a33"/></linearGradient>
    <path id="pohon" d="M0 0l-2 -12c-14 3-13-10-8-11-3-8 1-12 6-12 3-11 13-8 15 2 8 2 6 10 3 12 6 6-1 13-11 10L2 0Z"/>
   </defs>
   <g className="range-far">
    <path fill="#f6c578" d="M0 42L88 86 144 77 167 87 246 57 257 46 290 38 306 39 312 35 331 42 378 81 392 84 403 96 478 126 587 156 678 162 806 141 869 139 957 119 1067 83 1167 21 1180 18 1236 63 1271 69 1315 94 1425 68 1440 74V540H0Z"/>
    <path fill="#ffe1a2" d="M258 46L290 38 305 40 312 35 330 42 386 93 319 52 324 66 295 44 274 64 284 48 230 82Z M1167 21L1180 18 1228 60 1179 29 1185 41 1167 31 1138 58 1155 35 1105 69Z"/>
    <path fill="url(#ridgeInk)" d="M0 49Q126 93 184 95L208 106 225 104 316 138 377 134 483 162 600 182 737 207 931 177 969 166 1004 158 1077 131 1159 132 1259 108 1312 97 1393 79 1440 63V550H0Z"/>
   </g>
   <g className="range-mid">
    <path fill="url(#ridgeRed)" d="M0 125C227 105 226 198 405 180S624 232 733 234S1008 141 1101 157S1363 78 1440 100V550H0Z"/>
    <path fill="#a4351b" d="M0 242C102 167 241 160 430 242S661 244 822 228S962 261 1133 198S1345 130 1440 123V550H0Z"/>
    <path fill="#813019" d="M0 165Q123 154 242 207Q387 264 535 250Q720 241 856 303Q1040 322 1165 238Q1316 167 1440 192V550H0Z"/>
   </g>
   <g className="range-near">
    <path fill="#5f1d14" d="M0 219C243 148 459 343 719 309S1210 170 1440 209V560H0Z"/>
    <g fill="#5f1d14">{Array.from({length:46},(_,i)=>{
     const n=(i*47%46)/46,f=1-n
     const x=i%2?1440-230*n:242*n*3*f*f+459*3*n*n*f+719*n*n*n
     const y=i%2?209-39*n:219*f*f*f+148*3*n*f*f+343*3*n*n*f+309*n*n*n
     return <use href="#pohon" key={i} transform={'translate('+x+' '+(y+6)+') scale('+(.28+i*7%11/16)+')'}/>
    })}</g>
    <path fill="#451714" d="M0 240C255 192 335 333 592 344S1040 191 1440 228V540H0Z"/>
    {Array.from({length:16},(_,i)=><path stroke="#f49952" opacity=".27" strokeWidth="1.2" fill="none" key={i} d={'M-25 '+(253+i*12)+' C224 '+(211+i*16)+' 364 '+(332+i*17)+' 584 '+(355+i*12)+' S1093 '+(213+i*19)+' 1460 '+(239+i*12)}/>)}
   </g>
  </svg>
  <CoffeeBranch side="west"/><CoffeeBranch side="east"/>
  <div className="print-grain"/>
 </div>
}

export default function Splash({finish}){
 const root=useRef(null)
 useEffect(()=>{
  const el=root.current,site=document.querySelector('.site'),brand=site.querySelector('.brand img')
  function destination(){
    const rect=brand.getBoundingClientRect(),pin=el.querySelector('.seed-pin')
    el.style.setProperty('--join-x',rect.left+rect.width*.46-pin.offsetLeft+'px')
    el.style.setProperty('--join-y',rect.top+rect.height*.46-pin.offsetTop+'px')
    el.style.setProperty('--join-scale',String(rect.width/pin.offsetWidth))
  }
  destination()
  window.addEventListener('resize',destination)
  const timeline=el.getAnimations?.().find(a=>a.animationName==='opening')
  const elapsed=Number(timeline?.currentTime)||0
  const reveal=setTimeout(()=>site.classList.add('dream-in'),Math.max(0,3100-elapsed))
  const timeout=setTimeout(finish,Math.max(0,4000-elapsed))
  const esc=e=>{if(e.key==='Escape')finish()}
  window.addEventListener('keydown',esc)
  return()=>{clearTimeout(reveal);clearTimeout(timeout);window.removeEventListener('keydown',esc);window.removeEventListener('resize',destination)}
 },[finish])
 return <div className="splash" ref={root} role="dialog" aria-label="KKN Kayumas 2026" aria-modal="true">
   <div className="postcard">
    <Valley/>
    <div className="signature" aria-hidden="true">
     <span className="intro-upper">KKN Kolaboratif</span>
     <div className="logotype">{[...'Kayumas'].map((c,i)=><span key={i} style={{'--i':i}}>{c}</span>)}</div>
     <strong>2026</strong>
    </div>
   </div>
   <Emblem/>
   <button className="skip" onClick={finish}><Music2 size={18}/> Masuk dengan musik</button>
 </div>
}
