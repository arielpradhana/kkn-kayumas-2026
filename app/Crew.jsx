'use client'
import {motionProfile} from './motionProfile'
import Ambient from './Ambient'
import {useState,useRef,useEffect} from 'react'
import {team,cards} from './data'
import {Portrait} from './Badge'
import {ChevronLeft,ChevronRight,IdCard} from 'lucide-react'
import Modal from './Modal'
import Title from './Title'
const N=team.length
const wrap=n=>(n%N+N)%N
const name=m=>cards.find(k=>k.id===m.id)?.nick||'Pak Efrizal'
export default function Crew({onChoose,paused}){
 const [pos,setPos]=useState(null),rail=useRef(),[center,setCenter]=useState(0)
 const mem=useRef({x:0,target:0,started:false,hover:false,until:0,drag:null,moved:false})
 const p=team[pos],m=mem.current
 function snap(x,delay=4000){
   m.target=Math.round(x);m.until=performance.now()+delay
 }
 function show(i){
   snap(m.x+wrap(i-m.x+N/2)-N/2)
   setPos(i)
 }
 useEffect(()=>{
  let frame,then=0,running=true,previous=NaN
  const el=rail.current,photos=[...el.children]
  const {interval}=motionProfile()
  let distanceLimit=N
  const layout=new ResizeObserver(()=>{
    distanceLimit=motionProfile().mobile?Math.ceil(el.clientWidth/(2*photos[0].offsetWidth))+1:N
    previous=NaN
  })
  layout.observe(el)
  function play(now){
    if(!running)return
    if(!m.drag&&now-then<interval-1.3){frame=requestAnimationFrame(play);return}
    const delta=Math.min(60,now-then)*.001;then=now
    if(!m.drag){
     if(paused||pos!==null||m.hover||m.until>now){
       m.x+=(m.target-m.x)*(paused?1:1-Math.exp(-delta*12))
       if(Math.abs(m.target-m.x)<.0007)m.x=m.target
     }else{m.x+=delta*.36;m.target=Math.round(m.x)}
    }
    if(m.x!==previous){
     const c=wrap(Math.round(m.x))
     if(Math.round(previous)!==Math.round(m.x))setCenter(c)
     previous=m.x
     photos.forEach((node,i)=>{
      const d=wrap(i-m.x+N/2)-N/2,k=Math.max(0,1-Math.abs(d))
      if(Math.abs(d)>distanceLimit){
        if(node.style.visibility!=='hidden')node.style.visibility='hidden'
        return
      }
      if(node.style.visibility)node.style.visibility=''
      node.style.transform='translate3d('+(-50+d*102)+'%,'+(Math.min(12,d*d*1.85)-k*1.5)+'%,0) rotate('+Math.max(-14,Math.min(14,d*4.6))+'deg) scale('+(.89+.13*k)+')'
      node.style.opacity=.71+.29*k
      node.style.zIndex=Math.round(k*3)
     })
    }
    frame=requestAnimationFrame(play)
  }
  const observer=new IntersectionObserver(([e])=>{running=e.isIntersecting;then=0;cancelAnimationFrame(frame);if(running){if(!m.started){m.started=true;snap(0,2200)}play(performance.now())}})
  observer.observe(el)
  return()=>{observer.disconnect();layout.disconnect();cancelAnimationFrame(frame)}
 },[paused,pos,m])
 function release(){if(!m.drag)return;m.drag=null;snap(m.x)}
 return <section id="crew" className="section"><Ambient variant="air-crew"/>
  <div className="wrap">
   <div className="crew-title" data-reveal=""><div><Title>Kayumas Crew 2026</Title>
    <p>13 mahasiswa dari Universitas Jember dan Universitas dr. Soebandi bersama dosen pembimbing lapangan.</p></div>
    <div className="switchers"><button aria-label="Anggota sebelumnya" onClick={()=>snap(m.target-1)}><ChevronLeft/></button><button aria-label="Anggota berikutnya" onClick={()=>snap(m.target+1)}><ChevronRight/></button></div>
   </div>
  </div>
  <div className="negatives" ref={rail}
   onPointerEnter={e=>{if(e.pointerType==='mouse'){m.hover=true;snap(m.x,0)}}}
   onPointerLeave={e=>{if(e.pointerType==='mouse')m.hover=false}}
   onPointerDown={e=>{
      m.moved=false
      m.drag={start:e.clientX,initial:m.x,width:rail.current.firstElementChild.offsetWidth}
      e.target.setPointerCapture(e.pointerId)
      snap(m.x)
   }} onPointerMove={e=>{
     if(!m.drag)return
     const dx=e.clientX-m.drag.start
     if(Math.abs(dx)>6)m.moved=true
     if(m.moved)m.x=m.drag.initial-dx/m.drag.width
   }} onPointerCancel={release} onPointerUp={release}>
   {team.map((t,i)=><button className={'member m'+i%3} key={t.id} tabIndex={-1}
    onClick={e=>{if(e.detail&&m.moved)return;if(center===i)show(i);else snap(m.x+wrap(i-m.x+N/2)-N/2)}}
    aria-label={'Profil '+t.name}><span className="member-shot"><Portrait person={t}/></span>
     <strong>{name(t)}</strong>
   </button>)}
  </div>
  <div className="wrap">
   <button className="center-name" onClick={()=>show(center)}><strong>{team[center].name}</strong><span>{team[center].role}</span></button>
   <div className="crew-index">{team.map((t,i)=><button key={t.id} aria-current={center===i} onClick={()=>show(i)}>{name(t)}</button>)}</div>
   <a className="crew-link" href="#potret">Lihat potret putra dan putri</a>
  </div>
  {p&&<Modal kind="profile" title={'Profil '+p.name} close={()=>setPos(null)}>
   <div className="member-shot" key={p.id}><Portrait person={p}/></div>
   <article><div className="kicker">{p.role==='PDD'?'Publikasi, Desain, dan Dokumentasi':p.role}</div><h3>{p.name}</h3><p>{p.id==="ariel"&&<>Pengembang website KKN dan UMKM<br/></>}{p.major&&<>{p.major}<br/></>}{p.uni}</p>
   {p.id!=='dpl'&&<button className="btn wine" onClick={()=>{setPos(null);onChoose(p)}}><IdCard/> Pasang di ID Card</button>}
   <div className="switchers"><button aria-label="Profil sebelumnya" onClick={()=>show(wrap(pos-1))}><ChevronLeft/></button>
   <button aria-label="Profil berikutnya" onClick={()=>show(wrap(pos+1))}><ChevronRight/></button></div></article>
  </Modal>}
 </section>
}




