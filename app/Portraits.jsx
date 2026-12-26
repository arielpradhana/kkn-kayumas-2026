'use client'
import {useEffect, useRef, useState} from 'react'
import {Maximize2,MoveHorizontal,ArrowDown} from 'lucide-react'
import Modal from './Modal'
import {motionProfile} from './motionProfile'
import {createRelief} from './photoRelief'

const portraits={
 putri:{src:'/img/putri-kayumas.webp',alt:'Delapan anggota putri Kayumas Crew',label:'Putri'},
 putra:{src:'/img/cowo.webp',alt:'Lima anggota putra Kayumas Crew',label:'Putra'}
}
const bound=n=>Math.min(1,Math.max(-1,n))

function PortraitScene({group,paused,open}){
 const host=useRef(null),surface=useRef(null),picture=useRef(null)
 const {src,alt,label}=portraits[group]
 const button=Boolean(open)
 const Tag=button?'button':'div'
 const dragged=useRef(false)
 useEffect(()=>{
   const el=host.current,canvas=surface.current,image=picture.current
   const {mobile,modest,interval}=motionProfile()
   // The inline phone view uses the original transparent cutout with CSS perspective.
   // The enlarged view retains the relief mesh on capable devices.
   const useGPU=!mobile||(!button&&!modest)
   let renderer=null,visible=false,frame=0,prev=0,timeout=0,disposed=false,active=0,light=0
   let goalX=0,goalY=0,x=0,y=0,vx=0,vy=0,press=null
   function paint(){
     renderer?.paint(x,y,light)
     el.style.setProperty('--mx',x.toFixed(4))
     el.style.setProperty('--my',y.toFixed(4))
     el.style.setProperty('--lit',light.toFixed(4))
   }
   function step(now){
     frame=0
     if(!visible||disposed)return
     if(prev&&now-prev<interval-1.3){frame=requestAnimationFrame(step);return}
     const dt=prev?Math.min(2.2,Math.max(.2,(now-prev)/16.667)):1
     prev=now
     for(let i=0;i<3;i++){
       vx+=((goalX-x)*.105-vx*.49)*dt/3
       vy+=((goalY-y)*.105-vy*.49)*dt/3
       x+=vx*dt/3;y+=vy*dt/3
     }
     light+=(active-light)*Math.min(1,.14*dt)
     if(Math.abs(goalX-x)+Math.abs(goalY-y)+Math.abs(vx)+Math.abs(vy)+Math.abs(active-light)>.002)frame=requestAnimationFrame(step)
     else{x=goalX;y=goalY;light=active;vx=vy=prev=0}
     paint()
   }
   function move(a,b,power){
     if(paused)return
     goalX=bound(a);goalY=bound(b);active=power
     if(!frame&&visible)frame=requestAnimationFrame(step)
   }
   function reset(){
     clearTimeout(timeout);press=null;move(0,0,0)
   }
   function point(e){
     if(e.pointerType!=='mouse'&&!press)return
     if(press){
       const dx=e.clientX-press[0],dy=e.clientY-press[1]
       if(Math.hypot(dx,dy)>6)dragged.current=true
       if(e.pointerType!=='mouse'&&(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy)))return
     }
     const r=press?.[2]||el.getBoundingClientRect()
     move(2.25*((e.clientX-r.left)/r.width-.5),2.25*(.5-(e.clientY-r.top)/r.height),1)
   }
   function down(e){
     if(!e.isPrimary||e.button!==0)return
     clearTimeout(timeout);press=[e.clientX,e.clientY,el.getBoundingClientRect()];dragged.current=false
     el.setPointerCapture(e.pointerId);point(e)
   }
   function up(e){press=null;if(e.pointerType!=='mouse'||!el.matches(':hover'))reset()}
   function exit(){if(!press)reset()}
   function key(e){
     if(paused||!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
     e.preventDefault();clearTimeout(timeout)
     move(e.key==='ArrowLeft'?-.85:e.key==='ArrowRight'?.85:0,e.key==='ArrowUp'?.75:e.key==='ArrowDown'?-.75:0,1)
     timeout=setTimeout(reset,1350)
   }
   function resize(){
     const px=Math.max(1,Math.min(mobile?640:1250,Math.ceil(canvas.clientWidth*Math.min(window.devicePixelRatio||1,2))))
     if(!renderer||!visible||!canvas.clientWidth)return
     if(px!==canvas.width)canvas.width=canvas.height=px
     paint()
   }
   let tried=false
   function setup(){
     if(!useGPU||disposed||tried||!visible||!image.complete||!image.naturalWidth||paused)return
     tried=true
     try{
       renderer=createRelief(canvas,image,group)
       if(renderer){el.classList.add('gl-ready');resize()}
     }catch{renderer?.dispose();renderer=null}
   }
   const io=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting
     if(visible){setup();if(!paused&&!frame)frame=requestAnimationFrame(step)}
     else{cancelAnimationFrame(frame);frame=0;prev=0}
   },{rootMargin:'150px'})
   io.observe(el)
   const sizes=new ResizeObserver(resize);if(useGPU)sizes.observe(canvas)
   function lost(e){e.preventDefault();renderer=null;el.classList.remove('gl-ready')}
   function restore(){tried=false;setup()}
   image.addEventListener('load',setup)
   canvas.addEventListener('webglcontextlost',lost)
   canvas.addEventListener('webglcontextrestored',restore)
   const events={pointerdown:down,pointermove:point,pointerleave:exit,pointerup:up,pointercancel:reset,keydown:key,blur:reset}
   for(const [ev,func] of Object.entries(events))el.addEventListener(ev,func)
   return()=>{
     disposed=true;cancelAnimationFrame(frame);clearTimeout(timeout)
     io.disconnect();sizes.disconnect();renderer?.dispose()
     image.removeEventListener('load',setup)
     canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restore)
     for(const [ev,func] of Object.entries(events))el.removeEventListener(ev,func)
     el.classList.remove('gl-ready')
     el.style.removeProperty('--mx');el.style.removeProperty('--my');el.style.removeProperty('--lit')
   }
 },[group,paused])
 return <Tag ref={host} className={'photo-stage '+group} aria-label={button?'Perbesar foto '+alt:alt} role={button?undefined:'img'} tabIndex={button?undefined:0}
    onClick={button?e=>{if(!e.detail||!dragged.current)open(group)}:undefined}>
   <span className="spot" aria-hidden="true"/>
   <span className="halo" aria-hidden="true"><i/><i/><i/><b/></span>
   <span className="ground" aria-hidden="true"/>
   <span className="cast" aria-hidden="true"/>
   <span className="sculpture">
     <span className="paper-person"><img ref={picture} src={src} alt={alt} loading="lazy" decoding="async" draggable="false"/><span className="coat" aria-hidden="true" style={{maskImage:'url('+src+')'}}/></span>
     <canvas aria-hidden="true" ref={surface}/>
   </span>
   {button&&<span className="stage-label">{label}<Maximize2 size={15} strokeWidth={1.7}/></span>}
 </Tag>
}
export default function Portraits({paused}){
 const [zoom,open]=useState(null)
 return <section id="potret" aria-label="Potret tim Kayumas">
  <div className="wrap portrait-set" data-reveal="">
   <div className="potret-head">
    <h2>Potret <em>Kayumas</em></h2>
    <span className="scrub-tip"><MoveHorizontal size={20}/>{paused?'Pilih foto untuk memperbesar':'Gerakkan kursor atau usap foto'}</span>
   </div>
   <div className="photo-pair">
    {['putra','putri'].map(group=><PortraitScene key={group} group={group} paused={paused} open={open}/>)}
   </div>
   <a className="to-crew" href="#crew">Kenali 13 anggota <ArrowDown size={17}/></a>
  </div>
  {zoom&&<Modal title={portraits[zoom].alt} kind="standee" close={()=>open(null)}>
   <PortraitScene group={zoom} paused={paused}/>
  </Modal>}
 </section>
}
