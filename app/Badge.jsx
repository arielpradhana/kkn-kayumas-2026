'use client'
import {useEffect,useRef,useState} from 'react'

import {ChevronLeft,ChevronRight} from 'lucide-react'
import {cards} from './data'
export function Type({alt=''}) {
  return <span className="type"><img src="/img/type.webp" draggable="false" alt={alt}/></span>
}
export function Portrait({person}){
  const scale=person.id==='ariel'?1.20:1
  return <img draggable="false" alt={person.name} src={'/img/'+person.id+'.webp'} className="portrait" style={{'--mid':-person.mid+'%','--head':-person.top+'%','--fit':scale}}/>
}
export default function Badge({selection,active,paused}){
 const holder=useRef(),card=useRef(),strap=useRef(),rig=useRef()
 const [reverse,setReverse]=useState(false)
 const flipped=useRef(false)
 const [pulling,pull]=useState(false)
 const [scrollFace,turn]=useState(false)
 const [index,set]=useState(selection.index),[hover,hold]=useState(false),[visible,show]=useState(true)
 const person=cards[index]
 const change=d=>{set(n=>(n+d+cards.length)%cards.length);setReverse(flipped.current)}
 useEffect(()=>{set(selection.index);setReverse(false)},[selection])
 function manual(){setReverse(v=>!v)}
 useEffect(()=>{
    if(!active||paused||pulling||hover||reverse||scrollFace||!visible)return
    const timer=setTimeout(()=>change(1),2500)
    return ()=>clearTimeout(timer)
 },[active,paused,pulling,hover,reverse,scrollFace,index,visible,selection])

 useEffect(()=>{
   const el=holder.current,btn=card.current,r=rig.current,c=strap.current,ctx=c.getContext('2d')
   const tex=new Image();tex.src='/img/tali.webp'
   let w,h,cw,ch,sx,sy,ax,ay,mobile,raf,last=0,t=0,shown=true
   let progress=0,scrollTravel=0,previousTurn=-1,x=0,y=0,vx=0,vy=0,a=0,va=0,bx=0,by=0,down=null,tilt=0
   const reduce=paused
   const actions=el.parentElement.querySelector('.foot-actions')
   let viewHeight,screenTop=0,returning=false,limitY=0,clearance=0,footOpacity=1
   // The ribbon and its clasp share page coordinates. Only rasterise the
   // viewport, even when a visitor drags the card several sections away.
   const limit=(a,b,c)=>Math.min(c,Math.max(b,a))
   function resize(){
     w=el.clientWidth;h=el.clientHeight;cw=btn.offsetWidth;ch=btn.offsetHeight
     mobile=w<=760
     sx=mobile?w*.525:Math.min(w*.782,w*.5+440)
     sy=mobile?Math.max(h*.55,el.parentElement.querySelector('.hero-copy').offsetHeight+cw*.44):Math.min(h*.305,h-112-cw*1.59)
     el.style.setProperty('--pin',sy+'px')
     clearance=actions.parentElement.offsetTop-sy-ch
     ax=mobile?w+cw*.18:sx-cw*.18;ay=mobile?sy-cw*.30:-15
     viewHeight=innerHeight+4
     const ratio=Math.min(2,devicePixelRatio)
     c.width=Math.round(w*ratio);c.height=Math.round(viewHeight*ratio)
     c.style.height=viewHeight+'px'
     ctx.setTransform(ratio,0,0,ratio,0,0)
   }
   const observer=new ResizeObserver(resize);observer.observe(el);observer.observe(el.parentElement.querySelector('.hero-copy'));resize()
   function requestFrame(){
     cancelAnimationFrame(raf)
     raf=requestAnimationFrame(frame)
   }
   const viewer=new IntersectionObserver(([entry])=>{
     shown=entry.isIntersecting;show(shown)
     if(shown){last=0;requestFrame()}
   })
   viewer.observe(el)
   function ondown(e){
     if(down||e.button!==0||!e.isPrimary)return
     e.preventDefault()
     down={id:e.pointerId,startX:e.clientX,startY:e.clientY,px:e.clientX,py:e.clientY,
       page:window.scrollY,ox:x,oy:y,moved:false}
     limitY=Math.max(h,document.body.offsetHeight)-sy-ch-40
     btn.setPointerCapture(e.pointerId)
     btn.classList.add('pulled');el.classList.add('is-pulling')
     returning=false;pull(true);requestFrame()
   }
   function onmove(e){
     if(!down||e.pointerId!==down.id)return
     down.px=e.clientX;down.py=e.clientY
     if(Math.hypot(down.px-down.startX,down.py-down.startY)>5)down.moved=true
   }
   function onup(e){
     if(!down||e.pointerId!==undefined&&down.id!==e.pointerId)return
     if(!down.moved&&e.type==='pointerup')manual()
     const pointer=down.id
     returning=down.moved
     down=null
     if(btn.hasPointerCapture(pointer))btn.releasePointerCapture(pointer)
     btn.classList.remove('pulled');el.classList.remove('is-pulling')
     pull(false);hold(e.pointerType==='mouse'&&r.matches(':hover'))
     vx=limit(-32,vx,32);vy=limit(-36,vy,36)
     requestFrame()
   }
   function escape(e){if(e.key==='Escape')onup(e)}
   function trackEdge(dt){
     if(!down.moved)return
     const band=Math.min(114,innerHeight*.16)
     const distance=down.py<band?down.py-band:Math.max(0,down.py-(innerHeight-band))
     const pressure=limit(-1,distance/band,1)
     const increment=Math.round(pressure*Math.abs(pressure)*Math.min(22,innerHeight*.027)*dt)
     if(increment)window.scrollBy({top:increment,behavior:'instant'})
   }
   window.addEventListener('blur',onup)
   window.addEventListener('keydown',escape)
   btn.addEventListener('pointerdown',ondown);btn.addEventListener('pointermove',onmove)
   for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,onup)
   // Map the woven print along the arc length of a flexible cubic ribbon.
   function draw(ex,ey){
     ctx.clearRect(0,0,w,viewHeight)
     ctx.save();ctx.translate(0,-screenTop)
     const bw=cw*.145,sw=Math.min(cw*.45,Math.max(-cw*.45,bx))
     let xx=ax,yy=ay,l=0
     const p1=mobile?ax-cw*.49+sw*.5:ax-cw*.24+sw*.33,p2=ex+cw*(mobile?.235:.22)+sw*1.2
     const height=ey-ay,steps=Math.min(2500,Math.max(94,Math.ceil(Math.abs(height)/6)))
     for(let i=1;i<=steps;i++){
       const u=i/steps,v=1-u
       const px=ax*v*v*v+3*p1*v*v*u+3*p2*v*u*u+ex*u*u*u
       const py=ay+height*(mobile?u*u*1.45-u*.45:u)+Math.sin(u*Math.PI)*(by*.5+Math.min(cw*.18,Math.max(0,-y*.29)))
       const angle=Math.atan2(py-yy,px-xx),len=Math.hypot(px-xx,py-yy),wide=bw*(.96+.045*Math.sin(u*6+t*.9))
       if(py<screenTop-bw-10||py>screenTop+viewHeight+bw+10){
         l+=len;xx=px;yy=py;continue
       }
       ctx.save();ctx.translate(xx,yy);ctx.rotate(angle)
       if(tex.naturalWidth){
        const k=tex.height/wide,period=tex.width-42
        const offset=mobile?1755-(l+len)*k:365+l*k
        const src=(offset%period+period)%period
        if(mobile){ctx.translate(len,0);ctx.rotate(Math.PI)}
        ctx.drawImage(tex,src,0,Math.min((len+1.1)*k,tex.width-src),tex.height,-.5,-wide/2,len+1.1,wide)
       }else{ctx.fillStyle='#af2413';ctx.fillRect(-.5,-wide/2,len+1,wide)}
       const shade=ctx.createLinearGradient(0,-wide/2,0,wide/2)
       ;[[0,'#440c06aa'],[.04,'#fff2cf6b'],[.13,'#28070033'],[.43,'#ffe9db0b'],[.89,'#33040032'],[.97,'#ffe5a64a'],[1,'#561300a1']].forEach(([n,col])=>shade.addColorStop(n,col))
       ctx.fillStyle=shade;ctx.fillRect(-.3,-wide/2,len+.4,wide)
       ctx.restore();l+=len;xx=px;yy=py
     }
     ctx.restore()
   }
   function frame(now){
     if(!shown&&!down&&!returning)return
     const dt=last?limit(.2,(now-last)/16.667,2):1;last=now
     if(!reduce&&!down)t+=dt/60
     if(down)trackEdge(dt)
     screenTop=Math.max(0,Math.floor(window.scrollY)-2)
     c.style.transform='translateY('+screenTop+'px)'
     const tx=down?limit(cw*.4-sx,down.ox+down.px-down.startX,w-sx-cw*.4):0
     const ty=down?limit(Math.max(-sy+cw*.21,ay+cw*.16-sy)-scrollTravel,
       down.oy+down.py-down.startY+(window.scrollY-down.page),limitY-scrollTravel):0
     if(down&&Math.abs(window.scrollY-down.page)>5)down.moved=true
     // A damped spring for translation and a separate torsional spring at the clasp.
     for(let j=0;j<3;j++){
       const d=dt/3
       vx+=((tx-x)*(down?.52:.018)-vx*(down?.99:.083))*d
       // A longer extension needs more damping to avoid flying above the page.
       const damping=returning?limit(.121,.11+Math.abs(y)/Math.max(h,1)*.18,.34):.121
       vy+=((ty-y)*(down?.55:.037)-vy*(down?.99:damping))*d
       x+=vx*d;y+=vy*d
       const angle=limit(-34,(-x*(down?.023:.044)+vx*(down?.42:1.15)),34)
       va+=((angle-a)*.041-va*.133)*d;a+=va*d
       bx+=(-vx*5.2-bx)*.105*d;by+=(limit(-cw*.45,-vy*2.7,cw*.45)-by)*.115*d
       tilt+=(limit(-19,vx*1.15,19)-tilt)*.1*d
     }
     // Flip around the local Y axis. The same curve is traversed backwards on scroll up.
     // Keep the badge upright until the bottom edge of the cover approaches the fold.
     const scrolled=Math.max(0,window.scrollY-el.parentElement.offsetTop)
     const passage=Math.min(h,innerHeight)
     const start=Math.max(0,h-passage)+passage*(mobile?.18:.3)
     const scroll=reduce?0:limit(0,(scrolled-start)/(passage*(mobile?.31:.265)),1)
     const carry=reduce?0:Math.min(scrolled*(mobile?.22:.57),h-sy-ch*.62)
     if(!down)scrollTravel+=(carry-scrollTravel)*Math.min(1,.28*dt)
     // Let the replay controls recede before the swinging card crosses them.
     const opacity=mobile||reduce?1:limit(0,(clearance-scrollTravel-12)/42,1)
     if(opacity!==footOpacity){
       footOpacity=opacity
       actions.style.opacity=String(opacity)
       actions.style.visibility=opacity<.03?'hidden':''
     }
     el.classList.toggle('is-leaving',scrollTravel>Math.max(18,clearance*.52))
     const phase=scroll*scroll*(3-2*scroll)
     if(!down){
       progress+=(phase-progress)*Math.min(1,.31*dt)
       if(Math.abs(progress-phase)<.0003)progress=phase
     }
     if(Math.abs(progress-previousTurn)>.0002){el.style.setProperty("--label",String(Math.max(0,1-progress*6)));previousTurn=progress}
     if(flipped.current!==(progress>=.5)){flipped.current=progress>=.5;turn(flipped.current)}
     el.style.setProperty('--travel',Math.round(scrollTravel)+'px')
     const z=7+a+Math.sin(t*1.53)*1.65-5*progress,dx=sx+x+7*Math.sin(t*1.53),dy=sy+y+2.3*Math.sin(t*2.4)+scrollTravel
     r.style.transform='translate3d('+(dx-cw/2)+'px,'+dy+'px,0) rotate('+z+'deg)'
     btn.style.transform='perspective(1100px) rotateY('+(tilt+180*progress)+'deg)'
     draw(dx+Math.sin(z*Math.PI/180)*cw*.152,dy-Math.cos(z*Math.PI/180)*cw*.15)
     if(returning&&(!shown&&dy+ch+cw<screenTop||Math.abs(y)+Math.abs(vy)<.2)){
       returning=false
       if(!shown){
         x=y=vx=vy=bx=by=a=va=tilt=0;scrollTravel=carry;progress=phase;previousTurn=-1
         // Avoid leaving a detached hit target far down the page on the way back.
         r.style.transform='translate3d('+(sx-cw/2)+'px,'+(sy+carry)+'px,0) rotate(2deg)'
         c.style.transform='none'
         ctx.clearRect(0,0,w,viewHeight)
       }
     }
     if(!reduce||down||Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)+Math.abs(a)>.02)raf=requestAnimationFrame(frame)
   }
   function measure(){resize();requestFrame()}
   tex.onload=requestFrame;window.addEventListener('resize',measure)
   if(reduce)window.addEventListener('scroll',requestFrame,{passive:true})
   return ()=>{cancelAnimationFrame(raf);observer.disconnect();viewer.disconnect();window.removeEventListener('resize',measure)
     window.removeEventListener('blur',onup);window.removeEventListener('keydown',escape)
     tex.onload=null;window.removeEventListener('scroll',requestFrame)
     actions.style.opacity='';actions.style.visibility=''
     el.classList.remove('is-pulling','is-leaving');btn.classList.remove('pulled')
     btn.removeEventListener('pointerdown',ondown);btn.removeEventListener('pointermove',onmove)
     for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.removeEventListener(type,onup)}
 },[paused])
 return <div className={'badge-field '+(active?'arrive':'')} ref={holder}>
   <canvas ref={strap} aria-hidden="true"/>
   <div className="rig" ref={rig} onPointerEnter={e=>{if(e.pointerType==='mouse')hold(true)}} onPointerLeave={()=>hold(false)} onFocus={e=>{if(e.target.matches(':focus-visible'))hold(true)}} onBlur={()=>hold(false)}>
     <div className="hardware"><span className="fold"/><span className="pin"/><span className="hook"/><span className="jaw"/></div>
     <button ref={card} className="badge" aria-label={'Balik kartu '+person.name} aria-pressed={reverse!==scrollFace} onClick={e=>{if(e.detail===0)manual()}}>
       <span className={'rotor '+(reverse?'reverse':'')}>
       <span className="face front">
         <span className="plastic"/>
         <span className="print">{cards.map((c,i)=><img className={'card-art '+(i===index?'displayed':'')} src={c.src} key={c.id} alt={i===index?'Kartu '+c.name+' · '+c.role:''} draggable="false" fetchPriority={i===index?'high':'low'}/>)}</span>
       </span>
       <span className="face back"><span className="plastic"/><img src="/cards/BELAKANG.webp" alt="KKN Kolaboratif Kayumas 2026" draggable="false"/></span>
       </span>
     </button>
   </div>
   <div className="hint" aria-hidden="true"><span>Tarik &amp; balik aku!</span>
   <svg viewBox="0 0 98 75" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 65C50 73 76 53 63 38C48 20 36 58 65 51C84 46 88 23 82 6M72 20 82 5 94 16"/></svg></div>
   <div className="card-step" onPointerEnter={e=>{if(e.pointerType==='mouse')hold(true)}} onPointerLeave={()=>hold(false)}>
     <button aria-label="ID card sebelumnya" onClick={()=>change(-1)}><ChevronLeft size={20}/></button>
     <span className="mono">{String(index+1).padStart(2,'0')} <i>/</i> 13</span>
     <button aria-label="ID card berikutnya" onClick={()=>change(1)}><ChevronRight size={20}/></button>
   </div>
 </div>
}
